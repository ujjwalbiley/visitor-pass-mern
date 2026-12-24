const CheckLog = require('../models/CheckLog')
const Appointment = require('../models/Appointment')

// Type aur date range ka filter
const buildFilter = (q) => {
  const filter = {}
  if (q.type) filter.type = q.type
  if (q.from || q.to) {
    filter.createdAt = {}
    if (q.from) filter.createdAt.$gte = new Date(q.from)
    if (q.to) {
      const to = new Date(q.to)
      to.setHours(23, 59, 59, 999)
      filter.createdAt.$lte = to
    }
  }
  return filter
}

// Logs fetch karke visitor name se search (q) apply karta hai
const fetchLogs = async (query) => {
  const logs = await CheckLog.find(buildFilter(query))
    .populate('visitor', 'name company')
    .populate('scannedBy', 'name')
    .sort({ createdAt: -1 })
    .limit(1000)

  if (!query.q) return logs
  const s = query.q.toLowerCase()
  return logs.filter((l) => l.visitor?.name?.toLowerCase().includes(s))
}

exports.logs = async (req, res) => {
  res.json(await fetchLogs(req.query))
}

// Dashboard cards: abhi andar kitne log hain, aaj ke check-ins, pending approvals
exports.stats = async (req, res) => {
  const start = new Date()
  start.setHours(0, 0, 0, 0)

  const allLogs = await CheckLog.find().sort({ createdAt: 1 }).select('pass type')
  const lastState = new Map()
  allLogs.forEach((l) => lastState.set(String(l.pass), l.type))
  const inside = [...lastState.values()].filter((t) => t === 'checkin').length

  const todayCheckins = await CheckLog.countDocuments({ type: 'checkin', createdAt: { $gte: start } })
  const pendingApprovals = await Appointment.countDocuments({ status: 'pending' })

  res.json({ inside, todayCheckins, pendingApprovals })
}

// CSV export (same filters ke saath)
exports.exportCsv = async (req, res) => {
  const logs = await fetchLogs(req.query)
  const rows = [
    ['Time', 'Visitor', 'Company', 'Action', 'Scanned By', 'Location'],
    ...logs.map((l) => [
      l.createdAt.toISOString(),
      l.visitor?.name,
      l.visitor?.company,
      l.type,
      l.scannedBy?.name,
      l.location
    ])
  ]
  const csv = rows
    .map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\n')

  res.header('Content-Type', 'text/csv')
  res.attachment('checklogs.csv')
  res.send(csv)
}