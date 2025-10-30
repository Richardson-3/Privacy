const hre = require("hardhat");

async function main() {
  console.log("Starting deployment of PrivateHealthDataSimple contract...");

  // Get contract factory
  const PrivateHealthDataSimple = await hre.ethers.getContractFactory("PrivateHealthDataSimple");
  
  // Deploy contract
  console.log("Deploying contract...");
  const contract = await PrivateHealthDataSimple.deploy();
  
  await contract.waitForDeployment();
  
  const address = await contract.getAddress();
  console.log("✅ PrivateHealthDataSimple contract deployed to:", address);
  
  // Save deployment info
  console.log("\nDeployment Information:");
  console.log("- Contract Address:", address);
  console.log("- Network:", hre.network.name);
  console.log("- Chain ID:", hre.network.config.chainId);
  
  console.log("\n📝 Next Steps:");
  console.log("1. Update frontend/src/config/contract.js with the new contract address:");
  console.log(`   export const CONTRACT_ADDRESS = "${address}";`);
  console.log("\n2. Verify the contract on Etherscan (optional):");
  console.log(`   npx hardhat verify --network sepolia ${address}`);
  
  return address;
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

