import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import toast from 'react-hot-toast';

const SEPOLIA_CHAIN_ID = '0xaa36a7'; // Sepolia testnet chain ID in hex

export const useWallet = () => {
    const [address, setAddress] = useState(null);
    const [balance, setBalance] = useState(null);
    const [provider, setProvider] = useState(null);
    const [signer, setSigner] = useState(null);
    const [isConnecting, setIsConnecting] = useState(false);
    const [error, setError] = useState(null);

    // Initial check for MetaMask
    useEffect(() => {
        if (typeof window !== 'undefined' && window.ethereum === undefined) {
             toast((t) => (
                <span>
                    🦊 MetaMask not detected.{' '}
                    <a href="https://metamask.io" target="_blank" rel="noreferrer" className="underline text-blue-400 hover:text-blue-300">
                      Install MetaMask →
                    </a>
                </span>
            ), { duration: Infinity, id: 'no-metamask' });
        }
    }, []);

    // 1. Detect MetaMask and init provider
    useEffect(() => {
        if (window.ethereum) {
            // Use Web3Provider for ethers v6
            const ethersProvider = new ethers.BrowserProvider(window.ethereum);
            setProvider(ethersProvider);

            // Listen for account changes
            window.ethereum.on('accountsChanged', handleAccountsChanged);
            // Listen for network changes
            window.ethereum.on('chainChanged', () => window.location.reload());
        }

        return () => {
            if (window.ethereum) {
                window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
            }
        };
    }, []);

    const handleAccountsChanged = async (accounts) => {
        if (accounts.length === 0) {
            // Disconnected
            setAddress(null);
            setBalance(null);
            setSigner(null);
        } else {
            setAddress(accounts[0]);
            await updateBalance(accounts[0]);
            if (provider) {
                const newSigner = await provider.getSigner();
                setSigner(newSigner);
            }
        }
    };

    const updateBalance = async (accountAddress) => {
        if (provider && accountAddress) {
            const balanceWei = await provider.getBalance(accountAddress);
            setBalance(ethers.formatEther(balanceWei));
        }
    };

    // 2. Main Connection Logic
    const connectWallet = async () => {
        if (!window.ethereum) {
            setError("MetaMask is not installed. Please install it to use this DApp.");
            return;
        }

        try {
            setIsConnecting(true);
            setError(null);

            // Fetch accounts
            const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
            
            // Check network
            const chainId = await window.ethereum.request({ method: 'eth_chainId' });
            if (chainId !== SEPOLIA_CHAIN_ID) {
                toast((t) => (
                    <span>
                        ⚠️ Wrong network detected!<br/>
                        <button 
                            onClick={async () => { 
                                await switchToSepolia(); 
                                toast.dismiss(t.id); 
                            }} 
                            className="mt-2 bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-sm text-white transition"
                        >
                            Switch to Sepolia →
                        </button>
                    </span>
                ), { duration: Infinity, id: 'wrong-network' });
            }

            // Sync States
            const connectedAddress = accounts[0];
            setAddress(connectedAddress);
            
            // Re-init provider/signer in case they weren't ready
            const ethersProvider = new ethers.BrowserProvider(window.ethereum);
            setProvider(ethersProvider);
            
            const newSigner = await ethersProvider.getSigner();
            setSigner(newSigner);

            // Fetch Balance
            const balanceWei = await ethersProvider.getBalance(connectedAddress);
            setBalance(ethers.formatEther(balanceWei));

        } catch (err) {
            console.error(err);
            setError(err.message || "Failed to connect wallet.");
        } finally {
            setIsConnecting(false);
        }
    };

    // 3. Network Switching
    const switchToSepolia = async () => {
        try {
            await window.ethereum.request({
                method: 'wallet_switchEthereumChain',
                params: [{ chainId: SEPOLIA_CHAIN_ID }],
            });
        } catch (switchError) {
            // This error code indicates that the chain has not been added to MetaMask.
            if (switchError.code === 4902) {
                try {
                    await window.ethereum.request({
                        method: 'wallet_addEthereumChain',
                        params: [
                            {
                                chainId: SEPOLIA_CHAIN_ID,
                                chainName: 'Sepolia test network',
                                rpcUrls: ['https://sepolia.infura.io/v3/'], // Public fallback
                                nativeCurrency: {
                                    name: 'SepoliaETH',
                                    symbol: 'SEP',
                                    decimals: 18
                                },
                                blockExplorerUrls: ['https://sepolia.etherscan.io']
                            }
                        ],
                    });
                } catch (addError) {
                    throw new Error("Failed to add Sepolia network to MetaMask.");
                }
            } else {
                throw new Error("Failed to switch to Sepolia network.");
            }
        }
    };

    return {
        address,
        balance,
        provider,
        signer,
        isConnecting,
        error,
        connectWallet,
        updateBalance
    };
};
