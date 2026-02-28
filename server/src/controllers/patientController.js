const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const Prescription = require('../models/Prescription');
const DiagnosisLog = require('../models/DiagnosisLog');
const asyncHandler = require('../utils/asyncHandler');
const normalizeContact = require('../utils/normalizeContact');

const createPatient = asyncHandler(async (req, res) => {
  const { name, age, gender, contact, notes } = req.body;
  const contactValue = String(contact || '').trim();
  const contactKey = normalizeContact(contactValue);

  if (!name || !age || !gender || !contact) {
    res.status(400);
    throw new Error('name, age, gender and contact are required');
  }

  if (!contactKey) {
    res.status(400);
    throw new Error('Valid contact is required');
  }

  const existingPatient = await Patient.findOne({
    $or: [{ contactKey }, { contact: contactValue }],
  });

  if (existingPatient) {
    res.status(409);
    throw new Error('Patient with this contact already exists');
  }

  const patient = await Patient.create({
    name,
    age,
    gender,
    contact: contactValue,
    contactKey,
    notes: notes || '',
    createdBy: req.user._id,
  });

  res.status(201).json(patient);
});

const listPatients = asyncHandler(async (req, res) => {
  const patients = await Patient.find().sort({ createdAt: -1 });
  res.json(patients);
});

const getPatientById = asyncHandler(async (req, res) => {
  if (
    req.user.role === 'patient' &&
    String(req.user.patientProfile?.linkedPatientId || '') !== String(req.params.id)
  ) {
    res.status(403);
    throw new Error('You can only access your own profile');
  }

  const patient = await Patient.findById(req.params.id);
  if (!patient) {
    res.status(404);
    throw new Error('Patient not found');
  }
  res.json(patient);
});

const updatePatient = asyncHandler(async (req, res) => {
  const patient = await Patient.findById(req.params.id);
  if (!patient) {
    res.status(404);
    throw new Error('Patient not found');
  }

  if (req.body.contact !== undefined) {
    const contactValue = String(req.body.contact || '').trim();
    const contactKey = normalizeContact(contactValue);

    if (!contactKey) {
      res.status(400);
      throw new Error('Valid contact is required');
    }

    const duplicate = await Patient.findOne({
      _id: { $ne: patient._id },
      $or: [{ contactKey }, { contact: contactValue }],
    });

    if (duplicate) {
      res.status(409);
      throw new Error('Another patient with this contact already exists');
    }

    patient.contact = contactValue;
    patient.contactKey = contactKey;
  }

  patient.name = req.body.name ?? patient.name;
  patient.age = req.body.age ?? patient.age;
  patient.gender = req.body.gender ?? patient.gender;
  patient.notes = req.body.notes ?? patient.notes;

  const updated = await patient.save();
  res.json(updated);
});

const getPatientTimeline = asyncHandler(async (req, res) => {
  const patientId = req.params.id;

  if (
    req.user.role === 'patient' &&
    String(req.user.patientProfile?.linkedPatientId || '') !== String(patientId)
  ) {
    res.status(403);
    throw new Error('You can only access your own timeline');
  }

  const [appointments, prescriptions, diagnoses] = await Promise.all([
    Appointment.find({ patientId }).populate('doctorId', 'name'),
    Prescription.find({ patientId }).populate('doctorId', 'name'),
    DiagnosisLog.find({ patientId }).populate('doctorId', 'name'),
  ]);

  const timeline = [
    ...appointments.map((item) => ({
      type: 'appointment',
      timestamp: item.createdAt,
      data: item,
    })),
    ...prescriptions.map((item) => ({
      type: 'prescription',
      timestamp: item.createdAt,
      data: item,
    })),
    ...diagnoses.map((item) => ({
      type: 'diagnosis',
      timestamp: item.createdAt,
      data: item,
    })),
  ].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  res.json(timeline);
});

module.exports = {
  createPatient,
  listPatients,
  getPatientById,
  updatePatient,
  getPatientTimeline,
};
