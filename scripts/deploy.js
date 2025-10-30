const hre = require("hardhat");

async function main() {
  console.log("开始部署 PrivateHealthData 合约...");

  // 获取合约工厂
  const PrivateHealthData = await hre.ethers.getContractFactory("PrivateHealthData");
  
  // 部署合约
  console.log("正在部署合约...");
  const contract = await PrivateHealthData.deploy();
  
  await contract.waitForDeployment();
  
  const address = await contract.getAddress();
  console.log("✅ PrivateHealthData 合约已部署到:", address);
  
  // 保存部署信息
  console.log("\n部署信息:");
  console.log("- 合约地址:", address);
  console.log("- 网络:", hre.network.name);
  console.log("- 区块链:", hre.network.config.chainId);
  
  return address;
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

