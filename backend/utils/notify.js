const nodemailer = require('nodemailer')

const transporter = process.env.SMTP_HOST
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
    })
  : null

// Notification fail ho to bhi main request nahi tootni chahiye
exports.notify = async (to, subject, text) => {
  if (!to) return
  try {
    if (!transporter) {
      console.log(`[notify] to=${to} | ${subject} | ${text}`)
      return
    }
    await transporter.sendMail({ from: process.env.SMTP_FROM, to, subject, text })
  } catch (err) {
    console.error('Notification failed:', err.message)
  }
}