const express = require('express');
const router = express.Router();
const settingsCtrl = require('../controllers/settingsController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

router.get('/', auth, settingsCtrl.getSettings);
router.put('/', auth, roleCheck('admin'), settingsCtrl.updateSettings);

module.exports = router;
