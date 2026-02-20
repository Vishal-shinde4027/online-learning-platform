const express = require('express');
const router = express.Router();
const subCtrl = require('../controllers/submissionController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const upload = require('../middleware/upload');

router.get('/', auth, subCtrl.getSubmissions);
router.get('/:id', auth, subCtrl.getSubmission);
router.post('/', auth, roleCheck('student'), upload.single('submission'), subCtrl.submitAssignment);

module.exports = router;
