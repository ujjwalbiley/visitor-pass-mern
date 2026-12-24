import { useEffect, useState } from 'react'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'

const emptyForm = { visitorName: '', visitorPhone: '', visitorEmail: '', company: '', host: '', purpose: '', visitDate: '' }

const Appointments = () => {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [hosts, setHosts] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [pass, setPass] = useState(null)
  const [msg, setMsg] = useState('')

  const load = async () => setItems(await api('/appointments'))

  useEffect(() => {
    load()
    api('/users/hosts').then(setHosts).catch(() => {})
  }, [])

  const create = async (e) => {
    e.preventDefault()
    try {
      await api('/appointments', { method: 'POST', body: form })
      setMsg('Visit request sent')
      setForm(emptyForm)
      load()
    } catch (err) {
      setMsg(err.message)
    }
  }

  const decide = async (id, status) => {
    await api(`/appointments/${id}/decision`, { method: 'PATCH', body: { status } })
    load()
  }

  const issue = async (id) => {
    try {
      setPass(await api(`/passes/issue/${id}`, { method: 'POST' }))
      setMsg('Pass issued')
    } catch (err) {
      setMsg(err.message)
    }
  }

  const viewPass = async (id) => {
    try {
      setPass(await api(`/passes/appointment/${id}`))
    } catch (err) {
      setMsg(err.message)
    }
  }

  const canInvite = ['visitor', 'employee'].includes(user.role)

  return (
    <div>
      {canInvite && (
        <form onSubmit={create} style={{ maxWidth: 420, marginBottom: 24 }}>
          <h3>{user.role === 'visitor' ? 'Pre-register a visit' : 'Invite a visitor'}</h3>
          <input placeholder='Visitor name' value={form.visitorName} required
            onChange={(e) => setForm({ ...form, visitorName: e.target.value })} />
          <input placeholder='Phone' value={form.visitorPhone} required
            onChange={(e) => setForm({ ...form, visitorPhone: e.target.value })} />
          <input placeholder='Email' type='email' value={form.visitorEmail}
            onChange={(e) => setForm({ ...form, visitorEmail: e.target.value })} />
          <input placeholder='Company' value={form.company}
            onChange={(e) => setForm({ ...form, company: e.target.value })} />
          <select value={form.host} required
            onChange={(e) => setForm({ ...form, host: e.target.value })}>
            <option value=''>Select host</option>
            {hosts.map((h) => <option key={h._id} value={h._id}>{h.name}</option>)}
          </select>
          <input placeholder='Purpose' value={form.purpose}
            onChange={(e) => setForm({ ...form, purpose: e.target.value })} />
          <input type='date' value={form.visitDate} required
            onChange={(e) => setForm({ ...form, visitDate: e.target.value })} />
          <button type='submit'>Submit</button>
        </form>
      )}

      {msg && <p>{msg}</p>}

      <h3>Appointments</h3>
      <table border='1' cellPadding='6'>
        <thead>
          <tr><th>Visitor</th><th>Host</th><th>Date</th><th>Purpose</th><th>Status</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {items.map((a) => (
            <tr key={a._id}>
              <td>{a.visitor?.name}</td>
              <td>{a.host?.name}</td>
              <td>{new Date(a.visitDate).toLocaleDateString()}</td>
              <td>{a.purpose}</td>
              <td>{a.status}</td>
              <td>
                {['employee', 'admin'].includes(user.role) && a.status === 'pending' && (
                  <>
                    <button onClick={() => decide(a._id, 'approved')}>Approve</button>
                    <button onClick={() => decide(a._id, 'rejected')}>Reject</button>
                  </>
                )}
                {['security', 'admin'].includes(user.role) && a.status === 'approved' && (
                  <button onClick={() => issue(a._id)}>Issue Pass</button>
                )}
                {a.status === 'approved' && (
                  <button onClick={() => viewPass(a._id)}>View Pass</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {pass && (
        <div style={{ marginTop: 20, border: '2px solid #333', padding: 16, width: 280 }}>
          <h4>Visitor Pass</h4>
          <img src={pass.qr} alt='QR code' width='220' />
          <p>Valid: {new Date(pass.validFrom).toLocaleDateString()}</p>
          <p>Status: {pass.status}</p>
        </div>
      )}
    </div>
  )
}

export default Appointments