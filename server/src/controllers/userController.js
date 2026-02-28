const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

const listUsers = asyncHandler(async (req, res) => {
  const { role } = req.query;

  if (req.user.role !== 'admin') {
    if (role !== 'doctor') {
      res.status(403);
      throw new Error('Only admin can view full user list');
    }
  }

  const filter = role ? { role } : {};
  const users = await User.find(filter).select('-password').sort({ createdAt: -1 });
  res.json(users);
});

const createStaff = asyncHandler(async (req, res) => {
  const { name, email, password, role, specialization } = req.body;

  if (!['doctor', 'receptionist'].includes(role)) {
    res.status(400);
    throw new Error('Role must be doctor or receptionist');
  }

  const exists = await User.findOne({ email });
  if (exists) {
    res.status(400);
    throw new Error('Email already exists');
  }

  const user = await User.create({
    name,
    email,
    password,
    role,
    doctorProfile: role === 'doctor' ? { specialization: specialization || '' } : undefined,
  });

  res.status(201).json({
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    doctorProfile: user.doctorProfile,
  });
});

module.exports = { listUsers, createStaff };
