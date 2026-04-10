import React from 'react';
import { useWallet } from '../hooks/useWallet';

const WalletConnect = () => {
    const { address, balance, isConnecting, error, connectWallet } = useWallet();

    // Helper to shorten the address (e.g., 0x1234...5678)
    const formatAddress = (addr) => {
        return `${addr.substring(0, 6)}...${addr.substring(addr.length - 4)}`;
    };

    return (
        <div className="flex flex-col items-center p-4 bg-white rounded-lg shadow-md max-w-sm mx-auto mt-10">
            <h2 className="text-xl font-bold mb-4 text-gray-800">Wallet Connection</h2>
            
            {!address ? (
                <button 
                    onClick={connectWallet}
                    disabled={isConnecting}
                    className={`w-full py-2 px-4 rounded font-semibold text-white transition-colors duration-200 
                        ${isConnecting ? 'bg-blue-300 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}
                >
                    {isConnecting ? 'Connecting...' : 'Connect MetaMask'}
                </button>
            ) : (
                <div className="w-full text-left space-y-2">
                    <div className="bg-green-50 text-green-700 p-3 rounded border border-green-200">
                        <p className="text-sm font-semibold uppercase tracking-wider mb-1">Status: Connected</p>
                        <p className="font-mono text-sm break-all">{formatAddress(address)}</p>
                    </div>
                    
                    <div className="flex justify-between items-center bg-gray-50 p-3 rounded border border-gray-200 mt-2">
                        <span className="text-sm text-gray-600 font-medium">Balance:</span>
                        <span className="font-mono font-bold text-gray-800">
                            {balance ? Number(balance).toFixed(4) : '0.000'} ETH
                        </span>
                    </div>
                </div>
            )}

            {error && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded w-full">
                    {error}
                </div>
            )}
        </div>
    );
};

export default WalletConnect;
