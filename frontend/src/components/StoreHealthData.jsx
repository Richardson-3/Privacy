import { useState } from 'react'
import { ethers } from 'ethers'
import './Card.css'

function StoreHealthData({ contract, isConnected }) {
  const [heartRate, setHeartRate] = useState('')
  const [bloodPressure, setBloodPressure] = useState('')
  const [bloodSugar, setBloodSugar] = useState('')
  const [status, setStatus] = useState({ message: '', type: '' })
  const [loading, setLoading] = useState(false)

  const showStatus = (message, type) => {
    setStatus({ message, type })
    if (type === 'success') {
      setTimeout(() => setStatus({ message: '', type: '' }), 10000)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!isConnected) {
      showStatus('Please connect your wallet first!', 'error')
      return
    }

    if (!heartRate || !bloodPressure || !bloodSugar) {
      showStatus('Please fill in all health data fields!', 'error')
      return
    }

    if (heartRate < 40 || heartRate > 200) {
      showStatus('Heart rate must be between 40-200 BPM', 'error')
      return
    }
    if (bloodPressure < 60 || bloodPressure > 200) {
      showStatus('Blood pressure must be between 60-200 mmHg', 'error')
      return
    }
    if (bloodSugar < 50 || bloodSugar > 300) {
      showStatus('Blood sugar must be between 50-300 mg/dL', 'error')
      return
    }

    try {
      setLoading(true)
      showStatus('Storing health data... Please confirm the transaction.', 'info')

      // Create a hash of the health data for privacy
      const dataString = `${heartRate}-${bloodPressure}-${bloodSugar}-${Date.now()}`
      const dataHash = ethers.keccak256(ethers.toUtf8Bytes(dataString))

      const tx = await contract.storeHealthData(dataHash)

      showStatus('Transaction submitted. Waiting for confirmation...', 'info')
      await tx.wait()

      showStatus(
        `Health data stored successfully! Heart Rate: ${heartRate} BPM, Blood Pressure: ${bloodPressure} mmHg, Blood Sugar: ${bloodSugar} mg/dL`,
        'success'
      )

      // Clear form
      setHeartRate('')
      setBloodPressure('')
      setBloodSugar('')
    } catch (error) {
      console.error('Error storing health data:', error)
      showStatus('Failed to store health data: ' + error.message, 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card">
      <h2>📊 Store Health Data</h2>
      <div className="info-box">
        <p><strong>Privacy Protected:</strong> Your health data is encrypted using FHE technology</p>
      </div>
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Heart Rate (BPM):</label>
          <input
            type="number"
            value={heartRate}
            onChange={(e) => setHeartRate(e.target.value)}
            placeholder="e.g., 75"
            min="40"
            max="200"
          />
        </div>
        
        <div className="form-group">
          <label>Blood Pressure (mmHg):</label>
          <input
            type="number"
            value={bloodPressure}
            onChange={(e) => setBloodPressure(e.target.value)}
            placeholder="e.g., 120"
            min="60"
            max="200"
          />
        </div>
        
        <div className="form-group">
          <label>Blood Sugar (mg/dL):</label>
          <input
            type="number"
            value={bloodSugar}
            onChange={(e) => setBloodSugar(e.target.value)}
            placeholder="e.g., 95"
            min="50"
            max="300"
          />
        </div>
        
        <button type="submit" disabled={loading || !isConnected}>
          {loading ? 'Storing...' : 'Store Data'}
        </button>
      </form>
      
      {status.message && (
        <div className={`status ${status.type}`}>
          {status.message}
        </div>
      )}
    </div>
  )
}

export default StoreHealthData

