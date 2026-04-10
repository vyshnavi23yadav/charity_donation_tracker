const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { initEventListener, cache } = require('./eventListener');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Main Root Endpoint
app.get('/', (req, res) => {
    res.json({ message: "Welcome to the Charity Donation Tracker API" });
});

// GET /campaigns
// Returns all tracked campaigns
app.get('/campaigns', (req, res) => {
    try {
        const campaignsArray = Array.from(cache.campaigns.values());
        res.json({ success: true, count: campaignsArray.length, data: campaignsArray });
    } catch (error) {
        res.status(500).json({ success: false, error: "Failed to retrieve campaigns" });
    }
});

// GET /campaign/:id
// Returns details for a specific campaign ID
app.get('/campaign/:id', (req, res) => {
    try {
        const id = parseInt(req.params.id);
        if (!cache.campaigns.has(id)) {
            return res.status(404).json({ success: false, error: "Campaign not found" });
        }
        res.json({ success: true, data: cache.campaigns.get(id) });
    } catch (error) {
        res.status(500).json({ success: false, error: "Failed to retrieve campaign" });
    }
});

// GET /donations/:address
// Returns donation history for a specific wallet address
app.get('/donations/:address', (req, res) => {
    try {
        const address = req.params.address.toLowerCase();
        const userDonations = cache.donations.get(address) || [];
        
        // Enhance with campaign details
        const enrichedDonations = userDonations.map(donation => {
            const campaignInfo = cache.campaigns.get(donation.campaignId);
            return {
                ...donation,
                campaignTitle: campaignInfo ? campaignInfo.title : "Unknown Campaign",
            };
        });

        res.json({ success: true, count: enrichedDonations.length, data: enrichedDonations });
    } catch (error) {
        res.status(500).json({ success: false, error: "Failed to retrieve donations" });
    }
});

// GET /stats
// Returns admin stats for dashboard
app.get('/stats', (req, res) => {
    try {
        const campaignsArray = Array.from(cache.campaigns.values());
        let totalRaisedWei = 0n;
        let totalWithdrawals = 0;
        
        for (const camp of campaignsArray) {
            totalRaisedWei += BigInt(camp.amountRaisedWei || 0);
            if (camp.fundsWithdrawn) {
                totalWithdrawals++;
            }
        }
        
        res.json({ 
            success: true, 
            data: {
                totalCampaigns: campaignsArray.length,
                totalRaisedWei: totalRaisedWei.toString(),
                totalWithdrawals: totalWithdrawals
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: "Failed to retrieve stats" });
    }
});

// Start Server & Initialize Blockchain Event Listener
app.listen(PORT, async () => {
    console.log(`📡 Server running on port ${PORT}`);
    try {
        await initEventListener();
    } catch (error) {
        console.error("❌ Failed to initialize blockchain event listener:", error);
    }
});
