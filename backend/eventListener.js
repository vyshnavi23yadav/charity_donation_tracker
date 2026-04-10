const { ethers } = require('ethers');
require('dotenv').config();

// In-Memory Cache
const cache = {
  campaigns: new Map(), // Maps campaignId -> campaign data
  donations: new Map(), // Maps lowecase donor address -> array of donation data
};

// Minimal ABI required for listening to events
const abi = [
  "event CampaignCreated(uint256 indexed campaignId, string title, address indexed beneficiary, uint256 goalAmount, uint256 deadline)",
  "event DonationReceived(uint256 indexed campaignId, address indexed donor, uint256 amount)",
  "event FundsWithdrawn(uint256 indexed campaignId, address indexed beneficiary, uint256 amount)"
];

const contractAddress = process.env.CONTRACT_ADDRESS;
const rpcUrl = process.env.RPC_URL;

// Optional: Block number to start parsing events from (to optimize fetching). Default 0 or 'earliest'
const START_BLOCK = process.env.START_BLOCK ? parseInt(process.env.START_BLOCK) : 0; 

function formatEther(weiValue) {
  return ethers.formatEther(weiValue);
}

// 1. Fetch Past Events
async function syncPastEvents(contract) {
    console.log("⚙️ Syncing historical blockchain events...");
    
    // Process CampaignCreated Events
    const campaignFilter = contract.filters.CampaignCreated();
    const campaignEvents = await contract.queryFilter(campaignFilter, START_BLOCK, "latest");
    
    for (const event of campaignEvents) {
        processCampaignCreated(event.args, event);
    }
    console.log(`✅ Synced ${campaignEvents.length} Campaigns.`);

    // Process DonationReceived Events
    const donationFilter = contract.filters.DonationReceived();
    const donationEvents = await contract.queryFilter(donationFilter, START_BLOCK, "latest");
    
    for (const event of donationEvents) {
        processDonationReceived(event.args, event);
    }
    console.log(`✅ Synced ${donationEvents.length} Donations.`);

    // Process FundsWithdrawn Events
    const withdrawFilter = contract.filters.FundsWithdrawn();
    const withdrawEvents = await contract.queryFilter(withdrawFilter, START_BLOCK, "latest");
    
    for (const event of withdrawEvents) {
        processFundsWithdrawn(event.args, event);
    }
    console.log(`✅ Synced ${withdrawEvents.length} Withdrawals.`);
}

// 2. Setup Real-time Event Listeners
function setupRealtimeListeners(contract) {
    console.log("🎧 Listening for new blockchain events in real-time...");

    contract.on("CampaignCreated", (...args) => {
        // args contains the event parameters + the full log object at the end
        const log = args[args.length - 1]; 
        processCampaignCreated(log.args, log);
        console.log(`🔔 New Campaign Created: ID ${log.args[0]}`);
    });

    contract.on("DonationReceived", (...args) => {
        const log = args[args.length - 1];
        processDonationReceived(log.args, log);
        console.log(`🔔 New Donation Received: ${formatEther(log.args[2])} ETH for Campaign ID ${log.args[0]}`);
    });

    contract.on("FundsWithdrawn", (...args) => {
        const log = args[args.length - 1];
        processFundsWithdrawn(log.args, log);
        console.log(`🔔 Funds Withdrawn for Campaign ID ${log.args[0]}`);
    });
}

// Event Handlers that update Cache
function processCampaignCreated(args, log) {
    const id = Number(args[0]);
    const deadlineStr = new Date(Number(args[4]) * 1000).toISOString();
    
    // Store in cache
    cache.campaigns.set(id, {
        id,
        title: args[1],
        beneficiary: args[2].toLowerCase(),
        goalAmountETH: formatEther(args[3]),
        goalAmountWei: args[3].toString(),
        deadlineString: deadlineStr,
        deadlineTimestamp: Number(args[4]),
        amountRaisedETH: "0.0",
        amountRaisedWei: "0",
        fundsWithdrawn: false,
        txHash: log.transactionHash,
        blockNumber: log.blockNumber,
        donorsCount: 0
    });
}

function processDonationReceived(args, log) {
    const campaignId = Number(args[0]);
    const donor = args[1].toLowerCase();
    const amountWei = args[2];
    
    // Update Campaign Cache
    const campaign = cache.campaigns.get(campaignId);
    if (campaign) {
        const newTotalWei = BigInt(campaign.amountRaisedWei) + BigInt(amountWei);
        campaign.amountRaisedWei = newTotalWei.toString();
        campaign.amountRaisedETH = formatEther(newTotalWei);
        campaign.donorsCount += 1;
        cache.campaigns.set(campaignId, campaign);
    }

    // Update Donor History Cache
    const donorRecord = {
        campaignId,
        amountETH: formatEther(amountWei),
        amountWei: amountWei.toString(),
        txHash: log.transactionHash,
        blockNumber: log.blockNumber,
        timestamp: new Date().toISOString() // Approximate time for real-time
    };
    
    if (cache.donations.has(donor)) {
        cache.donations.get(donor).push(donorRecord);
    } else {
        cache.donations.set(donor, [donorRecord]);
    }
}

function processFundsWithdrawn(args, log) {
    const campaignId = Number(args[0]);
    const campaign = cache.campaigns.get(campaignId);
    if (campaign) {
        campaign.fundsWithdrawn = true;
        campaign.withdrawTxHash = log.transactionHash;
        cache.campaigns.set(campaignId, campaign);
    }
}

// Main Initialization Function exported to Server
async function initEventListener() {
    if (!contractAddress || contractAddress.length === 0) {
        console.warn("⚠️ CONTRACT_ADDRESS is not set in backend/.env . Skipping event listener initialization.");
        console.warn("Please deploy the contract, grab the address, and update backend/.env!");
        return;
    }

    let provider;
    if (rpcUrl.startsWith("ws")) {
        provider = new ethers.WebSocketProvider(rpcUrl);
    } else {
        provider = new ethers.JsonRpcProvider(rpcUrl);
    }

    const contract = new ethers.Contract(contractAddress, abi, provider);

    // Initial historical sync (fetches all missing events before server started)
    await syncPastEvents(contract);
    
    // Start listening to future occurrences
    setupRealtimeListeners(contract);
    
    console.log("✅ Event Listener successfully attached to the blockchain.");
}

module.exports = { initEventListener, cache };
