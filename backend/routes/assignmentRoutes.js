const express = require('express');
const router = express.Router();
const assignCtrl = require('../controllers/assignmentController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

router.get('/', auth, assignCtrl.getAssignments);
router.get('/:id', auth, assignCtrl.getAssignment);
router.post('/', auth, roleCheck('admin'), assignCtrl.createAssignment);
router.put('/:id', auth, roleCheck('admin'), assignCtrl.updateAssignment);
router.delete('/:id', auth, roleCheck('admin'), assignCtrl.deleteAssignment);
router.post('/:id/submit', auth, assignCtrl.submitAssignment);
router.get('/:id/submissions', auth, roleCheck('admin'), assignCtrl.getSubmissions);
router.put('/submissions/:id/grade', auth, roleCheck('admin'), assignCtrl.gradeSubmission);

module.exports = router;
