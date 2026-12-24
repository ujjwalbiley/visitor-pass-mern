const jwt = require('jsonwebtoken')
const User = require('../models/User')

const sign = (user) =>
  jwt.sign(
    { id: user._id, role: user.role, name: user.name },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  )

// Visitor khud register karta hai
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body
    const user = await User.create({ name, email, password, role: 'visitor' })
    res.status(201).json({
      token: sign(user),
      user: { id: user._id, name: user.name, role: user.role }
    })
  } catch (err) {
    res.status(400).json({ error: err.code === 11000 ? 'Email already registered' : err.message })
  }
}

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body
    const user = await User.findOne({ email }).select('+password')
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }
    res.json({
      token: sign(user),
      user: { id: user._id, name: user.name, role: user.role }
    })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

// Admin naya staff (security / employee / admin) banata hai
exports.createStaff = async (req, res) => {
  try {
    const { name, email, password, role, department } = req.body
    const user = await User.create({ name, email, password, role, department })
    res.status(201).json({ id: user._id, name: user.name, role: user.role })
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
}

// Appointment form ke liye host (employee) list
exports.hosts = async (req, res) => {
  const hosts = await User.find({ role: 'employee' }).select('name department')
  res.json(hosts)
}