const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("CharityDonationTracker", function () {
  let initialOwner, beneficiary, donor1, donor2, hacker;
  let tracker;

  const title = "Clean Water for All";
  const desc = "Providing clean water to remote villages.";
  const goalAmount = ethers.parseEther("10"); // 10 ETH
  const metadataURI = "ipfs://QmSomeHash...";

  // Get a deadline 7 days in the future
  async function getFutureDeadline() {
    const currentBlock = await ethers.provider.getBlock("latest");
    return currentBlock.timestamp + 7 * 24 * 60 * 60; 
  }

  // Get a deadline 1 minute in the past
  async function getPastDeadline() {
      const currentBlock = await ethers.provider.getBlock("latest");
      return currentBlock.timestamp - 60; 
  }

  beforeEach(async function () {
    [initialOwner, beneficiary, donor1, donor2, hacker] = await ethers.getSigners();
    const CharityDonationTracker = await ethers.getContractFactory("CharityDonationTracker");
    tracker = await CharityDonationTracker.deploy();
    await tracker.waitForDeployment();
  });

  describe("1. Campaign Creation", function () {
    let deadline;

    beforeEach(async function () {
        deadline = await getFutureDeadline();
    });

    it("Should create a campaign successfully and store it correctly", async function () {
      await expect(
        tracker.createCampaign(title, desc, beneficiary.address, goalAmount, deadline, metadataURI)
      ).to.not.be.reverted;

      const campaign = await tracker.getCampaign(1);
      
      expect(campaign.id).to.equal(1);
      expect(campaign.title).to.equal(title);
      expect(campaign.description).to.equal(desc);
      expect(campaign.beneficiary).to.equal(beneficiary.address);
      expect(campaign.goalAmount).to.equal(goalAmount);
      expect(campaign.amountRaised).to.equal(0n);
      expect(campaign.deadline).to.equal(deadline);
      expect(campaign.metadataURI).to.equal(metadataURI);
      expect(campaign.fundsWithdrawn).to.equal(false);
    });

    it("Should emit a CampaignCreated event", async function () {
      await expect(
        tracker.createCampaign(title, desc, beneficiary.address, goalAmount, deadline, metadataURI)
      )
        .to.emit(tracker, "CampaignCreated")
        .withArgs(1, title, beneficiary.address, goalAmount, deadline);
    });
  });

  describe("2. Donation", function () {
    let deadline;

    beforeEach(async function () {
      deadline = await getFutureDeadline();
      await tracker.createCampaign(title, desc, beneficiary.address, goalAmount, deadline, metadataURI);
    });

    it("Should record donation correctly and update amount raised", async function () {
      const donationAmount = ethers.parseEther("1");
      
      await tracker.connect(donor1).donate(1, { value: donationAmount });

      const campaign = await tracker.getCampaign(1);
      expect(campaign.amountRaised).to.equal(donationAmount);

      const userDonation = await tracker.getDonationByUser(1, donor1.address);
      expect(userDonation).to.equal(donationAmount);
    });

    it("Should emit a DonationReceived event", async function () {
        const donationAmount = ethers.parseEther("1");

        await expect(tracker.connect(donor1).donate(1, { value: donationAmount }))
            .to.emit(tracker, "DonationReceived")
            .withArgs(1, donor1.address, donationAmount);
    });
  });

  describe("3. Multiple Donors", function () {
      let deadline;
  
      beforeEach(async function () {
        deadline = await getFutureDeadline();
        await tracker.createCampaign(title, desc, beneficiary.address, goalAmount, deadline, metadataURI);
      });
  
      it("Should correctly track donations from different wallets", async function () {
        const donation1 = ethers.parseEther("1");
        const donation2 = ethers.parseEther("2");
  
        await tracker.connect(donor1).donate(1, { value: donation1 });
        await tracker.connect(donor2).donate(1, { value: donation2 });
  
        const campaign = await tracker.getCampaign(1);
        expect(campaign.amountRaised).to.equal(donation1 + donation2);
  
        const user1Donation = await tracker.getDonationByUser(1, donor1.address);
        expect(user1Donation).to.equal(donation1);

        const user2Donation = await tracker.getDonationByUser(1, donor2.address);
        expect(user2Donation).to.equal(donation2);
      });
  });

  describe("4. Withdrawal", function () {
      let deadline;
  
      beforeEach(async function () {
        deadline = await getFutureDeadline();
        await tracker.createCampaign(title, desc, beneficiary.address, goalAmount, deadline, metadataURI);
        await tracker.connect(donor1).donate(1, { value: ethers.parseEther("5") });
      });
  
      it("Should allow the beneficiary to withdraw funds and transfer the correct balance", async function () {
        const campaignVaultBalance = ethers.parseEther("5");
        
        // Track balances before withdrawal
        const initialBeneficiaryBalance = await ethers.provider.getBalance(beneficiary.address);

        // Perform withdrawal
        const tx = await tracker.connect(beneficiary).withdrawFunds(1);
        const receipt = await tx.wait();

        // Calculate gas used
        const gasUsed = receipt.gasUsed * tx.gasPrice;

        // Track balances after withdrawal
        const finalBeneficiaryBalance = await ethers.provider.getBalance(beneficiary.address);

        // Verify balance transfer (Final = Initial + Vault - Gas)
        expect(finalBeneficiaryBalance + gasUsed).to.equal(initialBeneficiaryBalance + campaignVaultBalance);

        // Verify state update
        const campaign = await tracker.getCampaign(1);
        expect(campaign.fundsWithdrawn).to.equal(true);
      });
  });

  describe("5. Security Tests", function () {
    let deadline;

    beforeEach(async function () {
      deadline = await getFutureDeadline();
      await tracker.createCampaign(title, desc, beneficiary.address, goalAmount, deadline, metadataURI);
    });

    it("Should fail if a non-beneficiary tries to withdraw", async function () {
      await tracker.connect(donor1).donate(1, { value: ethers.parseEther("1") });

      await expect(
        tracker.connect(hacker).withdrawFunds(1)
      ).to.be.revertedWith("Only beneficiary can withdraw");
    });

    it("Should fail if donation amount is zero", async function () {
      await expect(
        tracker.connect(donor1).donate(1, { value: 0 })
      ).to.be.revertedWith("Donation amount must be greater than zero");
    });

    it("Should fail for an invalid campaign ID during donation", async function () {
      await expect(
        tracker.connect(donor1).donate(99, { value: ethers.parseEther("1") })
      ).to.be.revertedWith("Campaign does not exist");
    });
    
    it("Should fail for an invalid campaign ID during withdrawal", async function () {
      await expect(
        tracker.connect(beneficiary).withdrawFunds(99)
      ).to.be.revertedWith("Campaign does not exist");
    });
  });

  describe("6. Edge Cases", function () {
    it("Should fail when donating after the deadline", async function () {
        const dl = await getFutureDeadline();
        await tracker.createCampaign(title, desc, beneficiary.address, goalAmount, dl, metadataURI);

        // Fast forward time in Hardhat to bypass deadline
        await ethers.provider.send("evm_increaseTime", [ 8 * 24 * 60 * 60 ]); // 8 days
        await ethers.provider.send("evm_mine"); 

        await expect(
            tracker.connect(donor1).donate(1, { value: ethers.parseEther("1") })
        ).to.be.revertedWith("Campaign deadline has passed");
    });

    it("Should fail when withdrawing with a zero balance", async function () {
      const deadline = await getFutureDeadline();
      await tracker.createCampaign(title, desc, beneficiary.address, goalAmount, deadline, metadataURI);

      await expect(
          tracker.connect(beneficiary).withdrawFunds(1)
      ).to.be.revertedWith("No funds raised to withdraw");
    });

    it("Should fail when creating a campaign with a past deadline", async function () {
        const pastDeadline = await getPastDeadline();
  
        await expect(
            tracker.createCampaign(title, desc, beneficiary.address, goalAmount, pastDeadline, metadataURI)
        ).to.be.revertedWith("Deadline must be in the future");
    });

    it("Should fail when withdrawing funds more than once", async function () {
        const deadline = await getFutureDeadline();
        await tracker.createCampaign(title, desc, beneficiary.address, goalAmount, deadline, metadataURI);
        await tracker.connect(donor1).donate(1, { value: ethers.parseEther("5") });
  
        // First successful withdrawal
        await tracker.connect(beneficiary).withdrawFunds(1);

        // Second withdrawal attempt
        await expect(
            tracker.connect(beneficiary).withdrawFunds(1)
        ).to.be.revertedWith("Funds have already been withdrawn");
    });
  });
});
