# Private Health Data Sharing Platform

A decentralized application (dApp) for secure and privacy-preserving health data sharing built on blockchain technology with Fully Homomorphic Encryption (FHE) capabilities using Zama's fhEVM.

## Overview

This platform enables patients to store their health data securely on the blockchain and grant temporary, revocable access to healthcare providers. The system ensures data privacy through cryptographic hashing (with FHE support planned) while maintaining transparency and control through smart contracts.

## Features

- **Secure Health Data Storage**: Store health metrics (heart rate, blood pressure, blood sugar) securely on-chain
- **Privacy Protection**: Health data is hashed before storage, ensuring privacy
- **Granular Access Control**: Grant time-limited access to specific healthcare providers
- **Revocable Permissions**: Instantly revoke access from any authorized party
- **Self-Sovereign Data**: Patients maintain full control over their health information
- **Blockchain-Based**: Immutable audit trail and decentralized storage

## Technology Stack

### Smart Contracts
- **Solidity** ^0.8.24
- **Hardhat** - Development environment
- **fhEVM** (Zama) - Future FHE integration
- **OpenZeppelin** - Smart contract libraries

### Frontend
- **React** + **Vite** - Modern web application framework
- **ethers.js** - Ethereum blockchain interaction
- **MetaMask** - Web3 wallet integration

### Blockchain Network
- **Sepolia Testnet** - Current deployment
- **Zama Devnet** - Planned for FHE features

## Smart Contract Architecture

### Core Functions

#### For Patients
- `storeHealthData(bytes32 dataHash)` - Store encrypted health data hash
- `grantAccess(address doctor, uint256 durationInDays)` - Authorize a healthcare provider
- `revokeAccess(address doctor)` - Remove access permissions
- `getHealthDataHash(address patient)` - Retrieve own health data

#### For Healthcare Providers
- `canAccessData(address patient)` - Check access permissions
- `getHealthDataHash(address patient)` - View authorized patient data
- `hasValidAccess(address patient, address doctor)` - Verify active permissions

### Data Structures

```solidity
struct HealthRecord {
    bytes32 dataHash;      // Hashed health data
    uint256 timestamp;     // Storage timestamp
    bool exists;           // Record existence flag
}

struct AccessPermission {
    bool granted;          // Permission status
    uint256 expiryTime;    // Access expiration timestamp
}
```

## Installation

### Prerequisites
- Node.js >= 16.x
- npm or yarn
- MetaMask browser extension
- Sepolia testnet ETH for gas fees

### Clone Repository
```bash
git clone <repository-url>
cd private-health-data-sharing
```

### Install Dependencies
```bash
npm install
```

### Environment Setup
Create a `.env` file in the project root:
```env
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
PRIVATE_KEY=your_wallet_private_key
ETHERSCAN_API_KEY=your_etherscan_api_key
```

## Deployment

### Compile Contracts
```bash
npm run compile
```

### Deploy to Sepolia
```bash
npm run deploy:sepolia
```

Or use the simplified deployment:
```bash
npm run deploy:simple
```

### Update Contract Address
After deployment, update `frontend/src/config/contract.js` with the deployed contract address:
```javascript
export const CONTRACT_ADDRESS = "0xYourDeployedContractAddress";
```

### Verify Contract (Optional)
```bash
npx hardhat verify --network sepolia <CONTRACT_ADDRESS>
```

## Running the Application

### Start Development Server
```bash
cd frontend
npm install
npm run dev
```

The application will be available at `http://localhost:5173`

### Connect MetaMask
1. Open the application in your browser
2. Click "Connect Wallet"
3. Approve the MetaMask connection
4. Ensure you're on Sepolia testnet

## Usage Guide

### For Patients

#### 1. Store Health Data
- Enter your health metrics:
  - Heart Rate (40-200 BPM)
  - Blood Pressure (60-200 mmHg)
  - Blood Sugar (50-300 mg/dL)
