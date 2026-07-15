const express = require('express');
const router = express.Router();
const { getCompanies, getCompany, createCompany, updateCompany, deleteCompany, calculateReadiness } = require('../controllers/companyController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.get('/', protect, getCompanies);
router.post('/readiness', protect, calculateReadiness);
router.get('/:id', protect, getCompany);
router.post('/', protect, adminOnly, createCompany);
router.put('/:id', protect, adminOnly, updateCompany);
router.delete('/:id', protect, adminOnly, deleteCompany);

module.exports = router;
