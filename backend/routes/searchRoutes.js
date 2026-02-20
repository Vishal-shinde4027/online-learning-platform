const express = require('express');
const router = express.Router();
const searchCtrl = require('../controllers/searchController');
const auth = require('../middleware/auth');

router.get('/', auth, searchCtrl.globalSearch);

module.exports = router;
