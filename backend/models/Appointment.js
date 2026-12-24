const mongoose = require('mongoose')

const appointmentSchema = new mongoose.Schema(
  {
    visitor: { type: mongoose.Schema.Types.ObjectId, ref: 'Visitor', required: true },
    host: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    purpose: String,
    visitDate: { type: Date, required: true },
    location: { type: String, default: 'Main Office' }, // multi-location ka base
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending'
    }
  },
  { timestamps: true }
)

module.exports = mongoose.model('Appointment', appointmentSchema)