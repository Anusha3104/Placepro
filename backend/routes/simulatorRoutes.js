const express = require('express');
const router = express.Router();
const { startSimulator, submitSimulator } = require('../controllers/simulatorController');
const { protect } = require('../middleware/authMiddleware');

router.get('/start', protect, startSimulator);
router.post('/submit', protect, submitSimulator);

module.exports = router;
