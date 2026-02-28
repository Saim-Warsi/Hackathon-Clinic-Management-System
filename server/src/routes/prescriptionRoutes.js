const express = require('express');
const {
  createPrescription,
  listPrescriptions,
  getPrescriptionPdf,
} = require('../controllers/prescriptionController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.get('/', authorize('admin', 'doctor', 'patient'), listPrescriptions);
router.post('/', authorize('doctor'), createPrescription);
router.get('/:id/pdf', authorize('admin', 'doctor', 'patient'), getPrescriptionPdf);

module.exports = router;
