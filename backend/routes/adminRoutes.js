const express = require('express');
const router = express.Router();
const adminCtrl = require('../controllers/adminController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

const adminOnly = [auth, roleCheck('admin')];

router.get('/dashboard', ...adminOnly, adminCtrl.getDashboard);
router.get('/users', ...adminOnly, adminCtrl.getUsers);
router.post('/users', ...adminOnly, adminCtrl.createUser);
router.put('/users/:id', ...adminOnly, adminCtrl.updateUser);
router.delete('/users/:id', ...adminOnly, adminCtrl.deleteUser);
router.put('/users/:id/status', ...adminOnly, adminCtrl.updateUserStatus);
router.put('/users/:id/reset-password', ...adminOnly, adminCtrl.resetPassword);
router.get('/users/:id/activity', ...adminOnly, adminCtrl.getUserActivity);

module.exports = router;
