const express = require('express');
const router = express.Router();
const { getQuestions, getRandomQuestions, createQuestion, updateQuestion, deleteQuestion, getTestQuestions } = require('../controllers/questionController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.get('/', protect, getQuestions);
router.get('/random', protect, getRandomQuestions);
router.get('/test/:type', protect, getTestQuestions);
router.post('/', protect, adminOnly, createQuestion);
router.put('/:id', protect, adminOnly, updateQuestion);
router.delete('/:id', protect, adminOnly, deleteQuestion);

module.exports = router;
