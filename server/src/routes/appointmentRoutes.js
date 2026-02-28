const express = require('express');
const {
  createAppointment,
  listAppointments,
  updateAppointmentStatus,
  cancelAppointment,
} = require('../controllers/appointmentController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.get('/', authorize('admin', 'doctor', 'receptionist'), listAppointments);
router.post('/', authorize('admin', 'receptionist', 'patient'), createAppointment);
router.patch('/:id/status', authorize('admin', 'doctor', 'receptionist'), updateAppointmentStatus);
router.patch('/:id/cancel', authorize('admin', 'receptionist', 'patient'), cancelAppointment);

module.exports = router;
