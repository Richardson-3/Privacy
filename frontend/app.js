// 合约配置 - 部署后需要更新这个地址
const CONTRACT_ADDRESS = "0x8fedFF240682572a9604E00B8C9237bF18a02C67";
const SEPOLIA_CHAIN_ID = "0xaa36a7"; // 11155111 in hex

// 简化的 ABI（只包含需要的函数）
const CONTRACT_ABI = [
    "function storeHealthData(bytes32 dataHash) external",
    "function grantAccess(address doctor, uint256 durationInDays) external",
    "function revokeAccess(address doctor) external",
    "function getHealthDataHash(address patient) external returns (bytes32, uint256)",
    "function hasHealthRecord(address patient) external view returns (bool)",
    "function hasValidAccess(address patient, address doctor) public view returns (bool)",
    "function getAccessStatus(address patient, address doctor) external view returns (bool, uint256, bool)",
    "event HealthDataStored(address indexed patient, bytes32 dataHash, uint256 timestamp)",
    "event AccessGranted(address indexed patient, address indexed doctor, uint256 expiryTime)",
    "event AccessRevoked(address indexed patient, address indexed doctor)"
];

let provider;
let signer;
let contract;
let userAddress;

// 工具函数：显示状态消息
function showStatus(elementId, message, type = 'info') {
    const statusElement = document.getElementById(elementId);
    statusElement.textContent = message;
    statusElement.className = `status ${type}`;
    statusElement.style.display = 'block';
    
    // 3秒后自动隐藏成功消息
    if (type === 'success') {
        setTimeout(() => {
            statusElement.style.display = 'none';
        }, 5000);
    }
}

// 工具函数：生成数据哈希
function generateDataHash(heartRate, bloodPressure, bloodSugar) {
    const data = `${heartRate}-${bloodPressure}-${bloodSugar}-${Date.now()}`;
    return ethers.keccak256(ethers.toUtf8Bytes(data));
}

// 连接钱包
async function connectWallet() {
    try {
        if (typeof window.ethereum === 'undefined') {
            showStatus('walletStatus', '请安装 MetaMask!', 'error');
            return;
        }

        showStatus('walletStatus', '正在连接钱包...', 'info');

        // 请求账户访问
        const accounts = await window.ethereum.request({ 
            method: 'eth_requestAccounts' 
        });
        
        userAddress = accounts[0];

        // 检查网络
        const chainId = await window.ethereum.request({ method: 'eth_chainId' });
        
        if (chainId !== SEPOLIA_CHAIN_ID) {
            try {
                await window.ethereum.request({
                    method: 'wallet_switchEthereumChain',
                    params: [{ chainId: SEPOLIA_CHAIN_ID }],
                });
            } catch (switchError) {
                showStatus('walletStatus', '请切换到 Sepolia 测试网!', 'error');
                return;
            }
        }

        // 初始化 provider 和 signer
        provider = new ethers.BrowserProvider(window.ethereum);
        signer = await provider.getSigner();
        
        // 初始化合约
        if (CONTRACT_ADDRESS !== "YOUR_CONTRACT_ADDRESS_HERE") {
            contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
        }

        // 更新 UI
        document.getElementById('walletAddress').textContent = 
            userAddress.substring(0, 6) + '...' + userAddress.substring(38);
        document.getElementById('networkName').textContent = 'Sepolia 测试网';
        document.getElementById('contractAddress').textContent = 
            CONTRACT_ADDRESS !== "YOUR_CONTRACT_ADDRESS_HERE" 
                ? CONTRACT_ADDRESS.substring(0, 6) + '...' + CONTRACT_ADDRESS.substring(38)
                : '请先部署合约';
        
        document.getElementById('walletInfo').style.display = 'block';
        
        // 启用按钮
        if (CONTRACT_ADDRESS !== "YOUR_CONTRACT_ADDRESS_HERE") {
            document.getElementById('storeData').disabled = false;
            document.getElementById('grantAccess').disabled = false;
            document.getElementById('viewData').disabled = false;
        }

        showStatus('walletStatus', '✅ 钱包连接成功!', 'success');

    } catch (error) {
        console.error('连接钱包失败:', error);
        showStatus('walletStatus', '连接失败: ' + error.message, 'error');
    }
}

