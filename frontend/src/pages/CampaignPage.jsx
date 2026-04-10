import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Clock, ShieldCheck, Users } from 'lucide-react';
import { useCharity } from '../context/CharityContext';
import DonationModal from '../components/DonationModal';

const CampaignPage = () => {
    const { id } = useParams();
    const { campaigns, isLoading } = useCharity();
    const [campaign, setCampaign] = useState(null);
    const [metadata, setMetadata] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        if (!isLoading && campaigns.length > 0) {
            const found = campaigns.find(c => c.id === Number(id));
            setCampaign(found);
        }
    }, [id, campaigns, isLoading]);

    useEffect(() => {
        const fetchMetadata = async () => {
            if (campaign && campaign.metadataURI && campaign.metadataURI.startsWith('ipfs://')) {
                try {
                    const cid = campaign.metadataURI.replace('ipfs://', '');
                    const res = await fetch(`https://gateway.pinata.cloud/ipfs/${cid}`);
                    const data = await res.json();
                    setMetadata(data);
                } catch (error) {
                    console.error("Error fetching metadata:", error);
                }
            }
        };
        fetchMetadata();
    }, [campaign]);

    const getImageUrl = (ipfsUri) => {
        if (!ipfsUri) return null;
        return ipfsUri.replace('ipfs://', 'https://gateway.pinata.cloud/ipfs/');
    };

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-[60vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (!campaign) {
        return (
            <div className="text-center py-20">
                <h2 className="text-2xl font-bold text-slate-800">Campaign Not Found</h2>
                <Link to="/" className="text-blue-600 hover:underline mt-4 inline-block">Return to Home</Link>
            </div>
        );
    }

    // Calculations
    const progressPercent = Math.min((parseFloat(campaign.amountRaisedETH) / parseFloat(campaign.goalAmountETH)) * 100, 100);
    const isExpired = Date.now() / 1000 > campaign.deadlineTimestamp;
    const daysLeft = isExpired ? 0 : Math.ceil((campaign.deadlineTimestamp - (Date.now() / 1000)) / 86400);

    return (
        <div className="max-w-4xl mx-auto px-4 py-8">
            <Link to="/" className="inline-flex items-center text-slate-500 hover:text-blue-600 transition-colors mb-8 group">
                <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
                Back to Campaigns
            </Link>

            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card rounded-3xl overflow-hidden bg-white shadow-2xl border border-slate-100/50"
            >
                {/* Cover Image Section */}
                {metadata?.image && (
                    <div className="w-full h-64 md:h-96 overflow-hidden relative border-b border-slate-100">
                        <img 
                            src={getImageUrl(metadata.image)} 
                            alt={campaign.title} 
                            className="w-full h-full object-cover"
                        />
                        {metadata?.category && (
                            <span className="absolute top-6 left-6 bg-white/95 backdrop-blur px-4 py-1.5 rounded-full text-sm font-bold text-slate-800 shadow-xl border border-slate-200/50">
                                {metadata.category}
                            </span>
                        )}
                    </div>
                )}

                {/* Header Section */}
                <div className="p-8 md:p-12 flex flex-col md:flex-row gap-8 justify-between">
                    <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-4">
                            <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm font-bold tracking-wide uppercase">
                                Campaign #{campaign.id}
                            </span>
                            <span className={`flex items-center space-x-1 text-sm font-semibold px-3 py-1 rounded-full ${isExpired ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'}`}>
                                <Clock className="w-4 h-4" />
                                <span>{isExpired ? 'Ended' : `${daysLeft} days left`}</span>
                            </span>
                        </div>
                        <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">
                            {campaign.title}
                        </h1>
                        <p className="text-lg text-slate-600 leading-relaxed mb-6 whitespace-pre-wrap">
                            {metadata?.description || campaign.description}
                        </p>
                        
                        {/* Trust Indicators */}
                        <div className="flex items-center space-x-6 text-sm text-slate-500 bg-slate-50 p-4 rounded-xl">
                            <div className="flex items-center">
                                <ShieldCheck className="w-5 h-5 text-emerald-500 mr-2" />
                                <span>Smart Contract Verified</span>
                            </div>
                            <div className="flex items-center">
                                <Users className="w-5 h-5 text-blue-500 mr-2" />
                                <span>{campaign.donorsCount} Donors</span>
                            </div>
                        </div>
                    </div>

                    {/* Action Stats Panel */}
                    <div className="w-full md:w-80 bg-slate-50 rounded-2xl p-6 border border-slate-100 flex flex-col justify-center">
                        <div className="mb-2">
                            <span className="text-4xl font-extrabold text-slate-900">{Number(campaign.amountRaisedETH).toFixed(2)}</span>
                            <span className="text-lg text-slate-500 font-medium ml-2">ETH</span>
                        </div>
                        <p className="text-slate-500 mb-6 font-medium">raised of {campaign.goalAmountETH} ETH goal</p>

                        <div className="w-full bg-slate-200 rounded-full h-3 mb-6 overflow-hidden">
                            <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${progressPercent}%` }}
                                transition={{ duration: 1.5, ease: "easeOut" }}
                                className={`h-3 rounded-full ${progressPercent >= 100 ? 'bg-emerald-500' : 'bg-blue-600'}`}
                            />
                        </div>

                        <button 
                            onClick={() => setIsModalOpen(true)}
                            disabled={isExpired}
                            className={`w-full py-4 rounded-xl font-bold text-lg text-white transition-all shadow-lg
                                ${isExpired 
                                    ? 'bg-slate-300 cursor-not-allowed shadow-none' 
                                    : 'bg-gradient-to-r from-blue-600 to-emerald-500 hover:opacity-90 hover:shadow-xl hover:-translate-y-1'
                                }`}
                        >
                            {isExpired ? 'Campaign Closed' : 'Make a Donation'}
                        </button>
                        
                        <div className="mt-4 text-xs text-center text-slate-400 font-mono break-all px-2">
                            Beneficiary: {campaign.beneficiary}
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Donation Modal overlay */}
            <DonationModal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
                campaign={campaign} 
            />
        </div>
    );
};

export default CampaignPage;
