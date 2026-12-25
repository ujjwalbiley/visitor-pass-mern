const router = require('express').Router()
const { auth, authorize } = require('../middleware/auth')
const authC = require('../controllers/authController')
const apptC = require('../controllers/appointmentController')
const passC = require('../controllers/passController')
const checkC = require('../controllers/checkController')
const reportC = require('../controllers/reportController')

// Auth & users
router.post('/auth/register', authC.register)
router.post('/auth/login', authC.login)
router.get('/users/hosts', auth, authC.hosts)
router.post('/users', auth, authorize('admin'), authC.createStaff)

// Appointments
router.post('/appointments', auth, apptC.create)
router.get('/appointments', auth, apptC.list)
router.patch('/appointments/:id/decision', auth, authorize('employee', 'admin'), apptC.decide)
router.delete('/appointments/:id', auth, authorize('admin'), apptC.remove)

// Passes
router.post('/passes/issue/:appointmentId', auth, authorize('security', 'admin'), passC.issue)
router.get('/passes/appointment/:appointmentId/badge.pdf', auth, passC.badge)
router.get('/passes/appointment/:appointmentId', auth, passC.getByAppointment)
router.patch('/passes/:id/revoke', auth, authorize('security', 'admin'), passC.revoke)

// Check-in / check-out
router.post('/checks/scan', auth, authorize('security', 'admin'), checkC.scan)

// Reports
router.get('/reports/stats', auth, authorize('admin', 'security'), reportC.stats)
router.get('/reports/logs', auth, authorize('admin', 'security'), reportC.logs)
router.get('/reports/logs.csv', auth, authorize('admin', 'security'), reportC.exportCsv)

module.exports = router