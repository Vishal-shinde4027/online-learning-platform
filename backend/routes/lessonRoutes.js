const express = require('express');
const router = express.Router();
const lessonCtrl = require('../controllers/lessonController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const upload = require('../middleware/upload');

const lessonUpload = upload.fields([
    { name: 'video', maxCount: 1 },
    { name: 'subtitle', maxCount: 1 },
    { name: 'resource', maxCount: 1 }
]);

router.get('/', auth, lessonCtrl.getLessons);
router.get('/:id', auth, lessonCtrl.getLesson);
router.post('/', auth, roleCheck('admin'), lessonUpload, lessonCtrl.createLesson);
router.put('/:id', auth, roleCheck('admin'), lessonUpload, lessonCtrl.updateLesson);
router.delete('/:id', auth, roleCheck('admin'), lessonCtrl.deleteLesson);

module.exports = router;
