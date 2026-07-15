const express = require('express');
const router = express.Router();
const { submitResult, getUserResults, getResult, getRoadmap } = require('../controllers/resultController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, submitResult);
router.get('/', protect, getUserResults);
router.get('/roadmap', protect, getRoadmap);
router.get('/:id', protect, getResult);

module.exports = router;
