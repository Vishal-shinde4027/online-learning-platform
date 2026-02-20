const express = require('express');
const router = express.Router();
const enrollCtrl = require('../controllers/enrollmentController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

router.get('/', auth, enrollCtrl.getEnrollments);
router.post('/', auth, enrollCtrl.enroll);
router.delete('/:id', auth, roleCheck('admin'), enrollCtrl.removeEnrollment);
router.put('/:id/progress', auth, enrollCtrl.updateProgress);

module.exports = router;
