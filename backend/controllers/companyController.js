const asyncHandler = require('express-async-handler');
const Company = require('../models/Company');

// @desc    Get all companies
// @route   GET /api/companies
const getCompanies = asyncHandler(async (req, res) => {
  const companies = await Company.find().sort({ companyName: 1 });
  res.json({ success: true, data: companies });
});

// @desc    Get single company
// @route   GET /api/companies/:id
const getCompany = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id);
  if (!company) {
    res.status(404);
    throw new Error('Company not found');
  }
  res.json({ success: true, data: company });
});

// @desc    Create company
// @route   POST /api/companies
const createCompany = asyncHandler(async (req, res) => {
  const company = await Company.create(req.body);
  res.status(201).json({ success: true, data: company });
});

// @desc    Update company
// @route   PUT /api/companies/:id
const updateCompany = asyncHandler(async (req, res) => {
  const company = await Company.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!company) {
    res.status(404);
    throw new Error('Company not found');
  }
  res.json({ success: true, data: company });
});

// @desc    Delete company
// @route   DELETE /api/companies/:id
const deleteCompany = asyncHandler(async (req, res) => {
  const company = await Company.findByIdAndDelete(req.params.id);
  if (!company) {
    res.status(404);
    throw new Error('Company not found');
  }
  res.json({ success: true, message: 'Company deleted' });
});

// @desc    Calculate readiness for a user
// @route   POST /api/companies/readiness
const calculateReadiness = asyncHandler(async (req, res) => {
  const { aptitudeScore, codingScore, coreScore } = req.body;
  const companies = await Company.find();

  const readiness = companies.map((company) => ({
    companyName: company.companyName,
    difficultyLevel: company.difficultyLevel,
    description: company.description,
    readinessScore: Math.round(
      (aptitudeScore * company.aptitudeWeight / 100) +
      (codingScore * company.codingWeight / 100) +
      (coreScore * company.coreWeight / 100)
    ),
    weights: {
      aptitude: company.aptitudeWeight,
      coding: company.codingWeight,
      core: company.coreWeight,
    },
  })).sort((a, b) => b.readinessScore - a.readinessScore);

  res.json({ success: true, data: readiness });
});

module.exports = { getCompanies, getCompany, createCompany, updateCompany, deleteCompany, calculateReadiness };
