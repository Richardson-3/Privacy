import { useState, useEffect } from 'react'
import { ethers } from 'ethers'
import Header from './components/Header'
import StoreHealthData from './components/StoreHealthData'
import ManageAccess from './components/ManageAccess'
import ViewHealthData from './components/ViewHealthData'
import Footer from './components/Footer'
import { CONTRACT_ADDRESS, CONTRACT_ABI, SEPOLIA_CHAIN_ID } from './config/contract'
import './App.css'

function App() {
  const [provider, setProvider] = useState(null)
  const [signer, setSigner] = useState(null)
  const [contract, setContract] = useState(null)
  const [userAddress, setUserAddress] = useState('')
  const [isConnected, setIsConnected] = useState(false)

  useEffect(() => {
    checkIfWalletIsConnected()
  }, [])

  const checkIfWalletIsConnected = async () => {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' })
        if (accounts.length > 0) {
          await connectWallet()
        }
      } catch (error) {
        console.error('Error checking wallet connection:', error)
      }
    }
  }

  const connectWallet = async () => {
    if (typeof window.ethereum === 'undefined') {
      alert('Please install MetaMask to use this application!')
      return
    }

    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' })
      const userAddr = accounts[0]
      
      const web3Provider = new ethers.BrowserProvider(window.ethereum)
      const web3Signer = await web3Provider.getSigner()
      
      await switchToSepolia()
      
      const healthContract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, web3Signer)
      
      setProvider(web3Provider)
      setSigner(web3Signer)
      setContract(healthContract)
      setUserAddress(userAddr)
      setIsConnected(true)
      
      console.log('Wallet connected:', userAddr)
    } catch (error) {
      console.error('Error connecting wallet:', error)
      alert('Failed to connect wallet: ' + error.message)
    }
  }

  const switchToSepolia = async () => {
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: SEPOLIA_CHAIN_ID }],
      })
    } catch (switchError) {
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [{
              chainId: SEPOLIA_CHAIN_ID,
              chainName: 'Sepolia Testnet',
              rpcUrls: ['https://sepolia.infura.io/v3/'],
              nativeCurrency: {
                name: 'SepoliaETH',
                symbol: 'ETH',
                decimals: 18
              },
              blockExplorerUrls: ['https://sepolia.etherscan.io/']
            }]
          })
        } catch (addError) {
          throw new Error('Failed to add Sepolia network')
        }
      } else {
        throw switchError
      }
    }
  }

  return (
    <div className="app">
      <Header 
        userAddress={userAddress}
        isConnected={isConnected}
        onConnect={connectWallet}
      />
      
      <div className="main-content">
        <StoreHealthData contract={contract} isConnected={isConnected} />
        <ManageAccess contract={contract} isConnected={isConnected} />
        <ViewHealthData contract={contract} isConnected={isConnected} userAddress={userAddress} />
      </div>
      
      <Footer />
    </div>
  )
}

export default App

