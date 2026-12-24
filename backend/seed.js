require('dotenv').config()
require('dns').setServers(['8.8.8.8', '1.1.1.1'])
const mongoose = require('mongoose')
const User = require('./models/User')
const Visitor = require('./models/Visitor')
const Appointment = require('./models/Appointment')
const Pass = require('./models/Pass')
const CheckLog = require('./models/CheckLog')

;(async () => {
  await mongoose.connect(process.env.MONGO_URI)
  await Promise.all([
    User.deleteMany(), Visitor.deleteMany(), Appointment.deleteMany(),
    Pass.deleteMany(), CheckLog.deleteMany()
  ])

  await User.create({ name: 'Admin', email: 'admin@demo.com', password: 'admin123', role: 'admin' })
  await User.create({ name: 'Ravi (Security)', email: 'security@demo.com', password: 'security123', role: 'security' })
  const host = await User.create({ name: 'Priya (HR)', email: 'employee@demo.com', password: 'employee123', role: 'employee', department: 'HR' })

  const visitor = await Visitor.create({ name: 'Amit Sharma', phone: '9876543210', email: 'amit@example.com', company: 'ABC Pvt Ltd' })
  await Appointment.create({
    visitor: visitor._id,
    host: host._id,
    createdBy: host._id,
    purpose: 'Interview',
    visitDate: new Date(),
    status: 'approved'
  })

  console.log('Seed complete')
  console.log('Admin:    admin@demo.com / admin123')
  console.log('Security: security@demo.com / security123')
  console.log('Employee: employee@demo.com / employee123')
  process.exit(0)
})()