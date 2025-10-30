import { useState } from 'react'
import { ethers } from 'ethers'
import './Card.css'

function ViewHealthData({ contract, isConnected, userAddress }) {
  const [patientAddress, setPatientAddress] = useState('')
  const [status, setStatus] = useState({ message: '', type: '' })
  const [loading, setLoading] = useState(false)
  const [healthData, setHealthData] = useState(null)

  const showStatus = (message, type) => {
    setStatus({ message, type })
    if (type === 'success') {
      setTimeout(() => setStatus({ message: '', type: '' }), 10000)
    }
  }

  const handleViewData = async (e) => {
    e.preventDefault()
    
    if (!isConnected) {
      showStatus('Please connect your wallet first!', 'error')
      return
    }

    let targetAddress = patientAddress
    if (!targetAddress) {
      targetAddress = userAddress
    }

    if (!ethers.isAddress(targetAddress)) {
      showStatus('Invalid patient address!', 'error')
      return
    }

    try {
      setLoading(true)
      showStatus('Checking access permissions...', 'info')

      // Check if record exists
      const hasRecord = await contract.hasHealthRecord(targetAddress)
      if (!hasRecord) {
        showStatus('No health record found for this address!', 'error')
        setHealthData(null)
        return
      }

      // Check if user has access
      const canAccess = await contract.canAccessData(targetAddress)
      if (!canAccess) {
        showStatus('You do not have permission to view this data!', 'error')
        setHealthData(null)
        return
      }

      // Set health data
      setHealthData({
        patientAddress: targetAddress,
        hasAccess: true
      })

      showStatus('Access verified! Health record exists.', 'success')
    } catch (error) {
      console.error('Error viewing health data:', error)
      showStatus('Failed to view health data: ' + error.message, 'error')
      setHealthData(null)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card">
      <h2>👁️ View Health Data</h2>
      <div className="info-box">
        <p><strong>Authorized Access:</strong> View your own data or data you have permission to access</p>
      </div>
      
      <form onSubmit={handleViewData}>
        <div className="form-group">
          <label>Patient Address:</label>
          <input
            type="text"
            value={patientAddress}
            onChange={(e) => setPatientAddress(e.target.value)}
            placeholder="Leave empty to view your own data"
          />
        </div>
        
        <button type="submit" disabled={loading || !isConnected}>
          {loading ? 'Checking...' : 'View Data'}
        </button>
      </form>
      
      {healthData && (
        <div className="data-display">
          <h3>Health Data:</h3>
          <div className="data-item">
            <strong>Patient Address:</strong>
            <span>{healthData.patientAddress.substring(0, 10)}...{healthData.patientAddress.substring(32)}</span>
          </div>
          <div className="data-item">
            <strong>Access Status:</strong>
            <span style={{ color: '#28a745' }}>✓ Authorized</span>
          </div>
          <div className="data-item">
            <strong>Note:</strong>
            <span style={{ fontSize: '0.9em' }}>Encrypted health data is stored on-chain</span>
          </div>
        </div>
      )}
      
      {status.message && (
        <div className={`status ${status.type}`}>
          {status.message}
        </div>
      )}
    </div>
  )
}

export default ViewHealthData

