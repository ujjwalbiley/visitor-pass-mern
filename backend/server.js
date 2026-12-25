require('dotenv').config()
require('dns').setServers(['8.8.8.8', '1.1.1.1'])
const express = require('express')
const cors = require('cors')
const connectDB = require('./config/db')
const routes = require('./routes')
const { verifySmtp } = require('./utils/notify')

const app = express()
app.use(cors())
app.use(express.json({ limit: '2mb' })) // photo base64 ke liye thoda bada limit

app.use('/api', routes)

// 404 for unknown API routes
app.use('/api', (req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` })
})

// Central error handler (4 arguments zaroori hain)
app.use((err, req, res, next) => {
  console.error('Server error:', err)
  if (res.headersSent) return next(err)
  res.status(err.status || 500).json({ error: err.message })
})

const PORT = process.env.PORT || 4000

connectDB()
  .then(() => {
    console.log('MongoDB connected')
    verifySmtp()
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`))
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message)
    process.exit(1)
  })