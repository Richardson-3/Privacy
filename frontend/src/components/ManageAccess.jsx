import { useState } from 'react'
import { ethers } from 'ethers'
import './Card.css'

function ManageAccess({ contract, isConnected }) {
  const [doctorAddress, setDoctorAddress] = useState('')
  const [duration, setDuration] = useState('')
  const [status, setStatus] = useState({ message: '', type: '' })
  const [loading, setLoading] = useState(false)

  const showStatus = (message, type) => {
    setStatus({ message, type })
    if (type === 'success') {
      setTimeout(() => setStatus({ message: '', type: '' }), 10000)
    }
  }

  const handleGrantAccess = async (e) => {
    e.preventDefault()
    
    if (!isConnected) {
      showStatus('Please connect your wallet first!', 'error')
      return
    }

    if (!doctorAddress || !duration) {
      showStatus('Please fill in all fields!', 'error')
      return
    }

    if (!ethers.isAddress(doctorAddress)) {
      showStatus('Invalid doctor address!', 'error')
      return
    }

    if (duration < 1 || duration > 365) {
      showStatus('Duration must be between 1-365 days!', 'error')
      return
    }

    try {
      setLoading(true)
      showStatus('Granting access... Please confirm the transaction.', 'info')

      const tx = await contract.grantAccess(doctorAddress, duration)

      showStatus('Transaction submitted. Waiting for confirmation...', 'info')
      await tx.wait()

      showStatus(
        `Access granted successfully to ${doctorAddress} for ${duration} days!`,
        'success'
      )
    } catch (error) {
      console.error('Error granting access:', error)
      showStatus('Failed to grant access: ' + error.message, 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleRevokeAccess = async () => {
    if (!isConnected) {
      showStatus('Please connect your wallet first!', 'error')
      return
    }

    if (!doctorAddress) {
      showStatus('Please enter doctor address!', 'error')
      return
    }

    if (!ethers.isAddress(doctorAddress)) {
      showStatus('Invalid doctor address!', 'error')
      return
    }

    try {
      setLoading(true)
      showStatus('Revoking access... Please confirm the transaction.', 'info')

      const tx = await contract.revokeAccess(doctorAddress)

      showStatus('Transaction submitted. Waiting for confirmation...', 'info')
      await tx.wait()

      showStatus(
        `Access revoked successfully from ${doctorAddress}!`,
        'success'
      )
    } catch (error) {
      console.error('Error revoking access:', error)
      showStatus('Failed to revoke access: ' + error.message, 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card">
      <h2>🔐 Manage Access</h2>
      <div className="info-box">
        <p><strong>Access Control:</strong> Grant temporary access to healthcare providers</p>
      </div>
      
      <form onSubmit={handleGrantAccess}>
        <div className="form-group">
          <label>Doctor's Address:</label>
          <input
            type="text"
            value={doctorAddress}
            onChange={(e) => setDoctorAddress(e.target.value)}
            placeholder="0x..."
          />
        </div>
        
        <div className="form-group">
          <label>Duration (Days):</label>
          <input
            type="number"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            placeholder="e.g., 30"
            min="1"
            max="365"
          />
        </div>
        
        <div className="button-group">
          <button type="submit" disabled={loading || !isConnected}>
            {loading ? 'Processing...' : 'Grant Access'}
          </button>
          <button 
            type="button"
            onClick={handleRevokeAccess}
            disabled={loading || !isConnected}
            className="btn-danger"
          >
            Revoke Access
          </button>
        </div>
      </form>
      
      {status.message && (
        <div className={`status ${status.type}`}>
          {status.message}
        </div>
      )}
    </div>
  )
}

export default ManageAccess

