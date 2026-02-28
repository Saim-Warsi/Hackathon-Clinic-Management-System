const User = require('../models/User');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const Prescription = require('../models/Prescription');
const DiagnosisLog = require('../models/DiagnosisLog');
const asyncHandler = require('../utils/asyncHandler');

const getAdminAnalytics = asyncHandler(async (req, res) => {
  const [totalPatients, totalDoctors, totalReceptionists, totalAppointments] = await Promise.all([
    Patient.countDocuments(),
    User.countDocuments({ role: 'doctor' }),
    User.countDocuments({ role: 'receptionist' }),
    Appointment.countDocuments(),
  ]);

  const monthlyAppointments = await Appointment.aggregate([
    {
      $group: {
        _id: { $month: '$date' },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const commonDiagnosis = await DiagnosisLog.aggregate([
    { $group: { _id: '$diagnosis', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 5 },
  ]);

  const simulatedRevenue = totalAppointments * 1500;

  res.json({
    totalPatients,
    totalDoctors,
    totalReceptionists,
    totalAppointments,
    simulatedRevenue,
    monthlyAppointments,
    commonDiagnosis,
  });
});

const getDoctorAnalytics = asyncHandler(async (req, res) => {
  const doctorId = req.user._id;

  const [appointmentsCount, completedAppointments, prescriptionCount] = await Promise.all([
    Appointment.countDocuments({ doctorId }),
    Appointment.countDocuments({ doctorId, status: 'completed' }),
    Prescription.countDocuments({ doctorId }),
  ]);

  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const end = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);

  const dailyAppointments = await Appointment.find({
    doctorId,
    date: { $gte: start, $lt: end },
  }).populate('patientId', 'name');

  res.json({
    appointmentsCount,
    completedAppointments,
    prescriptionCount,
    dailyAppointments,
  });
});

module.exports = { getAdminAnalytics, getDoctorAnalytics };
