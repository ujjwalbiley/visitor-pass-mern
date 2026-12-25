const nodemailer = require('nodemailer')

// Transporter lazy banta hai, taaki .env load hone ke baad hi SMTP config padhe
let transporter = null
let smtpEnabled = false

const getTransporter = () => {
  if (transporter !== null) return transporter

  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    transporter = false // SMTP off, console mode
    return transporter
  }

  const port = Number(process.env.SMTP_PORT) || 587
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465, // 465 par SSL, 587 par STARTTLS
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  })
  smtpEnabled = true
  return transporter
}

// Server start par call karein: SMTP credentials sahi hain ya nahi
exports.verifySmtp = async () => {
  const t = getTransporter()
  if (!t) {
    console.log('[notify] SMTP not configured, notifications console par dikhenge')
    return
  }
  try {
    await t.verify()
    console.log('[notify] SMTP ready')
  } catch (err) {
    console.error('[notify] SMTP verify failed:', err.message)
  }
}

// Notification fail ho to bhi main request nahi tootni chahiye
exports.notify = async (to, subject, text) => {
  if (!to) return

  try {
    const t = getTransporter()
    if (!t) {
      console.log(`[notify] to=${to} | ${subject} | ${text}`)
      return
    }

    await t.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      subject,
      text
    })
  } catch (err) {
    console.error('Notification failed:', err.message)
  }
}