- Click "Store Data"
- Confirm the transaction in MetaMask

#### 2. Grant Access to Healthcare Provider
- Enter the healthcare provider's Ethereum address
- Specify duration in days (1-365)
- Click "Grant Access"
- Confirm the transaction

#### 3. Revoke Access
- Enter the healthcare provider's address
- Click "Revoke Access"
- Confirm the transaction

### For Healthcare Providers

#### 1. View Patient Data
- Enter patient's Ethereum address (or leave empty for own data)
- Click "View Data"
- Access will be verified automatically
- View authorized health records

## Smart Contract Events

The contract emits the following events for tracking:

```solidity
event HealthDataStored(address indexed patient, uint256 timestamp);
event AccessGranted(address indexed patient, address indexed doctor, uint256 expiryTime);
event AccessRevoked(address indexed patient, address indexed doctor);
```

## Security Features

- **Access Control**: Only authorized parties can view health data
- **Time-Limited Permissions**: Access automatically expires after specified duration
- **Instant Revocation**: Patients can revoke access at any time
- **Data Hashing**: Health data is hashed before on-chain storage
- **Ownership Verification**: Only data owners can grant/revoke permissions

## Future Enhancements

### Planned Features
- [ ] Full FHE integration using Zama's fhEVM
- [ ] Multi-signature access for sensitive data
- [ ] Data sharing analytics dashboard
- [ ] Integration with healthcare provider identity systems
- [ ] IPFS integration for large medical files
- [ ] Mobile application support
- [ ] Multiple health record types
- [ ] Audit log visualization

### FHE Integration
The current implementation uses data hashing as a privacy mechanism. Future versions will integrate Zama's Fully Homomorphic Encryption (FHE) to enable:
- Encrypted computation on health data
- Privacy-preserving analytics
- Secure data aggregation
- Confidential smart contract operations

## Testing

### Run Contract Tests
```bash
npm test
```

### Test Coverage
```bash
npx hardhat coverage
```

## Project Structure

```
private-health-data-sharing/
├── contracts/
│   └── PrivateHealthData.sol      # Main smart contract
├── scripts/
│   ├── deploy.js                   # Deployment script
│   └── deploy-simple.js            # Simplified deployment
├── test/
│   └── PrivateHealthData.test.js   # Contract tests
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── StoreHealthData.jsx
│   │   │   ├── ManageAccess.jsx
│   │   │   ├── ViewHealthData.jsx
│   │   │   ├── Header.jsx
│   │   │   └── Footer.jsx
│   │   ├── config/
│   │   │   └── contract.js         # Contract ABI & address
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
├── hardhat.config.js
└── package.json
```

## Network Configuration

### Sepolia Testnet
- **Chain ID**: 11155111 (0xaa36a7)
- **RPC URL**: https://sepolia.infura.io/v3/
- **Explorer**: https://sepolia.etherscan.io/

### Getting Testnet ETH
- [Sepolia Faucet](https://sepoliafaucet.com/)
- [Alchemy Sepolia Faucet](https://sepoliafaucet.com/)

## License

This project is licensed under the **BSD-3-Clause-Clear** License.

## Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Disclaimer

This is a demonstration project. While it implements security best practices, it should not be used for storing actual patient health data without proper security audits, HIPAA compliance verification, and legal review.

## Support

For issues, questions, or suggestions:
- Open an issue in the GitHub repository
- Contact the development team

## Acknowledgments

- **Zama** - For fhEVM and FHE technology
- **OpenZeppelin** - For secure smart contract libraries
- **Ethereum Foundation** - For blockchain infrastructure
- **MetaMask** - For Web3 wallet integration

---

**Note**: This project uses data hashing to simulate privacy protection. Full FHE implementation requires deployment on Zama's fhEVM-compatible network. The current version is designed to work on standard EVM networks like Sepolia for demonstration purposes.
