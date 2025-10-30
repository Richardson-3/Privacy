// SPDX-License-Identifier: BSD-3-Clause-Clear
pragma solidity ^0.8.24;

// import "fhevm/lib/TFHE.sol";
// import "fhevm/gateway/GatewayCaller.sol";

/**
 * @title PrivateHealthData
 * @notice 隐私健康数据共享智能合约
 * @dev 使用数据哈希模拟 FHE 加密保护健康数据隐私
 * @dev 注意：这是简化版本，用于演示。完整的 FHE 版本需要 Zama fhEVM 环境
 */
contract PrivateHealthData {
    // 健康数据记录结构
    struct HealthRecord {
        bytes32 dataHash;         // 健康数据的哈希（模拟加密）
        uint256 timestamp;        // 时间戳
        bool exists;              // 记录是否存在
    }

    // 数据访问权限结构
    struct AccessPermission {
        bool granted;             // 是否授权
        uint256 expiryTime;       // 过期时间
    }

    // 用户健康记录映射
    mapping(address => HealthRecord) private healthRecords;

    // 访问权限映射: 患者地址 => 医生地址 => 权限
    mapping(address => mapping(address => AccessPermission)) private accessPermissions;

    // 事件
    event HealthDataStored(address indexed patient, uint256 timestamp);
    event AccessGranted(address indexed patient, address indexed doctor, uint256 expiryTime);
    event AccessRevoked(address indexed patient, address indexed doctor);

    /**
     * @notice 存储健康数据的哈希
     * @param dataHash 健康数据的哈希值（在前端生成）
     * @dev 在真实的 FHE 环境中，这里会接收加密的数据
     */
    function storeHealthData(bytes32 dataHash) external {
        require(dataHash != bytes32(0), "Invalid data hash");

        // 存储健康记录
        healthRecords[msg.sender] = HealthRecord({
            dataHash: dataHash,
            timestamp: block.timestamp,
            exists: true
        });

        emit HealthDataStored(msg.sender, block.timestamp);
    }

    /**
     * @notice 授予医生访问权限
     * @param doctor 医生地址
     * @param durationInDays 权限持续天数
     */
    function grantAccess(address doctor, uint256 durationInDays) external {
        require(healthRecords[msg.sender].exists, "No health record found");
        require(doctor != address(0), "Invalid doctor address");
        require(durationInDays > 0 && durationInDays <= 365, "Invalid duration");

        uint256 expiryTime = block.timestamp + (durationInDays * 1 days);

        accessPermissions[msg.sender][doctor] = AccessPermission({
            granted: true,
            expiryTime: expiryTime
        });

        emit AccessGranted(msg.sender, doctor, expiryTime);
    }

    /**
     * @notice 撤销医生访问权限
     * @param doctor 医生地址
     */
    function revokeAccess(address doctor) external {
        require(accessPermissions[msg.sender][doctor].granted, "No access granted");
        
        accessPermissions[msg.sender][doctor].granted = false;
        
        emit AccessRevoked(msg.sender, doctor);
    }

    /**
     * @notice 检查访问权限是否有效
     * @param patient 患者地址
     * @param doctor 医生地址
     */
    function hasValidAccess(address patient, address doctor) public view returns (bool) {
        AccessPermission memory permission = accessPermissions[patient][doctor];
        return permission.granted && block.timestamp < permission.expiryTime;
    }

    /**
     * @notice 获取健康数据的哈希和时间戳（需要权限）
     * @param patient 患者地址
     * @dev 在真实的 FHE 环境中，这里会返回加密的数据
     */
    function getHealthDataHash(address patient)
        external
        view
        returns (bytes32 dataHash, uint256 timestamp)
    {
        require(healthRecords[patient].exists, "No health record found");
        require(
            msg.sender == patient || hasValidAccess(patient, msg.sender),
            "Access denied"
        );

        HealthRecord storage record = healthRecords[patient];
        return (record.dataHash, record.timestamp);
    }

    /**
     * @notice 验证用户是否有权限访问数据
     * @param patient 患者地址
     * @dev 在真实的 FHEVM 环境中，这里会触发解密请求
     */
    function canAccessData(address patient) external view returns (bool) {
        require(healthRecords[patient].exists, "No health record found");
        return msg.sender == patient || hasValidAccess(patient, msg.sender);
    }

    /**
     * @notice 检查健康记录是否存在
     * @param patient 患者地址
     */
    function hasHealthRecord(address patient) external view returns (bool) {
        return healthRecords[patient].exists;
    }

    /**
     * @notice 获取访问权限过期时间
     * @param patient 患者地址
     * @param doctor 医生地址
     */
    function getAccessExpiry(address patient, address doctor) external view returns (uint256) {
        return accessPermissions[patient][doctor].expiryTime;
    }
}

