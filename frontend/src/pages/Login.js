import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const { login } = useAuth()
  const navigate = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    try {
      const data = await api('/auth/login', { method: 'POST', body: form, auth: false })
      login(data)
      navigate('/appointments')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <form onSubmit={submit} style={{ maxWidth: 320 }}>
      <h3>Login</h3>
      <input type='email' placeholder='Email' required
        onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <input type='password' placeholder='Password' required
        onChange={(e) => setForm({ ...form, password: e.target.value })} />
      <button type='submit'>Login</button>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <p>New visitor? <Link to='/register'>Register here</Link></p>
    </form>
  )
}

export default Login