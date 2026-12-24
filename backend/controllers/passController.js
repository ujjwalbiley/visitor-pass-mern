const Pass = require('../models/Pass')
const Appointment = require('../models/Appointment')
const { makeToken, toQR } = require('../utils/qr')
const { notify } = require('../utils/notify')

// Approved appointment ke liye pass banata hai
exports.issue = async (req, res) => {
  const appointment = await Appointment.findById(req.params.appointmentId).populate('visitor')
  if (!appointment) return res.status(404).json({ error: 'Appointment not found' })
  if (appointment.status !== 'approved') {
    return res.status(400).json({ error: 'Appointment is not approved' })
  }

  const existing = await Pass.findOne({ appointment: appointment._id, status: 'active' })
  if (existing) {
    return res.json({ ...existing.toObject(), qr: await toQR(existing.token) })
  }

  const from = new Date(appointment.visitDate)
  from.setHours(0, 0, 0, 0)
  const to = new Date(appointment.visitDate)
  to.setHours(23, 59, 59, 999)

  const token = makeToken()
  const pass = await Pass.create({
    appointment: appointment._id,
    visitor: appointment.visitor._id,
    token,
    validFrom: from,
    validTo: to,
    issuedBy: req.user.id
  })

  await notify(appointment.visitor.email, 'Your visitor pass', `Your pass is ready. Show the QR code at the entrance on ${appointment.visitDate}.`)

  res.status(201).json({ ...pass.toObject(), qr: await toQR(token) })
}

// Appointment ka active pass + QR
exports.getByAppointment = async (req, res) => {
  const appointment = await Appointment.findById(req.params.appointmentId)
  if (!appointment) return res.status(404).json({ error: 'Appointment not found' })

  // Visitor sirf apna pass dekh sake
  if (req.user.role === 'visitor' && appointment.createdBy.toString() !== req.user.id) {
    return res.status(403).json({ error: 'Not your pass' })
  }

  const pass = await Pass.findOne({ appointment: appointment._id, status: 'active' })
  if (!pass) return res.status(404).json({ error: 'Pass not issued yet' })

  res.json({ ...pass.toObject(), qr: await toQR(pass.token) })
}

exports.revoke = async (req, res) => {
  const pass = await Pass.findByIdAndUpdate(req.params.id, { status: 'revoked' }, { new: true })
  if (!pass) return res.status(404).json({ error: 'Pass not found' })
  res.json(pass)
}