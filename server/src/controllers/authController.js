const User = require('../models/User');
const Patient = require('../models/Patient');
const asyncHandler = require('../utils/asyncHandler');
const generateToken = require('../utils/generateToken');
const normalizeContact = require('../utils/normalizeContact');

const register = asyncHandler(async (req, res) => {
  const { name, email, password, role, age, gender, contact } = req.body;
  const contactValue = String(contact || '').trim();
  const contactKey = normalizeContact(contactValue);

  if (!name || !email || !password || !role) {
    res.status(400);
    throw new Error('name, email, password and role are required');
  }

  if (role === 'patient' && !contactKey) {
    res.status(400);
    throw new Error('Contact is required for patient registration');
  }

  const existing = await User.findOne({ email });
  if (existing) {
    res.status(400);
    throw new Error('Email already registered');
  }

  const payload = {
    name,
    email,
    password,
    role,
  };

  const user = await User.create(payload);

  if (role === 'patient') {
    let patient = await Patient.findOne({
      $or: [{ contactKey }, { contact: contactValue }],
    });

    if (!patient) {
      patient = await Patient.create({
        name,
        age: age || 0,
        gender: gender || 'other',
        contact: contactValue,
        contactKey,
        createdBy: user._id,
      });
    } else if (!patient.contactKey) {
      patient.contactKey = contactKey;
      await patient.save();
    }

    user.patientProfile = {
      age: patient.age,
      gender: patient.gender,
      contact: patient.contact,
      linkedPatientId: patient._id,
    };
    await user.save();
  }

  res.status(201).json({
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    token: generateToken(user._id, user.role),
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  res.json({
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    token: generateToken(user._id, user.role),
  });
});

const me = asyncHandler(async (req, res) => {
  res.json(req.user);
});

module.exports = { register, login, me };
