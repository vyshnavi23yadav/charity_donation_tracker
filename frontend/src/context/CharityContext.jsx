import React, { createContext, useContext, useState, useEffect } from 'react';
import { ethers } from 'ethers';
import toast from 'react-hot-toast';
import { useWallet } from '../hooks/useWallet';
import { uploadImageToIPFS, uploadJSONToIPFS } from '../utils/pinata';

// ABI from our deployed contract
import CharityDonationTrackerJSON from '../contracts/CharityDonationTracker.json';
import ContractAddressJSON from '../contracts/contract-address.json';

const CharityContext = createContext();

export const useCharity = () => useContext(CharityContext);

export const CharityProvider = ({ children }) => {
    const { address, provider, signer, connectWallet } = useWallet();
    const [contract, setContract] = useState(null);
    const [readOnlyContract, setReadOnlyContract] = useState(null);
    const [campaigns, setCampaigns] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [ownerAddress, setOwnerAddress] = useState(null);

    const CONTRACT_ADDRESS = ContractAddressJSON.CharityDonationTracker;
    const ABI = CharityDonationTrackerJSON.abi;

    // Initialize Read-Only Contract (for users without wallet connected)
    useEffect(() => {
        const initReadOnly = async () => {
            try {
                // Connect to Sepolia (via default provider if no window.ethereum, or use backend later)
                // For now, let's use the local backend API to fetch campaigns as requested to make it ultra-fast and lightweight
                await fetchCampaignsFromBackend();
                
                if (window.ethereum) {
                    const web3Provider = new ethers.BrowserProvider(window.ethereum);
                    const contractReader = new ethers.Contract(CONTRACT_ADDRESS, ABI, web3Provider);
                    const owner = await contractReader.owner();
                    setOwnerAddress(owner.toLowerCase());
                }
            } catch (error) {
                console.error("Failed to initialize reads via backend", error);
            }
        };
        initReadOnly();
    }, []);

    // Initialize Writable Contract (when wallet connects)
    useEffect(() => {
        if (signer) {
            const writableContract = new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);
            setContract(writableContract);
        } else {
            setContract(null);
        }
    }, [signer, CONTRACT_ADDRESS, ABI]);

    // Fetch from our Node.js Backend 
    const fetchCampaignsFromBackend = async () => {
        setIsLoading(true);
        try {
            const res = await fetch('http://localhost:5000/campaigns');
            const data = await res.json();
            if (data.success) {
                // Sort by ID descending (newest first)
                const sorted = data.data.sort((a,b) => b.id - a.id);
                setCampaigns(sorted);
            }
        } catch (error) {
            console.error("Error fetching campaigns:", error);
        } finally {
            setIsLoading(false);
        }
    };

    // Refresh campaigns dynamically when events occur or donations happen
    const refreshData = async () => {
        await fetchCampaignsFromBackend();
    };

    // Core Contract Functions
    const donate = async (campaignId, amountETH) => {
        if (!contract) throw new Error("Wallet not connected");
        
        const toastId = toast.loading("🦊 Confirm donation in MetaMask...");
        try {
            const tx = await contract.donate(campaignId, { 
                value: ethers.parseEther(amountETH.toString()) 
            });
            toast.loading("⏳ Donation pending on Sepolia...", { id: toastId });
            await tx.wait(); // Wait for confirmation
            await refreshData();
            
            toast.success(
                <div>
                    <p>✅ Transaction confirmed!</p>
                    <a 
                        href={`https://sepolia.etherscan.io/tx/${tx.hash}`}
                        target="_blank" rel="noreferrer"
                        className="underline text-blue-400 hover:text-blue-300"
                    >
                        View on Etherscan →
                    </a>
                </div>, 
                { id: toastId }
            );
            return { success: true, hash: tx.hash };
        } catch (error) {
            console.error(error);
            if (error?.code === 4001 || error?.code === 'ACTION_REJECTED') {
                toast.error("❌ Transaction rejected by user", { id: toastId });
            } else {
                toast.error("⚠️ Contract error: " + (error.reason || "Transaction failed"), { id: toastId });
            }
            throw error;
        }
    };

    const createCampaign = async (title, desc, beneficiary, goalETH, deadlineInDays, imageFile, category) => {
        if (!contract) throw new Error("Wallet not connected");
        
        let toastId = toast.loading("📤 Uploading image to IPFS...");
        try {
            const goalWei = ethers.parseEther(goalETH.toString());
            // Calculate deadline timestamp
            const deadline = Math.floor(Date.now() / 1000) + (deadlineInDays * 24 * 60 * 60);

            // Upload to IPFS
            let metadataURI = "ipfs://none";
            if (imageFile || category) {
                let imageURI = "";
                try {
                    if (imageFile) {
                        imageURI = await uploadImageToIPFS(imageFile);
                    }
                    toast.loading("📋 Uploading metadata to IPFS...", { id: toastId });
                    const metadata = {
                        title: title,
                        description: desc,
                        image: imageURI,
                        category: category || "General"
                    };
                    metadataURI = await uploadJSONToIPFS(metadata);
                } catch (ipfsError) {
                    toast.error("🌐 IPFS upload failed — check Pinata keys", { id: toastId });
                    throw ipfsError;
                }
            }

            toast.loading("🦊 Confirm in MetaMask...", { id: toastId });
            const tx = await contract.createCampaign(
                title, 
                desc, 
                beneficiary, 
                goalWei, 
                deadline, 
                metadataURI
            );
            
            toast.loading("⛏️ Mining block on Sepolia...", { id: toastId });
            await tx.wait();
            await refreshData();
            
            toast.success(
                <div>
                    <p>✅ Transaction confirmed!</p>
                    <a 
                        href={`https://sepolia.etherscan.io/tx/${tx.hash}`}
                        target="_blank" rel="noreferrer"
                        className="underline text-blue-400 hover:text-blue-300"
                    >
                        View on Etherscan →
                    </a>
                </div>, 
                { id: toastId }
            );
            return { success: true, hash: tx.hash };
        } catch (error) {
            console.error(error);
            // Don't overwrite the IPFS error if it already fired
            if (error.response?.data?.error) {
               // Already handled Pinata error above if caught, but just in case
            } else if (error?.code === 4001 || error?.code === 'ACTION_REJECTED') {
                toast.error("❌ Transaction rejected by user", { id: toastId });
            } else {
                toast.error("⚠️ Contract error: " + (error.reason || "Transaction failed"), { id: toastId });
            }
            throw error;
        }
    };

    const withdrawFunds = async (campaignId) => {
        if (!contract) throw new Error("Wallet not connected");
        
        const toastId = toast.loading("🦊 Confirm withdrawal in MetaMask...");
        try {
            const tx = await contract.withdrawFunds(campaignId);
            toast.loading("⏳ Processing on-chain...", { id: toastId });
            await tx.wait();
            await refreshData();
            
            toast.success(
                <div>
                    <p>✅ Transaction confirmed!</p>
                    <a 
                        href={`https://sepolia.etherscan.io/tx/${tx.hash}`}
                        target="_blank" rel="noreferrer"
                        className="underline text-blue-400 hover:text-blue-300"
                    >
                        View on Etherscan →
                    </a>
                </div>, 
                { id: toastId }
            );
            return { success: true, hash: tx.hash };
        } catch (error) {
            console.error(error);
            if (error?.code === 4001 || error?.code === 'ACTION_REJECTED') {
                toast.error("❌ Transaction rejected by user", { id: toastId });
            } else {
                toast.error("⚠️ Contract error: " + (error.reason || "Transaction failed"), { id: toastId });
            }
            throw error;
        }
    };

    // Fetch user donations from backend
    const getUserDonations = async (userAddress) => {
        try {
            const res = await fetch(`http://localhost:5000/donations/${userAddress}`);
            const data = await res.json();
            if (data.success) {
                // Sort by newest first
                return data.data.sort((a,b) => new Date(b.timestamp) - new Date(a.timestamp));
            }
            return [];
        } catch (error) {
            console.error("Error fetching user donations:", error);
            return [];
        }
    };

    return (
        <CharityContext.Provider value={{
            address,
            connectWallet,
            campaigns,
            isLoading,
            ownerAddress,
            donate,
            createCampaign,
            withdrawFunds,
            getUserDonations,
            refreshData
        }}>
            {children}
        </CharityContext.Provider>
    );
};
