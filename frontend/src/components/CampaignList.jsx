import React from 'react';
import { motion } from 'framer-motion';
import { useCharity } from '../context/CharityContext';
import CampaignCard from './CampaignCard';

const CampaignList = () => {
    const { campaigns, isLoading } = useCharity();

    if (isLoading) {
        return (
            <div className="flex justify-center items-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (!campaigns || campaigns.length === 0) {
        return (
            <div className="text-center py-20 glass-card rounded-2xl mx-auto max-w-2xl">
                <h3 className="text-2xl font-bold text-slate-700 mb-2">No Campaigns Found</h3>
                <p className="text-slate-500">Be the first to start a charity campaign on the blockchain!</p>
            </div>
        );
    }

    // Framer Motion staggered animation variants
    const containerVariants = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    return (
        <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
            {campaigns.map((campaign) => (
                <CampaignCard key={campaign.id} campaign={campaign} />
            ))}
        </motion.div>
    );
};

export default CampaignList;
