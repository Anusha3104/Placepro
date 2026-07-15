const asyncHandler = require('express-async-handler');
const Result = require('../models/Result');
const Progress = require('../models/Progress');
const Company = require('../models/Company');

// @desc    Get dashboard data
// @route   GET /api/dashboard
const getDashboard = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const results = await Result.find({ userId }).sort({ createdAt: 1 });
  const progress = await Progress.find({ userId });

  // Stats
  const totalTests = results.length;
  const aptResults = results.filter(r => r.testType === 'aptitude');
  const techResults = results.filter(r => r.testType === 'technical');
  const coreResults = results.filter(r => r.testType === 'core');

  const avg = (arr, key) => arr.length
    ? Math.round(arr.reduce((s, r) => s + (r[key] || 0), 0) / arr.length)
    : 0;

  const avgAptitude = avg(aptResults, 'aptitudeScore');
  const avgCoding = avg(techResults, 'codingScore');
  const avgCore = avg(coreResults, 'coreScore');
  const overallAvg = results.length
    ? Math.round(results.reduce((s, r) => {
        const scores = [r.aptitudeScore, r.codingScore, r.coreScore].filter(x => x > 0);
        return s + (scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0);
      }, 0) / results.length)
    : 0;

  // Topic analysis
  const topicMap = {};
  for (const r of results) {
    if (r.topicScores) {
      for (const [topic, score] of r.topicScores.entries()) {
        if (!topicMap[topic]) topicMap[topic] = [];
        topicMap[topic].push(score);
      }
    }
  }
  const topicAvgs = {};
  for (const [t, scores] of Object.entries(topicMap)) {
    topicAvgs[t] = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  }

  const sortedTopics = Object.entries(topicAvgs).sort((a, b) => b[1] - a[1]);
  const strongestTopic = sortedTopics[0]?.[0] || 'N/A';
  const weakestTopic = sortedTopics[sortedTopics.length - 1]?.[0] || 'N/A';

  // Compute company readiness
  const companies = await Company.find();
  const companyReadiness = companies.map(c => ({
    companyName: c.companyName,
    readinessScore: Math.round(
      (avgAptitude * c.aptitudeWeight / 100) +
      (avgCoding * c.codingWeight / 100) +
      (avgCore * c.coreWeight / 100)
    ),
    difficultyLevel: c.difficultyLevel,
  })).sort((a, b) => b.readinessScore - a.readinessScore);

  // Trend data
  const aptitudeTrend = aptResults.map((r, i) => ({ test: i + 1, score: r.aptitudeScore, date: r.createdAt }));
  const technicalTrend = techResults.map((r, i) => ({ test: i + 1, score: r.codingScore, date: r.createdAt }));
  const coreTrend = coreResults.map((r, i) => ({ test: i + 1, score: r.coreScore, date: r.createdAt }));
  const readinessTrend = results
    .filter(r => r.readinessScore > 0)
    .map((r, i) => ({ test: i + 1, score: r.readinessScore, company: r.companyName, date: r.createdAt }));

  // Weaknesses and strengths
  const allWeaknesses = results.flatMap(r => r.weaknesses || []);
  const allStrengths = results.flatMap(r => r.strengths || []);
  const weaknessCount = {};
  for (const w of allWeaknesses) weaknessCount[w] = (weaknessCount[w] || 0) + 1;
  const topWeaknesses = Object.entries(weaknessCount).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([t]) => t);

  res.json({
    success: true,
    data: {
      stats: {
        totalTests,
        overallAvg,
        avgAptitude,
        avgCoding,
        avgCore,
        strongestTopic,
        weakestTopic,
        topWeaknesses,
      },
      companyReadiness,
      trends: { aptitudeTrend, technicalTrend, coreTrend, readinessTrend },
      topicScores: topicAvgs,
      progress,
      recentResults: results.slice(-5).reverse(),
    },
  });
});

module.exports = { getDashboard };