// 存储健康数据
async function storeHealthData() {
    try {
        const heartRate = document.getElementById('heartRate').value;
        const bloodPressure = document.getElementById('bloodPressure').value;
        const bloodSugar = document.getElementById('bloodSugar').value;

        if (!heartRate || !bloodPressure || !bloodSugar) {
            showStatus('storeStatus', '请填写所有健康数据!', 'error');
            return;
        }

        showStatus('storeStatus', '正在加密并存储数据...', 'info');

        // 生成数据哈希（模拟加密）
        const dataHash = generateDataHash(heartRate, bloodPressure, bloodSugar);

        // 调用合约
        const tx = await contract.storeHealthData(dataHash);
        
        showStatus('storeStatus', '交易已提交，等待确认...', 'info');
        
        await tx.wait();

        showStatus('storeStatus', '✅ 健康数据存储成功!', 'success');
        
        // 清空表单
        document.getElementById('heartRate').value = '';
        document.getElementById('bloodPressure').value = '';
        document.getElementById('bloodSugar').value = '';

    } catch (error) {
        console.error('存储数据失败:', error);
        showStatus('storeStatus', '存储失败: ' + error.message, 'error');
    }
}

// 授予访问权限
async function grantAccess() {
    try {
        const doctorAddress = document.getElementById('doctorAddress').value;
        const duration = document.getElementById('duration').value;

        if (!doctorAddress) {
            showStatus('grantStatus', '请输入医生地址!', 'error');
            return;
        }

        if (!ethers.isAddress(doctorAddress)) {
            showStatus('grantStatus', '无效的地址格式!', 'error');
            return;
        }

        showStatus('grantStatus', '正在授予访问权限...', 'info');

        const tx = await contract.grantAccess(doctorAddress, duration);
        
        showStatus('grantStatus', '交易已提交，等待确认...', 'info');
        
        await tx.wait();

        showStatus('grantStatus', `✅ 已授予 ${duration} 天访问权限!`, 'success');
        
        document.getElementById('doctorAddress').value = '';

    } catch (error) {
        console.error('授权失败:', error);
        showStatus('grantStatus', '授权失败: ' + error.message', 'error');
    }
}

// 查看健康数据
async function viewHealthData() {
    try {
        let patientAddress = document.getElementById('patientAddress').value;
        
        // 如果没有输入地址，使用当前用户地址
        if (!patientAddress) {
            patientAddress = userAddress;
        }

        if (!ethers.isAddress(patientAddress)) {
            showStatus('viewStatus', '无效的地址格式!', 'error');
            return;
        }

        showStatus('viewStatus', '正在查询数据...', 'info');

        // 检查是否有记录
        const hasRecord = await contract.hasHealthRecord(patientAddress);
        
        if (!hasRecord) {
            showStatus('viewStatus', '该地址没有健康记录', 'error');
            return;
        }

        // 获取数据
        const [dataHash, timestamp] = await contract.getHealthDataHash(patientAddress);
        
        const date = new Date(Number(timestamp) * 1000);
        
        const displayDiv = document.getElementById('dataDisplay');
        displayDiv.innerHTML = `
            <h3 style="color: #667eea; margin-bottom: 10px;">健康数据</h3>
            <p><strong>患者地址:</strong> ${patientAddress}</p>
            <p><strong>数据哈希:</strong> ${dataHash}</p>
            <p><strong>存储时间:</strong> ${date.toLocaleString('zh-CN')}</p>
            <p style="color: #666; font-size: 0.9em; margin-top: 10px;">
                ℹ️ 注意：这是演示版本，显示的是数据哈希。<br>
                完整的 FHE 版本会显示加密的健康指标。
            </p>
        `;
        displayDiv.style.display = 'block';

        showStatus('viewStatus', '✅ 数据查询成功!', 'success');

    } catch (error) {
        console.error('查询数据失败:', error);
        showStatus('viewStatus', '查询失败: ' + error.message, 'error');
    }
}

// 事件监听器
document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('connectWallet').addEventListener('click', connectWallet);
    document.getElementById('storeData').addEventListener('click', storeHealthData);
    document.getElementById('grantAccess').addEventListener('click', grantAccess);
    document.getElementById('viewData').addEventListener('click', viewHealthData);

    // 监听账户变化
    if (window.ethereum) {
        window.ethereum.on('accountsChanged', function (accounts) {
            if (accounts.length === 0) {
                location.reload();
            } else {
                connectWallet();
            }
        });

        window.ethereum.on('chainChanged', function () {
            location.reload();
        });
    }
});