# Charity Donation Tracker - Backend API

This Node.js backend serves as a caching layer between the Ethereum blockchain and the frontend application. It actively listens to smart contract events (`CampaignCreated`, `DonationReceived`, `FundsWithdrawn`), parses them, and exposes them via a high-performance REST API.

## Starting the Server

1. Ensure you have Node.js installed.
2. Run `npm install` inside the `backend` directory.
3. Configure `backend/.env` with your `RPC_URL` (e.g., Alchemy/Infura Sepolia URL) and the deployed `CONTRACT_ADDRESS`.
4. Run `npm start` (or `npm run dev` for auto-reloading during development).

The server runs on port `5000` by default.

---

## API Endpoints

### 1. Get All Campaigns
Retrieves all campaigns created on the smart contract, along with their live donation totals.

- **URL:** `/campaigns`
- **Method:** `GET`
- **Response Example:**
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "id": 1,
      "title": "Clean Water Initiative",
      "beneficiary": "0x123...",
      "goalAmountETH": "10.0",
      "goalAmountWei": "10000000000000000000",
      "deadlineString": "2024-12-31T23:59:59.000Z",
      "deadlineTimestamp": 1735689599,
      "amountRaisedETH": "2.5",
      "amountRaisedWei": "2500000000000000000",
      "fundsWithdrawn": false,
      "txHash": "0xabc...",
      "blockNumber": 5001234,
      "donorsCount": 5
    }
  ]
}
```

### 2. Get Single Campaign details
Retrieves live data for a specific campaign ID.

- **URL:** `/campaign/:id`
- **Method:** `GET`
- **Response Params:** `id` (integer)
- **Response Example:**
```json
{
  "success": true,
  "data": {
     "id": 1,
     ...
  }
}
```

### 3. Get Donor History
Fetches the donation history associated with a specific wallet address.

- **URL:** `/donations/:address`
- **Method:** `GET`
- **Response Params:** `address` (Ethereum address string, e.g., `0xabc...`)
- **Response Example:**
```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "campaignId": 1,
      "campaignTitle": "Clean Water Initiative",
      "amountETH": "0.5",
      "amountWei": "500000000000000000",
      "txHash": "0xdef...",
      "blockNumber": 5001300,
      "timestamp": "2024-05-12T10:30:00.000Z"
    }
  ]
}
```
