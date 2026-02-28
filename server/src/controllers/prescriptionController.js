const Prescription = require('../models/Prescription');
const Patient = require('../models/Patient');
const User = require('../models/User');
const DiagnosisLog = require('../models/DiagnosisLog');
const asyncHandler = require('../utils/asyncHandler');
const { generatePrescriptionPdf } = require('../utils/pdfGenerator');

const createPrescription = asyncHandler(async (req, res) => {
  const { patientId, appointmentId, diagnosis, riskLevel, medicines, instructions, notes } = req.body;

  if (!patientId || !Array.isArray(medicines) || medicines.length === 0) {
    res.status(400);
    throw new Error('patientId and at least one medicine are required');
  }

  const patient = await Patient.findById(patientId);
  if (!patient) {
    res.status(404);
    throw new Error('Patient not found');
  }

  const normalizedMedicines = medicines.map((medicine) => ({
    name: String(medicine?.name || '').trim(),
    dosage: String(medicine?.dosage || '').trim(),
    frequency: String(medicine?.frequency || '').trim(),
    duration: String(medicine?.duration || '').trim(),
  }));

  const invalidMedicine = normalizedMedicines.find((medicine) => !medicine.name || !medicine.dosage);
  if (invalidMedicine) {
    res.status(400);
    throw new Error('Each medicine must include name and dosage (format: name|dosage|frequency|duration)');
  }

  const prescription = await Prescription.create({
    patientId,
    doctorId: req.user._id,
    appointmentId,
    diagnosis: diagnosis || '',
    medicines: normalizedMedicines,
    instructions: instructions || '',
    notes: notes || '',
  });

  if (diagnosis) {
    await DiagnosisLog.create({
      patientId,
      doctorId: req.user._id,
      diagnosis,
      symptoms: req.body.symptoms || '',
      riskLevel: riskLevel || 'low',
    });
  }

  res.status(201).json(prescription);
});

const listPrescriptions = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.user.role === 'patient') {
    const user = await User.findById(req.user._id);
    filter.patientId = user.patientProfile?.linkedPatientId;
  }

  const prescriptions = await Prescription.find(filter)
    .populate('patientId', 'name age gender')
    .populate('doctorId', 'name doctorProfile')
    .sort({ createdAt: -1 });

  res.json(prescriptions);
});

const getPrescriptionPdf = asyncHandler(async (req, res) => {
  const prescription = await Prescription.findById(req.params.id)
    .populate('patientId')
    .populate('doctorId', 'name doctorProfile');

  if (!prescription) {
    res.status(404);
    throw new Error('Prescription not found');
  }

  if (
    req.user.role === 'patient' &&
    String(req.user.patientProfile?.linkedPatientId || '') !== String(prescription.patientId?._id || '')
  ) {
    res.status(403);
    throw new Error('You can only download your own prescriptions');
  }

  const patient = await Patient.findById(prescription.patientId);
  const doctor = prescription.doctorId;

  generatePrescriptionPdf({ prescription, patient, doctor }, res);
});

module.exports = { createPrescription, listPrescriptions, getPrescriptionPdf };
