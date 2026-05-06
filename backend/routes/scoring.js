/**
 * Real Estate Lead Scoring Routes
 * POST /api/scoring/score/:leadId
 * POST /api/scoring/bulk
 * PUT /api/scoring/weights
 * GET  /api/scoring/leaderboard
 */

const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');

let leadScorer;

router.initService = (service) => {
  leadScorer = service;
};

/**
 * POST /api/scoring/score/:leadId
 * Score a single lead
 */
router.post('/score/:leadId', protect, async (req, res) => {
  try {
    const Lead = require('../models/Lead');
    const lead = await Lead.findById(req.params.leadId);
    
    if (!lead) {
      return res.status(404).json({ error: 'Lead not found' });
    }

    // Only owner can score their leads
    if (lead.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const result = await leadScorer.calculateScore(lead);
    
    // Update lead in DB
    lead.score = result.score;
    lead.scoreBreakdown = result.breakdown;
    await lead.save();

    res.json({
      success: true,
      leadId: lead._id,
      score: result.score,
      breakdown: result.breakdown,
      recommendation: result.recommendation
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/scoring/bulk
 * Score multiple leads (for imports)
 */
router.post('/bulk', protect, async (req, res) => {
  try {
    const { leadIds } = req.body;
    const Lead = require('../models/Lead');

    const leads = await Lead.find({
      _id: { $in: leadIds },
      userId: req.user.id
    });

    const results = await leadScorer.scoreMultipleLeads(leads);

    // Bulk update
    for (const result of results) {
      await Lead.findByIdAndUpdate(result.leadId, {
        score: result.score,
        scoreBreakdown: result.breakdown
      });
    }

    res.json({
      success: true,
      scored: results.length,
      results: results.slice(0, 10) // Return first 10 only
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/scoring/leaderboard
 * Get top-scoring leads (hot leads) for user
 */
router.get('/leaderboard', protect, async (req, res) => {
  try {
    const Lead = require('../models/Lead');
    const { limit = 10, status } = req.query;

    const query = {
      userId: req.user.id,
      isHotLead: true
    };

    if (status) {
      query.status = { $in: ['new', 'contacted', 'qualified'] };
    }

    const hotLeads = await Lead.find(query)
      .sort({ score: -1, createdAt: -1 })
      .limit(parseInt(limit))
      .select('name phone email score status propertyType location city budget expectedValue createdAt');

    res.json({ hotLeads });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * PUT /api/scoring/weights
 * Admin only: update scoring weights
 */
router.put('/weights', protect, authorize('admin'), (req, res) => {
  try {
    const { weights } = req.body;
    leadScorer.updateWeights(weights);
    res.json({ success: true, message: 'Weights updated', currentWeights: leadScorer.weights });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/scoring/analytics
 * Get scoring analytics for user
 */
router.get('/analytics', protect, async (req, res) => {
  try {
    const Lead = require('../models/Lead');
    const userId = req.user.id;

    const [
      totalLeads,
      avgScore,
      hotLeadsCount,
      scoreDistribution
    ] = await Promise.all([
      Lead.countDocuments({ userId }),
      Lead.aggregate([
        { $match: { userId: mongoose.Types.ObjectId(userId) } },
        { $group: { _id: null, avg: { $avg: '$score' } } }
      ]),
      Lead.countDocuments({ userId, isHotLead: true }),
      Lead.aggregate([
        { $match: { userId: mongoose.Types.ObjectId(userId) } },
        {
          $bucket: {
            groupBy: '$score',
            boundaries: [0, 20, 40, 60, 80, 100],
            default: 'Other',
            output: { count: { $sum: 1 } }
          }
        }
      ])
    ]);

    res.json({
      totalLeads,
      avgScore: avgScore[0]?.avg || 0,
      hotLeadsCount,
      scoreDistribution
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
