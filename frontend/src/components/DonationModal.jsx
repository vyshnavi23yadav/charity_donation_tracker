import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Loader2, CheckCircle2 } from 'lucide-react';
import { useCharity } from '../context/CharityContext';

const DonationModal = ({ isOpen, onClose, campaign }) => {
    const { donate, address } = useCharity();
    const [amount, setAmount] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [txHash, setTxHash] = useState(null);
    const [error, setError] = useState(null);

    const handleDonate = async (e) => {
        e.preventDefault();
        if (!amount || isNaN(amount) || Number(amount) <= 0) {
            setError("Please enter a valid ETH amount.");
            return;
        }

        try {
            setIsProcessing(true);
            setError(null);
            
            // Execute Donation
            const result = await donate(campaign.id, amount);
            
            if (result.success) {
                setTxHash(result.hash);
            }
        } catch (err) {
            setError(err.reason || err.message || "Transaction failed or rejected by user.");
        } finally {
            setIsProcessing(false);
        }
    };

    const resetAndClose = () => {
        setAmount('');
        setTxHash(null);
        setError(null);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                <motion.div 
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden relative"
                >
                    {/* Header */}
                    <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                        <h2 className="text-xl font-bold text-slate-800">Support this Campaign</h2>
                        <button onClick={resetAndClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
                            <X size={20} />
                        </button>
                    </div>

                    <div className="p-6">
                        {!address ? (
                           <div className="text-center py-6">
                               <p className="text-rose-500 font-semibold mb-2">Wallet Disconnected</p>
                               <p className="text-slate-500 text-sm">Please connect your MetaMask wallet using the button in the navigation bar to make a donation.</p>
                           </div>
                        ) : txHash ? (
                            // Success State
                            <div className="text-center py-8 flex flex-col items-center">
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ type: "spring", bounce: 0.5 }}
                                >
                                    <CheckCircle2 className="w-16 h-16 text-emerald-500 mb-4" />
                                </motion.div>
                                <h3 className="text-2xl font-bold text-slate-800 mb-2">Thank You!</h3>
                                <p className="text-slate-500 mb-6">Your generous donation has been securely recorded on the Ethereum blockchain.</p>
                                
                                <div className="bg-slate-50 p-4 rounded-xl w-full border border-slate-100 mb-6 text-left">
                                    <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1">Transaction Link</p>
                                    <a 
                                        href={`https://sepolia.etherscan.io/tx/${txHash}`} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="text-sm font-mono text-blue-600 hover:text-blue-800 break-all"
                                    >
                                        {txHash}
                                    </a>
                                </div>
                                <button 
                                    onClick={resetAndClose}
                                    className="w-full bg-slate-900 text-white font-semibold py-3 rounded-xl hover:bg-slate-800 transition"
                                >
                                    Close Window
                                </button>
                            </div>
                        ) : (
                            // Input State
                            <form onSubmit={handleDonate}>
                                <div className="mb-6">
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                                        Amount to Donate (ETH)
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="number"
                                            step="0.0001"
                                            min="0.0001"
                                            value={amount}
                                            onChange={(e) => setAmount(e.target.value)}
                                            placeholder="0.05"
                                            className="w-full pl-4 pr-16 py-4 bg-slate-50 border border-slate-200 rounded-xl text-lg font-mono focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                            disabled={isProcessing}
                                        />
                                        <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
                                            <span className="text-slate-500 font-bold">ETH</span>
                                        </div>
                                    </div>
                                    {error && <p className="mt-2 text-sm text-rose-500 font-medium">{error}</p>}
                                </div>

                                <div className="bg-blue-50/50 border border-blue-100 p-4 rounded-xl mb-6">
                                    <ul className="text-xs text-blue-800/80 space-y-1">
                                        <li>• You are donating to Campaign #{campaign.id}</li>
                                        <li>• This action will open MetaMask for confirmation.</li>
                                        <li>• Make sure you are connected to the Sepolia Testnet.</li>
                                    </ul>
                                </div>

                                <button
                                    type="submit"
                                    disabled={isProcessing || !amount}
                                    className={`w-full flex items-center justify-center py-4 rounded-xl font-bold text-lg text-white transition-all shadow-lg
                                        ${isProcessing || !amount 
                                            ? 'bg-slate-300 shadow-none cursor-not-allowed' 
                                            : 'bg-gradient-to-r from-blue-600 to-emerald-500 hover:opacity-90 hover:-translate-y-0.5'
                                        }`}
                                >
                                    {isProcessing ? (
                                        <>
                                            <Loader2 className="animate-spin mr-2 h-5 w-5" />
                                            Processing...
                                        </>
                                    ) : (
                                        `Donate ${amount ? amount : '...'} ETH`
                                    )}
                                </button>
                            </form>
                        )}
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default DonationModal;
