import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, Search } from 'lucide-react';
import { useCharity } from '../context/CharityContext';

const DonorDashboard = () => {
    const { address, getUserDonations } = useCharity();
    const [donations, setDonations] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        const fetchDonations = async () => {
            if (address) {
                setIsLoading(true);
                const data = await getUserDonations(address);
                setDonations(data);
                setIsLoading(false);
            } else {
                setDonations([]);
            }
        };
        fetchDonations();
    }, [address, getUserDonations]);

    if (!address) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-20 text-center">
                <div className="glass-card rounded-3xl p-12">
                    <h2 className="text-3xl font-bold text-slate-800 mb-4">Donor Dashboard</h2>
                    <p className="text-slate-500 text-lg">Please connect your MetaMask wallet to view your personal donation history.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto px-4 py-12">
            <div className="mb-10 text-center">
                <h1 className="text-4xl font-extrabold text-slate-900 mb-2">My Donations</h1>
                <p className="text-slate-500">A transparent record of your contributions to global causes.</p>
            </div>

            <div className="glass-card rounded-3xl overflow-hidden bg-white shadow-xl">
                {isLoading ? (
                    <div className="flex justify-center items-center py-20">
                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
                    </div>
                ) : donations.length === 0 ? (
                    <div className="text-center py-20">
                        <div className="bg-slate-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Search className="w-10 h-10 text-slate-300" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-700 mb-2">No Donations Yet</h3>
                        <p className="text-slate-500">Your blockchain donation history will appear here.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 text-slate-500 uppercase text-xs tracking-wider border-b border-slate-200">
                                    <th className="px-6 py-4 font-semibold">Date</th>
                                    <th className="px-6 py-4 font-semibold">Campaign</th>
                                    <th className="px-6 py-4 font-semibold">Amount (ETH)</th>
                                    <th className="px-6 py-4 font-semibold text-right">Transaction</th>
                                </tr>
                            </thead>
                            <tbody>
                                {donations.map((d, index) => (
                                    <motion.tr 
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.05 }}
                                        key={d.txHash} 
                                        className="border-b border-slate-100 hover:bg-slate-50 transition-colors"
                                    >
                                        <td className="px-6 py-5 whitespace-nowrap text-sm text-slate-600">
                                            {new Date(d.timestamp).toLocaleDateString(undefined, {
                                                year: 'numeric', month: 'short', day: 'numeric',
                                                hour: '2-digit', minute: '2-digit'
                                            })}
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="font-semibold text-slate-800 truncate max-w-xs">{d.campaignTitle}</div>
                                            <div className="text-xs text-blue-600">ID: #{d.campaignId}</div>
                                        </td>
                                        <td className="px-6 py-5 whitespace-nowrap">
                                            <span className="font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">
                                                {d.amountETH}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5 whitespace-nowrap text-right">
                                            <a 
                                                href={`https://sepolia.etherscan.io/tx/${d.txHash}`} 
                                                target="_blank" 
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-blue-600 transition-colors"
                                            >
                                                View <ExternalLink className="ml-1.5 w-4 h-4" />
                                            </a>
                                        </td>
                                    </motion.tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DonorDashboard;
