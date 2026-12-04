require('dotenv').config()

const { connectDb } = require('../config/db')
const { User } = require('../models/User')

async function seedAdmin() {
  const uri = process.env.MONGODB_URI
  if (!uri) throw new Error('MONGODB_URI is required')

  const email = process.env.ADMIN_EMAIL
  const password = process.env.ADMIN_PASSWORD
  const name = process.env.ADMIN_NAME || 'TPENG Admin'
  const phone = process.env.ADMIN_PHONE

  if (!email || !password) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD are required')
  }

  await connectDb(uri)

  const existing = await User.findOne({ email: email.toLowerCase() })
  if (existing) {
    existing.role = 'admin'
    existing.name = name
    existing.isEmailVerified = true
    if (phone) existing.phone = phone
    existing.password = password
    await existing.save()
    console.info(`Admin updated: ${existing.email}`)
  } else {
    const admin = await User.create({
      name,
      email,
      phone,
      password,
      role: 'admin',
      isEmailVerified: true,
    })
    console.info(`Admin created: ${admin.email}`)
  }

  process.exit(0)
}

seedAdmin().catch((error) => {
  console.error(error)
  process.exit(1)
})
