const express = require('express');
const router = express.Router();
const analyticsCtrl = require('../controllers/analyticsController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

const adminOnly = [auth, roleCheck('admin')];

router.get('/user-growth', ...adminOnly, analyticsCtrl.getUserGrowth);
router.get('/course-performance', ...adminOnly, analyticsCtrl.getCoursePerformance);
router.get('/engagement', ...adminOnly, analyticsCtrl.getEngagementMetrics);

module.exports = router;
