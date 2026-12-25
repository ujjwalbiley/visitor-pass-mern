import { useEffect, useState } from 'react'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'

const emptyForm = {
  visitorName: '',
  visitorPhone: '',
  visitorEmail: '',
  company: '',
  host: '',
  purpose: '',
  visitDate: '',
  photo: ''
}

const Appointments = () => {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [hosts, setHosts] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [fileKey, setFileKey] = useState(0)
  const [pass, setPass] = useState(null)
  const [msg, setMsg] = useState('')

  const canInvite = ['visitor', 'employee'].includes(user.role)
  const canDecide = ['employee', 'admin'].includes(user.role)
  const canIssue = ['security', 'admin'].includes(user.role)
  const canScan = ['security', 'admin'].includes(user.role)
  const canDelete = user.role === 'admin'

  const load = async () => {
    try {
      const data = await api('/appointments')
      setItems(Array.isArray(data) ? data.filter((a) => a.visitor) : [])
    } catch (err) {
      setMsg(err.message)
    }
  }

  useEffect(() => {
    load()
    api('/users/hosts').then(setHosts).catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handlePhoto = (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > 1.5 * 1024 * 1024) {
      setMsg('Photo 1.5MB se chhoti honi chahiye')
      setFileKey((k) => k + 1)
      return
    }
    const reader = new FileReader()
    reader.onload = () => setForm((f) => ({ ...f, photo: reader.result }))
    reader.readAsDataURL(file)
  }

  const create = async (e) => {
    e.preventDefault()
    try {
      await api('/appointments', { method: 'POST', body: form })
      setMsg('Visit request sent')
      setForm(emptyForm)
      setFileKey((k) => k + 1)
      load()
    } catch (err) {
      setMsg(err.message)
    }
  }

  const decide = async (id, status) => {
    try {
      await api(`/appointments/${id}/decision`, { method: 'PATCH', body: { status } })
      setMsg(`Appointment ${status}`)
      load()
    } catch (err) {
      setMsg(err.message)
    }
  }

  const remove = async (id) => {
    if (!window.confirm('Is appointment ko visitor, pass aur logs ke saath delete karna hai?')) return
    try {
      await api(`/appointments/${id}`, { method: 'DELETE' })
      if (pass && pass.appointment === id) setPass(null)
      setMsg('Appointment deleted')
      load()
    } catch (err) {
      setMsg(err.message)
    }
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
      setMsg('')
    } catch (err) {
      setMsg(err.message)
    }
  }

  const copyToken = async () => {
    if (!pass?.token) return
    try {
      await navigator.clipboard.writeText(pass.token)
      setMsg('Token copy ho gaya. Scanner page par paste karein.')
    } catch {
      setMsg(`Token: ${pass.token}`)
    }
  }

  const goScan = () => {
    window.location.href = `/scanner?token=${pass.token}`
  }

  const downloadBadge = async (id) => {
    try {
      const token = JSON.parse(localStorage.getItem('vp_user') || 'null')?.token
      const res = await fetch(`/api/passes/appointment/${id}/badge.pdf`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Badge download failed')
      }
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'visitor-badge.pdf'
      a.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      setMsg(err.message)
    }
  }

  return (
    <div>
      {canInvite && (
        <form onSubmit={create} className='card' style={{ maxWidth: 460, marginBottom: 24 }}>
          <h3 style={{ marginBottom: 8 }}>
            {user.role === 'visitor' ? 'Pre-register a visit' : 'Invite a visitor'}
          </h3>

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
            {hosts.map((h) => (
              <option key={h._id} value={h._id}>{h.name}</option>
            ))}
          </select>

          <input placeholder='Purpose' value={form.purpose}
            onChange={(e) => setForm({ ...form, purpose: e.target.value })} />
          <input type='date' value={form.visitDate} required
            onChange={(e) => setForm({ ...form, visitDate: e.target.value })} />

          <label style={{ display: 'block', marginTop: 8, fontSize: 13, color: 'var(--muted)' }}>
            Visitor photo (optional, PNG/JPG, 1.5MB se chhoti)
          </label>
          <input key={fileKey} type='file' accept='image/png,image/jpeg' onChange={handlePhoto} />
          {form.photo && (
            <img src={form.photo} alt='preview' width='80' style={{ borderRadius: 8, marginTop: 6 }} />
          )}

          <button type='submit'>Submit</button>
        </form>
      )}

      {msg && <p className='message'>{msg}</p>}

      <h3 style={{ marginBottom: 8 }}>Appointments</h3>
      <div className='card' style={{ padding: 0, overflowX: 'auto' }}>
        <table>
          <thead>
            <tr>
              <th>Visitor</th>
              <th>Host</th>
              <th>Date</th>
              <th>Purpose</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 && (
              <tr>
                <td colSpan={6} style={{ color: 'var(--muted)' }}>No appointments yet</td>
              </tr>
            )}
            {items.map((a) => (
              <tr key={a._id}>
                <td>{a.visitor?.name || '—'}</td>
                <td>{a.host?.name || '—'}</td>
                <td>{new Date(a.visitDate).toLocaleDateString()}</td>
                <td>{a.purpose || '—'}</td>
                <td><span className={`badge ${a.status}`}>{a.status}</span></td>
                <td>
                  <div className='actions'>
                    {canDecide && a.status === 'pending' && (
                      <>
                        <button onClick={() => decide(a._id, 'approved')}>Approve</button>
                        <button onClick={() => decide(a._id, 'rejected')}>Reject</button>
                      </>
                    )}
                    {canIssue && a.status === 'approved' && (
                      <button onClick={() => issue(a._id)}>Issue Pass</button>
                    )}
                    {a.status === 'approved' && (
                      <>
                        <button onClick={() => viewPass(a._id)}>View Pass</button>
                        <button onClick={() => downloadBadge(a._id)}>Badge PDF</button>
                      </>
                    )}
                    {canDelete && (
                      <button onClick={() => remove(a._id)}
                        style={{ background: 'var(--danger)' }}>Delete</button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pass && (
        <div className='pass-card' style={{ marginTop: 24 }}>
          <h4 style={{ marginBottom: 8 }}>Visitor Pass</h4>
          <img src={pass.qr} alt='QR code' />
          <p>Valid: {new Date(pass.validFrom).toLocaleDateString()}</p>
          <p>Status: {pass.status}</p>
          <p style={{ fontSize: 11, wordBreak: 'break-all', color: '#475569' }}>
            Token: {pass.token}
          </p>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button onClick={copyToken}>Copy Token</button>
            {canScan && <button onClick={goScan}>Scan this pass</button>}
          </div>
        </div>
      )}
    </div>
  )
}

export default Appointments