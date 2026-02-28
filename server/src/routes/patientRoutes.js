const express = require('express');
const {
  createPatient,
  listPatients,
  getPatientById,
  updatePatient,
  getPatientTimeline,
} = require('../controllers/patientController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.get('/', authorize('admin', 'doctor', 'receptionist'), listPatients);
router.post('/', authorize('admin'), createPatient);
router.get('/:id', authorize('admin', 'doctor', 'receptionist', 'patient'), getPatientById);
router.put('/:id', authorize('admin', 'receptionist'), updatePatient);
router.get('/:id/timeline', authorize('admin', 'doctor', 'receptionist', 'patient'), getPatientTimeline);

module.exports = router;
