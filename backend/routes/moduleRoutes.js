const express = require('express');
const router = express.Router();
const moduleCtrl = require('../controllers/moduleController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

router.get('/', auth, moduleCtrl.getModules);
router.post('/', auth, roleCheck('admin'), moduleCtrl.createModule);
router.put('/reorder', auth, roleCheck('admin'), moduleCtrl.reorderModules);
router.put('/:id', auth, roleCheck('admin'), moduleCtrl.updateModule);
router.delete('/:id', auth, roleCheck('admin'), moduleCtrl.deleteModule);

module.exports = router;
