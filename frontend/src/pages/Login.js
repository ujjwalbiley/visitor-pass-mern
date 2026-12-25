import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'

const demoAccounts = [
  { role: 'Admin', email: 'admin@demo.com', password: 'admin123' },
  { role: 'Security', email: 'security@demo.com', password: 'security123' },
  { role: 'Employee', email: 'employee@demo.com', password: 'employee123' }
]

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await api('/auth/login', { method: 'POST', body: form, auth: false })
      login(data)
      navigate('/appointments')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const fillDemo = (acc) => setForm({ email: acc.email, password: acc.password })

  return (
    <div className='auth-page'>
      <div className='auth-brand'>
        <div className='auth-logo'>🛂</div>
        <h1>Visitor Pass</h1>
        <p className='tagline'>Digital visitor management, made simple</p>

        <form onSubmit={submit} className='auth-card'>
          <h3>Welcome back</h3>
          <p className='subtitle'>Sign in to continue to your dashboard</p>

          <input type='email' placeholder='Email' required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })} />

          <input type={showPassword ? 'text' : 'password'} placeholder='Password' required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })} />

          <label style={{
            display: 'flex', alignItems: 'center', gap: 8, marginTop: 8,
            fontSize: 13, color: 'var(--muted)', cursor: 'pointer', textAlign: 'left'
          }}>
            <input type='checkbox' checked={showPassword} style={{ width: 'auto', margin: 0 }}
              onChange={(e) => setShowPassword(e.target.checked)} />
            Show password
          </label>

          <button type='submit' disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>

          {error && <p style={{ color: 'var(--danger)', marginTop: 12 }}>{error}</p>}

          <div className='demo'>
            <strong>Demo accounts (click to fill):</strong>
            {demoAccounts.map((acc) => (
              <div key={acc.email} onClick={() => fillDemo(acc)}
                style={{ cursor: 'pointer', marginTop: 4 }}>
                {acc.role}: {acc.email}
              </div>
            ))}
          </div>

          <p className='switch'>New visitor? <Link to='/register'>Register here</Link></p>
        </form>
      </div>
    </div>
  )
}

export default Login