import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const { login } = useAuth()
  const navigate = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    try {
      const data = await api('/auth/register', { method: 'POST', body: form, auth: false })
      login(data)
      navigate('/appointments')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <form onSubmit={submit} style={{ maxWidth: 320 }}>
      <h3>Visitor Registration</h3>
      <input placeholder='Full name' required
        onChange={(e) => setForm({ ...form, name: e.target.value })} />
      <input type='email' placeholder='Email' required
        onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <input type='password' placeholder='Password (min 6)' minLength={6} required
        onChange={(e) => setForm({ ...form, password: e.target.value })} />
      <button type='submit'>Register</button>
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </form>
  )
}

export default Register