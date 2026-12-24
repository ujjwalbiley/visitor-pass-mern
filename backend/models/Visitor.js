const mongoose = require('mongoose')

const visitorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, lowercase: true, trim: true },
    phone: { type: String, required: true },
    company: String,
    photo: String // base64 image ya URL
  },
  { timestamps: true }
)

module.exports = mongoose.model('Visitor', visitorSchema)