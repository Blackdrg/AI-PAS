const express = require('express');
const router = express.Router();
const Lead = require('../models/Lead');
const mongoose = require('mongoose');
const { protect } = require('../middleware/auth');

// Import lead scorer (will be initialized in server.js)
let leadScorer = null;

// Initialize service reference
router.initScorer = (service) => {
  leadScorer = service;
};

/**
 * GET /api/leads
 * Get all leads (supports filters + pagination)
 */
router.get('/', protect, async (req, res) => {
  try {
    const {
      search,
      status,
      city,
      source,
      propertyType,
      scoreMin,
      scoreMax,
      sortBy = 'createdAt',
      order = 'desc',
      page = 1,
      limit = 10
    } = req.query;

    const userId = req.user.id;

    const filter = {
      userId,
    };

    if (status) filter.status = status;
    if (city) {
      // supports nested locality or city depending on stored structure
      filter.$or = [
        { 'location.city': { $regex: city, $options: 'i' } },
        { 'location.locality': { $regex: city, $options: 'i' } },
      ];
    }
    if (source) filter.source = source;
    if (propertyType) filter.propertyType = propertyType;

    if (scoreMin || scoreMax) {
      filter.score = {};
      if (scoreMin) filter.score.$gte = Number(scoreMin);
      if (scoreMax) filter.score.$lte = Number(scoreMax);
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { 'location.locality': { $regex: search, $options: 'i' } },
        { propertyType: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);

    // Build sort object
    const sortOptions = { [sortBy]: order === 'desc' ? -1 : 1 };

    // Execute query with pagination
    const leads = await Lead.find(filter)
      .sort(sortOptions)
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .select('-__v -userId -updatedAt'); // Hide internal fields

    // Get total count for pagination
    const total = await Lead.countDocuments(filter);

    res.json({
      leads,
      total,
      page: Math.floor(skip / limit) + 1,
      pages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Error fetching leads:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});



/**
 * GET /api/leads/stats
 * Get lead statistics
 */
router.get('/stats', protect, async (req, res) => {
  try {
    const userId = req.user.id;

    const [
      totalLeads,
      hotLeads,
      statusCounts,
      sourceCounts,
      avgScore,
      todayLeads
    ] = await Promise.all([
      Lead.countDocuments({ userId }),
      Lead.countDocuments({ userId, isHotLead: true }),
      Lead.aggregate([
        { $match: { userId: new mongoose.Types.ObjectId(userId) } },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      Lead.aggregate([
        { $match: { userId: new mongoose.Types.ObjectId(userId) } },
        { $group: { _id: '$source', count: { $sum: 1 } } }
      ]),
      Lead.aggregate([
        { $match: { userId: new mongoose.Types.ObjectId(userId) } },
        { $group: { _id: null, avg: { $avg: '$score' } } }
      ]),
      Lead.countDocuments({
        userId,
        createdAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) }
      })
    ]);

    res.json({
      totalLeads,
      hotLeads,
      byStatus: statusCounts.reduce((acc, cur) => ({ ...acc, [cur._id]: cur.count }), {}),
      bySource: sourceCounts.reduce((acc, cur) => ({ ...acc, [cur._id]: cur.count }), {}),
      avgScore: avgScore[0]?.avg || 0,
      todayLeads
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

/**
 * GET /api/leads/:id
 * Get single lead with full details
 */
router.get('/:id', protect, async (req, res) => {
  try {
    const lead = await Lead.findOne({
      _id: req.params.id,
      userId: req.user.id
    }).select('-__v');

    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    res.json(lead);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

/**
 * POST /api/leads
 * Create new lead (with auto-scoring)
 */
router.post('/', protect, async (req, res) => {
  try {
    const leadData = {
      ...req.body,
      userId: req.user.id
    };

    // Auto-score using real estate scorer if available
    if (leadScorer) {
      try {
        const scoreResult = await leadScorer.calculateScore(leadData);
        leadData.score = scoreResult.score;
        leadData.scoreBreakdown = scoreResult.breakdown;
      } catch (error) {
        console.error('Scoring error:', error);
        leadData.score = 50; // fallback
      }
    } else {
      leadData.score = 50; // fallback if scorer not initialized
    }

    // Auto-flag hot leads
    if (leadData.score >= 80) {
      leadData.isHotLead = true;
    }

    const lead = await Lead.create(leadData);

    // Emit real-time update
    const io = req.app.get('io');
    if (io) {
      io.to(`user_${req.user.id}`).emit('new_lead', { lead, score: lead.score });
    }

    res.status(201).json(lead);
  } catch (error) {
    console.error('Error creating lead:', error);
    res.status(400).json({
      message: 'Failed to create lead',
      error: error.message
    });
  }
});

/**
 * PUT /api/leads/:id
 * Update lead
 */
router.put('/:id', protect, async (req, res) => {
  try {
    const updateData = { ...req.body };

    // Auto-score on status change to qualified
    if (updateData.status === 'qualified' && leadScorer) {
      const lead = await Lead.findOne({ _id: req.params.id, userId: req.user.id });
      if (lead) {
        const scoreResult = await leadScorer.calculateScore({ ...lead.toObject(), ...updateData });
        updateData.score = scoreResult.score;
        updateData.scoreBreakdown = scoreResult.breakdown;
        if (scoreResult.score >= 80) {
          updateData.isHotLead = true;
        }
      }
    }

    // Handle timestamp fields
    if (updateData.status === 'contacted' && !updateData.lastContactedAt) {
      updateData.lastContactedAt = new Date();
    }
    if (updateData.status === 'deal_closed' && !updateData.convertedAt) {
      updateData.convertedAt = new Date();
    }

    const lead = await Lead.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      updateData,
      { new: true, runValidators: true }
    );

    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    // Emit update
    const io = req.app.get('io');
    if (io) {
      io.to(`user_${req.user.id}`).emit('lead_updated', lead);
    }

    res.json(lead);
  } catch (error) {
    console.error('Error updating lead:', error);
    res.status(400).json({ message: 'Failed to update lead', error: error.message });
  }
});

/**
 * DELETE /api/leads/:id
 * Delete lead
 */
router.delete('/:id', protect, async (req, res) => {
  try {
    const lead = await Lead.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    res.json({ message: 'Lead deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
