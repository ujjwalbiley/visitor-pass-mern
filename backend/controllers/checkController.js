const Pass = require('../models/Pass')
const CheckLog = require('../models/CheckLog')

// QR scan: pehli baar checkin, phir checkout, phir checkin...
exports.scan = async (req, res) => {
  const token = (req.body.token || '').trim()
  const pass = await Pass.findOne({ token }).populate('visitor', 'name company')

  if (!pass) return res.status(404).json({ result: 'DENIED', error: 'Invalid pass' })
  if (pass.status !== 'active') return res.status(403).json({ result: 'DENIED', error: 'Pass revoked' })

  const now = new Date()
  if (now < pass.validFrom || now > pass.validTo) {
    return res.status(403).json({ result: 'DENIED', error: 'Pass not valid today' })
  }

  const last = await CheckLog.findOne({ pass: pass._id }).sort({ createdAt: -1 })
  const action = !last || last.type === 'checkout' ? 'checkin' : 'checkout'

  const log = await CheckLog.create({
    pass: pass._id,
    visitor: pass.visitor._id,
    type: action,
    scannedBy: req.user.id,
    location: req.body.location
  })

  res.json({ result: 'OK', action, visitor: pass.visitor.name, log })
}