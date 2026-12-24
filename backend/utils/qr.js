const crypto = require('crypto')
const QRCode = require('qrcode')

// Random, guess na ho sakne wala pass token
exports.makeToken = () => crypto.randomBytes(16).toString('hex')

// Token ko QR image (base64 data URL) mein badalta hai
exports.toQR = (token) => QRCode.toDataURL(token)