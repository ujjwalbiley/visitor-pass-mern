const PDFDocument = require('pdfkit')
const QRCode = require('qrcode')
const Pass = require('../models/Pass')
const Appointment = require('../models/Appointment')
const { makeToken, toQR } = require('../utils/qr')
const { notify } = require('../utils/notify')

// Approved appointment ke liye pass banata hai
exports.issue = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.appointmentId).populate('visitor')
    if (!appointment) return res.status(404).json({ error: 'Appointment not found' })
    if (appointment.status !== 'approved') {
      return res.status(400).json({ error: 'Appointment is not approved' })
    }

    // Ek appointment ka ek hi active pass ho
    const existing = await Pass.findOne({ appointment: appointment._id, status: 'active' })
    if (existing) {
      return res.json({ ...existing.toObject(), qr: await toQR(existing.token) })
    }

    // Pass us din ke liye valid hai (din ki shuruat se end tak)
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

    await notify(
      appointment.visitor.email,
      'Your visitor pass',
      `Your pass is ready. Show the QR code at the entrance on ${new Date(appointment.visitDate).toLocaleDateString()}.`
    )

    res.status(201).json({ ...pass.toObject(), qr: await toQR(token) })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

// Appointment ka active pass + QR
exports.getByAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.appointmentId)
    if (!appointment) return res.status(404).json({ error: 'Appointment not found' })

    // Visitor sirf apna pass dekh sake
    if (req.user.role === 'visitor' && appointment.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Not your pass' })
    }

    const pass = await Pass.findOne({ appointment: appointment._id, status: 'active' })
    if (!pass) return res.status(404).json({ error: 'Pass not issued yet' })

    res.json({ ...pass.toObject(), qr: await toQR(pass.token) })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

// Pass revoke (security / admin)
exports.revoke = async (req, res) => {
  try {
    const pass = await Pass.findByIdAndUpdate(req.params.id, { status: 'revoked' }, { new: true })
    if (!pass) return res.status(404).json({ error: 'Pass not found' })
    res.json(pass)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

// Visitor badge PDF: photo + details + QR
exports.badge = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.appointmentId)
      .populate('visitor')
      .populate('host', 'name department')
    if (!appointment) return res.status(404).json({ error: 'Appointment not found' })

    if (req.user.role === 'visitor' && appointment.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Not your badge' })
    }

    const pass = await Pass.findOne({ appointment: appointment._id, status: 'active' })
    if (!pass) return res.status(404).json({ error: 'Pass not issued yet' })

    const visitor = appointment.visitor
    const qrBuffer = await QRCode.toBuffer(pass.token, { width: 220, margin: 1 })

    res.setHeader('Content-Type', 'application/pdf')
    res.setHeader('Content-Disposition', `attachment; filename="badge-${pass._id}.pdf"`)

    const doc = new PDFDocument({ size: [300, 460], margin: 20 })
    doc.pipe(res)

    // Header
    doc.rect(0, 0, 300, 60).fill('#10b981')
    doc.fillColor('#ffffff').fontSize(18).text('VISITOR PASS', 0, 22, { align: 'center', width: 300 })

    // Photo (base64 data URL ho to)
    if (visitor.photo) {
      try {
        const imgBuffer = Buffer.from(visitor.photo.split(',').pop(), 'base64')
        doc.image(imgBuffer, 110, 75, { fit: [80, 80] })
      } catch {
        // Photo format supported nahi, skip karein
      }
    }

    // Visitor details
    doc.y = 165
    doc.x = 20
    doc.fillColor('#0f172a').fontSize(15).text(visitor.name, { align: 'center', width: 260 })
    doc.fontSize(10).fillColor('#475569')
    if (visitor.company) doc.text(visitor.company, { align: 'center', width: 260 })
    doc.text(`Host: ${appointment.host?.name || '-'}`, { align: 'center', width: 260 })
    doc.text(`Purpose: ${appointment.purpose || '-'}`, { align: 'center', width: 260 })
    doc.text(`Visit date: ${new Date(appointment.visitDate).toLocaleDateString()}`, { align: 'center', width: 260 })

    // QR
    const qrY = doc.y + 10
    doc.image(qrBuffer, 70, qrY, { fit: [160, 160] })

    // Footer text QR ke neeche
    doc.y = qrY + 170
    doc.x = 20
    doc.fontSize(9).fillColor('#64748b')
      .text(`Valid: ${new Date(pass.validFrom).toLocaleDateString()}`, { align: 'center', width: 260 })
      .text('Show this badge at the entrance', { align: 'center', width: 260 })

    doc.end()
  } catch (err) {
    if (!res.headersSent) res.status(500).json({ error: err.message })
  }
}