const express = require('express');
const { listUsers, createStaff } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.get('/', authorize('admin', 'receptionist', 'patient'), listUsers);
router.post('/staff', authorize('admin'), createStaff);

module.exports = router;
