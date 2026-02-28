const express = require('express');
const { getAdminAnalytics, getDoctorAnalytics } = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.get('/admin', authorize('admin'), getAdminAnalytics);
router.get('/doctor', authorize('doctor'), getDoctorAnalytics);

module.exports = router;
