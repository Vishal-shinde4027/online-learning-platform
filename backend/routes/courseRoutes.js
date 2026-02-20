const express = require('express');
const router = express.Router();
const courseCtrl = require('../controllers/courseController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const upload = require('../middleware/upload');

router.get('/', auth, courseCtrl.getCourses);
router.get('/:id', auth, courseCtrl.getCourse);
router.post('/', auth, roleCheck('admin'), upload.single('thumbnail'), courseCtrl.createCourse);
router.put('/:id', auth, roleCheck('admin'), upload.single('thumbnail'), courseCtrl.updateCourse);
router.delete('/:id', auth, roleCheck('admin'), courseCtrl.deleteCourse);
router.put('/:id/publish', auth, roleCheck('admin'), courseCtrl.togglePublish);

module.exports = router;
