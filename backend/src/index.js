require('dotenv').config()

const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const morgan = require('morgan')
const { connectDb } = require('./config/db')
const { getClientUrl } = require('./mailtrap/config')
const authRoutes = require('./routes/auth')
const bookingRoutes = require('./routes/bookings')
const adminRoutes = require('./routes/admin')
const contactRoutes = require('./routes/contact')

const app = express()
const port = Number(process.env.PORT || 5000)
const clientUrl = getClientUrl()

app.use(helmet())
app.use(
  cors({
    origin: clientUrl,
    credentials: true,
  }),
)
app.use(express.json({ limit: '100kb' }))
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'))

app.get('/api/health', (_req, res) => {
  res.json({ success: true, service: 'tpeng-backend', time: new Date().toISOString() })
})

app.use('/api/auth', authRoutes)
app.use('/api/bookings', bookingRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/contact', contactRoutes)

app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' })
})

async function start() {
  const uri = process.env.MONGODB_URI
  if (!uri) {
    throw new Error('MONGODB_URI is required. See env.example.md')
  }
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is required. See env.example.md')
  }

  await connectDb(uri)

  app.listen(port, () => {
    console.info(`TPENG API listening on http://localhost:${port}`)
  })
}

start().catch((error) => {
  console.error('Failed to start server', error)
  process.exit(1)
})
