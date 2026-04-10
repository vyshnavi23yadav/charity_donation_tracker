import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    ShieldAlert, Loader2, CheckCircle2, LayoutDashboard, PlusCircle, 
    AlertTriangle, ExternalLink, Activity, CircleDollarSign, ArrowDownToLine, Lock
} from 'lucide-react';
import { useCharity } from '../context/CharityContext';
import { ethers } from 'ethers';
import ContractAddressJSON from '../contracts/contract-address.json';

// --- Sub-components ---

const StatsCard = ({ title, value, icon: Icon, colorClass }) => (
    <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm flex items-center space-x-4">
        <div className={`p-4 rounded-xl ${colorClass}`}>
            <Icon className="w-6 h-6" />
        </div>
        <div>
            <p className="text-sm text-slate-500 font-semibold uppercase tracking-wider">{title}</p>
            <h3 className="text-2xl font-bold text-slate-800">
                {value === null ? (
                    <div className="h-6 w-24 bg-slate-200 animate-pulse rounded mt-1"></div>
                ) : value}
            </h3>
        </div>
    </div>
);

const CampaignTable = ({ campaigns, isLoading, withdrawFunds }) => {
    const [processingId, setProcessingId] = useState(null);

    const handleWithdraw = async (id) => {
        try {
            setProcessingId(id);
            await withdrawFunds(id);
        } catch (error) {
            // Handled by toast globally
        } finally {
            setProcessingId(null);
        }
    };

    const getStatus = (campaign) => {
        const isExpired = Date.now() / 1000 > campaign.deadlineTimestamp;
        if (campaign.fundsWithdrawn) return { label: 'Completed', color: 'bg-blue-100 text-blue-700' };
        if (isExpired) return { label: 'Expired', color: 'bg-red-100 text-red-700' };
        return { label: 'Active', color: 'bg-emerald-100 text-emerald-700' };
    };

    if (isLoading) {
        return (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 flex justify-center">
                <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
            </div>
        );
    }

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-50 text-slate-500 text-sm uppercase tracking-wider border-b border-slate-100">
                            <th className="p-4 font-semibold">ID</th>
                            <th className="p-4 font-semibold">Title</th>
                            <th className="p-4 font-semibold">Beneficiary</th>
                            <th className="p-4 font-semibold">Goal (ETH)</th>
                            <th className="p-4 font-semibold">Raised (ETH)</th>
                            <th className="p-4 font-semibold">Status</th>
                            <th className="p-4 font-semibold">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                        {campaigns.length === 0 ? (
                            <tr><td colSpan="7" className="p-8 text-center text-slate-400">No campaigns deployed yet.</td></tr>
                        ) : campaigns.map((camp) => {
                            const status = getStatus(camp);
                            return (
                                <tr key={camp.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="p-4 font-medium text-slate-900">#{camp.id}</td>
                                    <td className="p-4 font-medium text-slate-800">{camp.title}</td>
                                    <td className="p-4 text-slate-500 font-mono text-xs">{camp.beneficiary.substring(0, 8)}...</td>
                                    <td className="p-4 text-slate-600 font-mono">{Number(camp.goalAmountETH).toFixed(2)}</td>
                                    <td className="p-4 font-mono text-emerald-600 font-medium">{Number(camp.amountRaisedETH).toFixed(4)}</td>
                                    <td className="p-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${status.color}`}>
                                            {status.label}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        {!camp.fundsWithdrawn && Number(camp.amountRaisedETH) > 0 ? (
                                            <button 
                                                onClick={() => handleWithdraw(camp.id)}
                                                disabled={processingId === camp.id}
                                                className={`text-xs px-3 py-1.5 rounded-lg font-bold flex items-center transition-colors ${processingId === camp.id ? 'bg-slate-200 text-slate-500 cursor-not-allowed' : 'bg-purple-100 text-purple-700 hover:bg-purple-200'}`}
                                            >
                                                {processingId === camp.id ? <><Loader2 className="w-3 h-3 animate-spin mr-1" /> Withdrawing...</> : "Withdraw"}
                                            </button>
                                        ) : (
                                            <span className="text-slate-400 text-xs">-</span>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const DangerZone = () => (
    <div className="bg-rose-50 rounded-2xl border border-rose-200 p-6">
        <div className="flex items-center space-x-3 mb-4">
            <AlertTriangle className="w-6 h-6 text-rose-600" />
            <h3 className="text-xl font-bold text-rose-900">Danger Zone</h3>
        </div>
        <p className="text-rose-700 flex-1 mb-4 leading-relaxed">
            The CharityDonationTracker smart contract is designed to be fully decentralized and immutable. 
            There is <strong>no pause() function</strong> or backdoor for admins. Once a campaign is live and receives funds, 
            it cannot be altered or halted by the owner. Ensures 100% trustless interactions for donors.
        </p>
        <a 
            href={`https://sepolia.etherscan.io/address/${ContractAddressJSON.CharityDonationTracker}`}
            target="_blank" rel="noreferrer"
            className="inline-flex items-center space-x-2 bg-white border border-rose-200 hover:bg-rose-100 text-rose-800 px-4 py-2 rounded-lg text-sm font-semibold transition shadow-sm"
        >
            <span>View Verified Contract on Etherscan</span>
            <ExternalLink className="w-4 h-4 ml-1" />
        </a>
    </div>
);

const CreateCampaignForm = ({ createCampaign }) => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        beneficiary: '',
        goalETH: '',
        deadlineDays: '30',
        category: 'Medical'
    });
    const [imageFile, setImageFile] = useState(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
    
    const handleImageChange = (e) => {
        if (e.target.files[0]) setImageFile(e.target.files[0]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setIsProcessing(true);
            await createCampaign(
                formData.title, formData.description, formData.beneficiary,
                formData.goalETH, parseInt(formData.deadlineDays),
                imageFile, formData.category
            );
            setSuccess(true);
            setFormData({ title: '', description: '', beneficiary: '', goalETH: '', deadlineDays: '30', category: 'Medical' });
            setImageFile(null);
        } catch (err) {
            // Toast handles the error display
        } finally {
            setIsProcessing(false);
        }
    };

    if (success) {
        return (
            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-12 text-center">
                <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-slate-800 mb-2">Campaign Broadcasted!</h2>
                <p className="text-slate-500 mb-6">Your campaign is now completely live and indexed.</p>
                <button 
                    onClick={() => setSuccess(false)}
                    className="bg-slate-900 hover:bg-slate-800 text-white font-semibold py-3 px-8 rounded-xl transition"
                >
                    Create Another One
                </button>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8">
            <h3 className="text-2xl font-bold text-slate-900 mb-6 flex items-center">
                <PlusCircle className="w-6 h-6 mr-3 text-blue-600" /> Deploy New Campaign
            </h3>
            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Campaign Title</label>
                    <input required name="title" value={formData.title} onChange={handleChange} placeholder="e.g. Save The Rainforest Foundation" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition" />
                </div>
                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Description</label>
                    <textarea required name="description" value={formData.description} onChange={handleChange} placeholder="Details about this initiative..." rows="6" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition resize-none" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Category</label>
                        <select name="category" value={formData.category} onChange={handleChange} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition cursor-pointer">
                            <option value="Medical">Medical</option>
                            <option value="Education">Education</option>
                            <option value="Disaster">Disaster Relief</option>
                            <option value="Environment">Environment</option>
                            <option value="Community">Community</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Cover Image</label>
                        <input required type="file" accept="image/*" onChange={handleImageChange} className="w-full file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 bg-slate-50 border border-slate-200 rounded-xl outline-none transition cursor-pointer" />
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                        Beneficiary Address <span className="text-slate-400 font-normal">(Receives the funds)</span>
                    </label>
                    <input required name="beneficiary" value={formData.beneficiary} onChange={handleChange} placeholder="0x..." className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-mono text-sm focus:ring-2 focus:ring-blue-500 outline-none transition" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Funding Goal (ETH)</label>
                        <input required type="number" step="0.01" name="goalETH" value={formData.goalETH} onChange={handleChange} placeholder="50.0" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition font-mono" />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Duration (Days)</label>
                        <select name="deadlineDays" value={formData.deadlineDays} onChange={handleChange} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition cursor-pointer">
                            <option value="7">1 Week</option>
                            <option value="14">2 Weeks</option>
                            <option value="30">1 Month</option>
                            <option value="90">3 Months</option>
                        </select>
                    </div>
                </div>
                <button type="submit" disabled={isProcessing} className={`w-full flex items-center justify-center py-4 rounded-xl font-bold text-lg text-white transition-all shadow-lg mt-4 ${isProcessing ? 'bg-slate-300 shadow-none cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 hover:-translate-y-0.5'}`}>
                    {isProcessing ? <><Loader2 className="animate-spin mr-2 h-5 w-5" /> Uploading...</> : "Create Campaign"}
                </button>
            </form>
        </div>
    );
};

// --- Main Page Component ---

const AdminPage = () => {
    const { address, ownerAddress, createCampaign, withdrawFunds, campaigns, isLoading } = useCharity();
    const [activeTab, setActiveTab] = useState('overview');
    const [stats, setStats] = useState({
        totalCampaigns: null,
        totalRaisedWei: null,
        totalWithdrawals: null
    });

    useEffect(() => {
        // Fetch stats from backend
        const fetchStats = async () => {
            try {
                const res = await fetch('http://localhost:5000/stats');
                const data = await res.json();
                if (data.success) {
                    setStats({
                        totalCampaigns: data.data.totalCampaigns,
                        totalRaisedETH: ethers.formatEther(data.data.totalRaisedWei),
                        totalWithdrawals: data.data.totalWithdrawals
                    });
                }
            } catch (error) {
                console.error("Failed to fetch stats", error);
            }
        };
        fetchStats();
    }, [campaigns]); // Refetch when campaigns change

    // Wait for connection to settle
    if (ownerAddress === null && isLoading) {
        return (
            <div className="flex flex-col justify-center items-center h-[60vh]">
                <Loader2 className="animate-spin h-12 w-12 border-b-2 border-blue-600 text-transparent rounded-full mb-4" />
                <p className="text-slate-500">Checking on-chain credentials...</p>
            </div>
        );
    }

    // ON-CHAIN OWNERSHIP VERIFICATION
    const isOwner = address && ownerAddress && address.toLowerCase() === ownerAddress.toLowerCase();

    if (!isOwner) {
        return (
            <div className="max-w-xl mx-auto px-4 py-20 text-center">
                <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="inline-flex items-center justify-center p-6 bg-rose-100 rounded-full mb-6">
                    <Lock className="w-12 h-12 text-rose-600" />
                </motion.div>
                <h1 className="text-3xl font-extrabold text-slate-900 mb-4">Access Denied</h1>
                <p className="text-slate-600 mb-6">
                    This restricted dashboard is exclusively for the smart contract deployer. 
                    Your currently connected wallet does not match the on-chain owner address.
                </p>
                <div className="bg-slate-100 p-4 rounded-xl border border-slate-200">
                    <p className="text-xs text-slate-500 font-semibold uppercase mb-1">Contract Owner Address</p>
                    <code className="text-sm font-mono text-slate-800 break-all">{ownerAddress || 'Fetching from network...'}</code>
                </div>
            </div>
        );
    }

    // Owner Dashboard Layout
    return (
        <div className="max-w-6xl mx-auto px-4 py-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold text-slate-900 flex items-center">
                        <ShieldAlert className="w-8 h-8 mr-3 text-blue-600" /> Control Panel
                    </h1>
                    <p className="text-slate-500 mt-2">Manage your decentralized charity infrastructure.</p>
                </div>
                <div className="flex bg-slate-100 p-1.5 rounded-xl border border-slate-200">
                    <button 
                        onClick={() => setActiveTab('overview')}
                        className={`px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${activeTab === 'overview' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        Overview
                    </button>
                    <button 
                        onClick={() => setActiveTab('create')}
                        className={`px-6 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center ${activeTab === 'create' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        <PlusCircle className="w-4 h-4 mr-2" /> New Campaign
                    </button>
                </div>
            </div>

            <AnimatePresence mode="wait">
                {activeTab === 'overview' ? (
                    <motion.div key="overview" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-8">
                        {/* Stats Row */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <StatsCard title="Total Campaigns" value={stats.totalCampaigns} icon={Activity} colorClass="bg-blue-50 text-blue-600" />
                            <StatsCard title="Total ETH Raised" value={stats.totalRaisedETH ? Number(stats.totalRaisedETH).toFixed(2) : null} icon={CircleDollarSign} colorClass="bg-emerald-50 text-emerald-600" />
                            <StatsCard title="Successful Withdrawals" value={stats.totalWithdrawals} icon={ArrowDownToLine} colorClass="bg-purple-50 text-purple-600" />
                        </div>

                        {/* Campaign Management Table */}
                        <div>
                            <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center">
                                <LayoutDashboard className="w-5 h-5 mr-2 text-slate-400" /> Campaign Registry
                            </h2>
                            <CampaignTable campaigns={campaigns} isLoading={isLoading} withdrawFunds={withdrawFunds} />
                        </div>

                        {/* Danger Zone */}
                        <DangerZone />
                    </motion.div>
                ) : (
                    <motion.div key="create" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                        <CreateCampaignForm createCampaign={createCampaign} />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AdminPage;
