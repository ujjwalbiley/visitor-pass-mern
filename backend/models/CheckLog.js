const mongoose = require('mongoose')

// Har scan ka record. Ye hi audit log ka kaam bhi karta hai.
const checkLogSchema = new mongoose.Schema(
  {
    pass: { type: mongoose.Schema.Types.ObjectId, ref: 'Pass', required: true },
    visitor: { type: mongoose.Schema.Types.ObjectId, ref: 'Visitor', required: true },
    type: { type: String, enum: ['checkin', 'checkout'], required: true },
    scannedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    location: { type: String, default: 'Main Office' }
  },
  { timestamps: true }
)

module.exports = mongoose.model('CheckLog', checkLogSchema)