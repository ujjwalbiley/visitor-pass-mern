require('dotenv').config()
require('dns').setServers(['8.8.8.8', '1.1.1.1'])
const express = require('express')
const cors = require('cors')
const connectDB = require('./config/db')
const routes = require('./routes')

const app = express()
app.use(cors())
app.use(express.json({ limit: '2mb' })) // photo base64 ke liye thoda bada limit

app.use('/api', routes)

// Central error handler
app.use((err, req, res, next) => {
  res.status(500).json({ error: err.message })
})

const PORT = process.env.PORT || 4000
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`))
})