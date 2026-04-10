const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("Compiling contracts...");
  await hre.run('compile');

  console.log("Deploying CharityDonationTracker to Sepolia...");
  
  // Get the contract factory
  const CharityDonationTracker = await hre.ethers.getContractFactory("CharityDonationTracker");
  
  // Deploy the contract
  const tracker = await CharityDonationTracker.deploy();
  await tracker.waitForDeployment(); // Wait for confirmation
  
  // Using getAddress() for ethers v6 API
  const contractAddress = await tracker.getAddress(); 
  
  console.log(`CharityDonationTracker deployed successfully to: ${contractAddress}`);

  console.log("Exporting ABI and contract address for the frontend application...");
  saveFrontendFiles(contractAddress);

  console.log("Deployment complete.");
  console.log("\n--- Verification Instructions ---");
  console.log("To verify the contract on Etherscan, run the following command:");
  console.log(`npx hardhat verify --network sepolia ${contractAddress}`);
}

function saveFrontendFiles(contractAddress) {
  const frontendDir = path.join(__dirname, "..", "frontend", "src", "contracts");

  if (!fs.existsSync(frontendDir)) {
    fs.mkdirSync(frontendDir, { recursive: true });
  }

  // Save the contract address
  fs.writeFileSync(
    path.join(frontendDir, "contract-address.json"),
    JSON.stringify({ CharityDonationTracker: contractAddress }, undefined, 2)
  );

  // Save the contract ABI
  const CharityDonationTrackerArtifact = hre.artifacts.readArtifactSync("CharityDonationTracker");

  fs.writeFileSync(
    path.join(frontendDir, "CharityDonationTracker.json"),
    JSON.stringify(CharityDonationTrackerArtifact, null, 2)
  );
  
  console.log(`ABI and address successfully exported to: ${frontendDir}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
