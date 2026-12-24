import { useEffect, useState } from 'react'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'

const Dashboard = () => {
  const { user } = useAuth()
  const [stats, setStats] = useState({})
  const [logs, setLogs] = useState([])
  const [filters, setFilters] = useState({ q: '', type: '', from: '', to: '' })

  const buildQuery = () =>
    new URLSearchParams(Object.entries(filters).filter(([, v]) => v)).toString()

  const load = async () => {
    setStats(await api('/reports/stats'))
    setLogs(await api(`/reports/logs?${buildQuery()}`))
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // CSV ko auth header ke saath fetch karke download karte hain
  const exportCsv = async () => {
    const res = await fetch(`/api/reports/logs.csv?${buildQuery()}`, {
      headers: { Authorization: `Bearer ${user.token}` }
    })
    const blob = await res.blob()
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'checklogs.csv'
    a.click()
  }

  return (
    <div>
      <h3>Dashboard</h3>

      <div style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
        <Card title='Inside now' value={stats.inside} />
        <Card title='Today check-ins' value={stats.todayCheckins} />
        <Card title='Pending approvals' value={stats.pendingApprovals} />
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        <input placeholder='Search visitor name' value={filters.q}
          onChange={(e) => setFilters({ ...filters, q: e.target.value })} />
        <select value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value })}>
          <option value=''>All actions</option>
          <option value='checkin'>Check-in</option>
          <option value='checkout'>Check-out</option>
        </select>
        <input type='date' value={filters.from} onChange={(e) => setFilters({ ...filters, from: e.target.value })} />
        <input type='date' value={filters.to} onChange={(e) => setFilters({ ...filters, to: e.target.value })} />
        <button onClick={load}>Apply</button>
        <button onClick={exportCsv}>Export CSV</button>
      </div>

      <table border='1' cellPadding='6'>
        <thead>
          <tr><th>Time</th><th>Visitor</th><th>Company</th><th>Action</th><th>Scanned by</th></tr>
        </thead>
        <tbody>
          {logs.map((l) => (
            <tr key={l._id}>
              <td>{new Date(l.createdAt).toLocaleString()}</td>
              <td>{l.visitor?.name}</td>
              <td>{l.visitor?.company}</td>
              <td>{l.type}</td>
              <td>{l.scannedBy?.name}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const Card = ({ title, value }) => (
  <div className='card'>
    <div className='stat-label'>{title}</div>
    <div className='stat-value'>{value ?? '-'}</div>
  </div>
)

export default Dashboard