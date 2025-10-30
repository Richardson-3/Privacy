import './Header.css'

function Header({ userAddress, isConnected, onConnect }) {
  const formatAddress = (address) => {
    if (!address) return 'Not Connected'
    return `${address.substring(0, 6)}...${address.substring(38)}`
  }

  return (
    <header className="header">
      <h1>🏥 Private Health Data Sharing</h1>
      <p className="subtitle">
        Decentralized Health Data Management System powered by Zama FHE Technology
      </p>
      
      <div className="contract-info">
        <strong>Contract Address:</strong> 0x0744092089DA98d3b267917CB4F4Fb62cBF0d195
        <span className="network-badge">Sepolia Testnet</span>
      </div>
      
      <div className="wallet-section">
        <div>
          <span>Wallet: </span>
          <span className="wallet-address">{formatAddress(userAddress)}</span>
        </div>
        <button 
          onClick={onConnect} 
          disabled={isConnected}
          className="connect-button"
        >
          {isConnected ? 'Connected' : 'Connect Wallet'}
        </button>
      </div>
    </header>
  )
}

export default Header

