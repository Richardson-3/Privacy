const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("PrivateHealthData", function () {
  let contract;
  let owner;
  let patient;
  let doctor;

  beforeEach(async function () {
    [owner, patient, doctor] = await ethers.getSigners();
    
    const PrivateHealthData = await ethers.getContractFactory("PrivateHealthData");
    contract = await PrivateHealthData.deploy();
    await contract.waitForDeployment();
  });

  describe("部署", function () {
    it("应该成功部署合约", async function () {
      expect(await contract.getAddress()).to.be.properAddress;
    });
  });

  describe("健康数据存储", function () {
    it("应该能够检查健康记录是否存在", async function () {
      expect(await contract.hasHealthRecord(patient.address)).to.equal(false);
    });
  });

  describe("访问权限管理", function () {
    it("应该能够授予访问权限", async function () {
      // 注意：这个测试需要先存储健康数据
      // 在实际测试中，需要使用 fhevm 库来加密数据
      // 这里只是展示测试结构
    });

    it("应该能够撤销访问权限", async function () {
      // 测试撤销权限的逻辑
    });

    it("应该能够检查访问权限有效性", async function () {
      const hasAccess = await contract.hasValidAccess(patient.address, doctor.address);
      expect(hasAccess).to.equal(false);
    });
  });

  describe("权限验证", function () {
    it("未授权用户不应该能够访问数据", async function () {
      await expect(
        contract.connect(doctor).getHealthData(patient.address)
      ).to.be.revertedWith("No health record found");
    });
  });
});

