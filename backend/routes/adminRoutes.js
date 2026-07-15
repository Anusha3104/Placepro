const express = require('express');
const router = express.Router();
const { getAllUsers, getAdminAnalytics, deleteUser } = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.use(protect, adminOnly);

router.get('/users', getAllUsers);
router.delete('/users/:id', deleteUser);
router.get('/analytics', getAdminAnalytics);

module.exports = router;
