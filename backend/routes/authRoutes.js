const express = require('express');
const router = express.Router();
const { login, getMe, changePassword } = require('../controllers/authController');
const auth = require('../middleware/auth');

router.post('/login', login);
router.get('/me', auth, getMe);
router.put('/change-password', auth, changePassword);
router.put('/profile', auth, require('../middleware/upload').single('avatar'), require('../controllers/authController').updateProfile);

module.exports = router;
