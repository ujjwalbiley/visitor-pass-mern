const Visitor = require('../models/Visitor')
const Appointment = require('../models/Appointment')
const User = require('../models/User')
const { notify } = require('../utils/notify')

// Visitor pre-registration ya employee invite
exports.create = async (req, res) => {
  try {
    const { visitorName, visitorPhone, visitorEmail, company, photo, host, purpose, visitDate, location } = req.body

    const visitor = await Visitor.create({
      name: visitorName,
      phone: visitorPhone,
      email: visitorEmail,
      company,
      photo
    })

    // Agar employee khud host hai to invite auto-approved hai
    const isSelfHost = req.user.role === 'employee' && req.user.id === host
    const appointment = await Appointment.create({
      visitor: visitor._id,
      host,
      createdBy: req.user.id,
      purpose,
      visitDate,
      location,
      status: isSelfHost ? 'approved' : 'pending'
    })

    const hostUser = await User.findById(host)
    await notify(hostUser?.email, 'New visitor request', `${visitorName} is scheduled to visit on ${visitDate}. Purpose: ${purpose}`)

    res.status(201).json(appointment)
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
}

// Role ke hisaab se list
exports.list = async (req, res) => {
  const filter = {}
  if (req.query.status) filter.status = req.query.status
  if (req.user.role === 'employee') filter.host = req.user.id
  if (req.user.role === 'visitor') filter.createdBy = req.user.id

  const items = await Appointment.find(filter)
    .populate('visitor', 'name email phone company')
    .populate('host', 'name department')
    .sort({ visitDate: -1 })
  res.json(items)
}

// Host (ya admin) approve / reject karta hai
exports.decide = async (req, res) => {
  const { status } = req.body
  if (!['approved', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'status must be approved or rejected' })
  }

  const appointment = await Appointment.findById(req.params.id).populate('visitor')
  if (!appointment) return res.status(404).json({ error: 'Appointment not found' })

  if (req.user.role === 'employee' && appointment.host.toString() !== req.user.id) {
    return res.status(403).json({ error: 'You are not the host of this visit' })
  }

  appointment.status = status
  await appointment.save()

  await notify(
    appointment.visitor.email,
    `Your visit request was ${status}`,
    `Hello ${appointment.visitor.name}, your visit on ${appointment.visitDate} is ${status}.`
  )

  res.json(appointment)
}