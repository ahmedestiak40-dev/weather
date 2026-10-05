const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');

router.post('/register', userController.register);
router.post('/login', userController.login);
router.put('/preferences', auth, userController.updatePreferences);
router.get('/history', auth, userController.getSearchHistory);
router.delete('/history', auth, userController.clearSearchHistory);

module.exports = router;