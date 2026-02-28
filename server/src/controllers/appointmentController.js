const Appointment = require('../models/Appointment');
const asyncHandler = require('../utils/asyncHandler');

const createAppointment = asyncHandler(async (req, res) => {
  const { patientId, doctorId, date, reason } = req.body;

  if (!patientId || !doctorId || !date) {
    res.status(400);
    throw new Error('patientId, doctorId and date are required');
  }

  const appointment = await Appointment.create({
    patientId,
    doctorId,
    date,
    reason: reason || '',
    createdBy: req.user._id,
  });

  res.status(201).json(appointment);
});

const listAppointments = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.user.role === 'doctor') {
    filter.doctorId = req.user._id;
  }

  const appointments = await Appointment.find(filter)
    .populate('patientId', 'name age gender contact')
    .populate('doctorId', 'name')
    .sort({ date: 1 });

  res.json(appointments);
});

const updateAppointmentStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const appointment = await Appointment.findById(req.params.id);

  if (!appointment) {
    res.status(404);
    throw new Error('Appointment not found');
  }

  appointment.status = status || appointment.status;
  await appointment.save();

  res.json(appointment);
});

const cancelAppointment = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);

  if (!appointment) {
    res.status(404);
    throw new Error('Appointment not found');
  }

  appointment.status = 'cancelled';
  await appointment.save();

  res.json({ message: 'Appointment cancelled', appointment });
});

module.exports = {
  createAppointment,
  listAppointments,
  updateAppointmentStatus,
  cancelAppointment,
};
