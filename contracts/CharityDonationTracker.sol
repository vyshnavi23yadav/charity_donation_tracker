// SPDX-License-Identifier: MIT
pragma solidity 0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title CharityDonationTracker
 * @dev A smart contract to manage decentralized charity campaigns and donations.
 * It allows anyone to create a campaign, donors to fund it, and beneficiaries to withdraw.
 */
contract CharityDonationTracker is Ownable, ReentrancyGuard {
    
    // --- State Variables ---

    /// @dev Total number of campaigns created, acts as the unique campaign ID
    uint256 public campaignCount;

    /// @dev Struct to hold all data associated with a single campaign
    struct Campaign {
        uint256 id;
        string title;
        string description;
        address payable beneficiary;
        uint256 goalAmount;
        uint256 amountRaised;
        uint256 deadline;
        string metadataURI; // IPFS URI for off-chain metadata (images, rich text)
        bool fundsWithdrawn;
    }

    /// @dev Mapping to store campaigns by their ID
    mapping(uint256 => Campaign) public campaigns;

    /// @dev Mapping to track donations: campaignId => donorAddress => amountDonated
    mapping(uint256 => mapping(address => uint256)) public donorContributions;

    // --- Events ---

    /// @notice Emitted when a new campaign is created
    event CampaignCreated(
        uint256 indexed campaignId,
        string title,
        address indexed beneficiary,
        uint256 goalAmount,
        uint256 deadline
    );

    /// @notice Emitted when a donation is made to a campaign
    event DonationReceived(
        uint256 indexed campaignId,
        address indexed donor,
        uint256 amount
    );

    /// @notice Emitted when the beneficiary withdraws the raised funds
    event FundsWithdrawn(
        uint256 indexed campaignId,
        address indexed beneficiary,
        uint256 amount
    );

    // --- Constructor ---

    /// @dev Initializes the contract, setting the deployer as the initial owner
    constructor() Ownable(msg.sender) {}

    // --- Core Functions ---

    /**
     * @notice Creates a new charity campaign.
     * @param _title The title of the campaign.
     * @param _description A short description of the campaign.
     * @param _beneficiary The wallet address that will receive the funds.
     * @param _goalAmount The target funding goal (in wei).
     * @param _deadline The Unix timestamp when the campaign ends.
     * @param _metadataURI An IPFS link to extended metadata (like images/documents).
     */
    function createCampaign(
        string calldata _title,
        string calldata _description,
        address payable _beneficiary,
        uint256 _goalAmount,
        uint256 _deadline,
        string calldata _metadataURI
    ) external {
        require(_beneficiary != address(0), "Beneficiary address cannot be zero");
        require(_goalAmount > 0, "Goal amount must be greater than zero");
        require(_deadline > block.timestamp, "Deadline must be in the future");

        campaignCount++;
        uint256 newCampaignId = campaignCount;

        campaigns[newCampaignId] = Campaign({
            id: newCampaignId,
            title: _title,
            description: _description,
            beneficiary: _beneficiary,
            goalAmount: _goalAmount,
            amountRaised: 0,
            deadline: _deadline,
            metadataURI: _metadataURI,
            fundsWithdrawn: false
        });

        emit CampaignCreated(newCampaignId, _title, _beneficiary, _goalAmount, _deadline);
    }

    /**
     * @notice Donates ETH to a specific campaign.
     * @param _campaignId The unique ID of the campaign to donate to.
     */
    function donate(uint256 _campaignId) external payable nonReentrant {
        require(_campaignId > 0 && _campaignId <= campaignCount, "Campaign does not exist");
        require(msg.value > 0, "Donation amount must be greater than zero");
        
        Campaign storage campaign = campaigns[_campaignId];
        
        require(block.timestamp <= campaign.deadline, "Campaign deadline has passed");
        require(!campaign.fundsWithdrawn, "Funds have already been withdrawn");

        // Update state
        campaign.amountRaised += msg.value;
        donorContributions[_campaignId][msg.sender] += msg.value;

        emit DonationReceived(_campaignId, msg.sender, msg.value);
    }

    /**
     * @notice Allows the beneficiary to withdraw the raised funds for their campaign.
     * @param _campaignId LThe unique ID of the campaign to withdraw from.
     * @dev Follows the Checks-Effects-Interactions pattern and uses ReentrancyGuard
     */
    function withdrawFunds(uint256 _campaignId) external nonReentrant {
        require(_campaignId > 0 && _campaignId <= campaignCount, "Campaign does not exist");
        
        Campaign storage campaign = campaigns[_campaignId];

        // Checks
        require(msg.sender == campaign.beneficiary, "Only beneficiary can withdraw");
        require(campaign.amountRaised > 0, "No funds raised to withdraw");
        require(!campaign.fundsWithdrawn, "Funds have already been withdrawn");
        // Optional: Could enforce require(block.timestamp > campaign.deadline, "Campaign not finished yet");
        // based on business logic. Currently allowing early withdrawal.

        // Effects
        campaign.fundsWithdrawn = true;
        uint256 amountToTransfer = campaign.amountRaised;

        // Interactions
        (bool success, ) = campaign.beneficiary.call{value: amountToTransfer}("");
        require(success, "Transfer failed");

        emit FundsWithdrawn(_campaignId, campaign.beneficiary, amountToTransfer);
    }

    // --- Getter Functions ---

    /**
     * @notice Fetches the full details of a specific campaign.
     * @param _campaignId The unique ID of the campaign.
     * @return Campaign struct containing all campaign details.
     */
    function getCampaign(uint256 _campaignId) external view returns (Campaign memory) {
        require(_campaignId > 0 && _campaignId <= campaignCount, "Campaign does not exist");
        return campaigns[_campaignId];
    }

    /**
     * @notice Checks how much a specific user donated to a specific campaign.
     * @param _campaignId The unique ID of the campaign.
     * @param _donor The address of the donor to check.
     * @return The total amount (in wei) donated by the specified user to the specified campaign.
     */
    function getDonationByUser(uint256 _campaignId, address _donor) external view returns (uint256) {
        return donorContributions[_campaignId][_donor];
    }
}
