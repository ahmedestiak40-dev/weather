const express = require('express');
const router = express.Router();
const weatherController = require('../controllers/weatherController');
const auth = require('../middleware/auth');

router.get('/current/:city', auth, weatherController.getCurrentWeather);
router.get('/forecast/:city', auth, weatherController.getForecast);
router.post('/favorites', auth, weatherController.addToFavorites);
router.delete('/favorites/:city', auth, weatherController.removeFromFavorites);
router.get('/favorites', auth, weatherController.getFavorites);

module.exports = router;