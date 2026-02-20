const express = require('express');
const router = express.Router();
const notifCtrl = require('../controllers/notificationController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

router.get('/', auth, notifCtrl.getNotifications);
router.get('/all', auth, roleCheck('admin'), notifCtrl.getAllNotifications);
router.post('/', auth, roleCheck('admin'), notifCtrl.createNotification);
router.put('/read-all', auth, notifCtrl.markAllRead);
router.put('/:id/read', auth, notifCtrl.markRead);
router.delete('/:id', auth, roleCheck('admin'), notifCtrl.deleteNotification);

module.exports = router;
