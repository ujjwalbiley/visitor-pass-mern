import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { api } from '../api'

const Scanner = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const [token, setToken] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const verifyToken = async (value) => {
    const clean = (value || '').trim()
    if (!clean) return
    setError('')
    setResult(null)
    setLoading(true)
    try {
      const data = await api('/checks/scan', { method: 'POST', body: { token: clean } })
      setResult(data)
      setToken('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // URL mein ?token= ho to automatically verify karein
  useEffect(() => {
    const t = new URLSearchParams(location.search).get('token')
    if (t) {
      verifyToken(t)
      navigate('/scanner', { replace: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.search])

  const verify = (e) => {
    e.preventDefault()
    verifyToken(token)
  }

  const isCheckIn = result?.action === 'checkin'
  const accent = isCheckIn ? '#10b981' : '#f59e0b'

  return (
    <div style={{ maxWidth: 480, margin: '0 auto' }}>
      <div className='card'>
        <h3 style={{ marginBottom: 12 }}>Check-in / Check-out</h3>

        <form onSubmit={verify}>
          <input
            autoFocus
            placeholder='Scan QR or paste pass token'
            value={token}
            onChange={(e) => setToken(e.target.value)}
            style={{ width: '100%' }}
          />
          <button type='submit' disabled={loading}>
            {loading ? 'Verifying...' : 'Verify'}
          </button>
        </form>

        {result && (
          <div style={{
            marginTop: 16, padding: 16, borderRadius: 10,
            border: `1px solid ${accent}`, background: `${accent}22`, color: '#e2e8f0'
          }}>
            <h4 style={{ color: accent, fontSize: 20, marginBottom: 8 }}>
              {isCheckIn ? 'Checked IN' : 'Checked OUT'}
            </h4>
            <p><strong>Visitor:</strong> {result.visitor}</p>
            {result.log?.location && (
              <p style={{ color: '#94a3b8', fontSize: 13 }}>Location: {result.log.location}</p>
            )}
          </div>
        )}

        {error && (
          <div style={{
            marginTop: 16, padding: 12, borderRadius: 10,
            border: '1px solid #ef4444', background: 'rgba(239, 68, 68, 0.15)', color: '#fca5a5'
          }}>
            {error}
          </div>
        )}
      </div>
    </div>
  )
}

export default Scanner