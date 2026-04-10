import React from 'react';
import { motion } from 'framer-motion';
import CampaignList from '../components/CampaignList';

const Home = () => {
    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            
            {/* Hero Section */}
            <div className="text-center mb-16 pt-8 pb-12">
                <motion.h1 
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="text-5xl md:text-6xl font-extrabold text-slate-900 tracking-tight mb-6"
                >
                    Transparent <br/>
                    <span className="gradient-text">Blockchain Charity</span>
                </motion.h1>
                <motion.p 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="mt-4 max-w-2xl text-xl text-slate-500 mx-auto"
                >
                    Direct, verifiable, and secure donations to global causes powered by Ethereum Smart Contracts. 
                    No middlemen. 100% transparency.
                </motion.p>
            </div>

            {/* Main Content Area */}
            <div>
                <div className="flex justify-between items-end mb-8 border-b border-slate-200 pb-4">
                    <h2 className="text-3xl font-bold text-slate-800">Active Campaigns</h2>
                    <span className="text-sm font-medium text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">Live on Sepolia</span>
                </div>
                
                {/* Render the grid of campaigns fetched from context */}
                <CampaignList />
            </div>

        </div>
    );
};

export default Home;
