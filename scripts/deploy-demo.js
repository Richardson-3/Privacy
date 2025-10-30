const hre = require("hardhat");

async function main() {
  console.log("========================================");
  console.log("开始部署 PrivateHealthDataDemo 合约...");
  console.log("========================================\n");

  // 获取部署账户信息
  const [deployer] = await hre.ethers.getSigners();
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  
  console.log("部署账户:", deployer.address);
  console.log("账户余额:", hre.ethers.formatEther(balance), "ETH\n");

  // 检查余额是否足够
  if (balance === 0n) {
    console.error("❌ 错误: 账户余额为 0，请先获取测试 ETH");
    console.log("💡 提示: 访问 https://sepoliafaucet.com/ 获取测试 ETH");
    process.exit(1);
  }

  // 获取合约工厂
  const PrivateHealthDataDemo = await hre.ethers.getContractFactory("PrivateHealthDataDemo");
  
  // 部署合约
  console.log("正在部署合约...");
  const contract = await PrivateHealthDataDemo.deploy();
  
  console.log("等待合约部署确认...");
  await contract.waitForDeployment();
  
  const address = await contract.getAddress();
  
  console.log("\n========================================");
  console.log("✅ 部署成功！");
  console.log("========================================\n");
  
  console.log("📋 部署信息:");
  console.log("- 合约地址:", address);
  console.log("- 网络:", hre.network.name);
  console.log("- Chain ID:", hre.network.config.chainId);
  console.log("- 部署者:", deployer.address);
  
  // 如果是 Sepolia，提供区块浏览器链接
  if (hre.network.name === "sepolia") {
    console.log("\n🔍 区块浏览器:");
    console.log(`https://sepolia.etherscan.io/address/${address}`);
    
    if (process.env.ETHERSCAN_API_KEY) {
      console.log("\n⏳ 等待 30 秒后验证合约...");
      await new Promise(resolve => setTimeout(resolve, 30000));
      
      try {
        console.log("正在验证合约...");
        await hre.run("verify:verify", {
          address: address,
          constructorArguments: [],
        });
        console.log("✅ 合约验证成功！");
      } catch (error) {
        console.log("⚠️  合约验证失败:", error.message);
        console.log("💡 你可以稍后手动验证合约");
      }
    } else {
      console.log("\n💡 提示: 设置 ETHERSCAN_API_KEY 环境变量以自动验证合约");
    }
  }
  
  console.log("\n========================================");
  console.log("📝 下一步操作:");
  console.log("========================================");
  console.log("1. 将合约地址保存到前端配置");
  console.log("2. 在前端连接钱包并与合约交互");
  console.log("3. 测试存储健康数据功能");
  console.log("4. 测试授权访问功能\n");
  
  // 保存部署信息到文件
  const fs = require('fs');
  const deploymentInfo = {
    network: hre.network.name,
    chainId: hre.network.config.chainId,
    contractAddress: address,
    deployer: deployer.address,
    deploymentTime: new Date().toISOString(),
    blockExplorer: hre.network.name === "sepolia" 
      ? `https://sepolia.etherscan.io/address/${address}`
      : null
  };
  
  fs.writeFileSync(
    'deployment-info.json',
    JSON.stringify(deploymentInfo, null, 2)
  );
  console.log("✅ 部署信息已保存到 deployment-info.json\n");
  
  return address;
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ 部署失败:");
    console.error(error);
    process.exit(1);
  });

