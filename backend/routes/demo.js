/**
 * Demo Routes - Load demo data for testing
 * GET  /api/demo/load
 * POST /api/demo/simulate-lead
 * GET  /api/demo/stats
 */

const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Lead = require('../models/Lead');
const User = require('../models/User');
const { generateAllDemoData, generateDemoLeads } = require('../data/demoRealEstateData');
const logger = require('../config/logger');

/**
 * GET /api/demo/load
 * Load 50 demo leads + 10 demo agents (admin only)
 */
router.get('/load', protect, authorize('admin'), async (req, res) => {
  try {
    // Check if demo data already exists
    const existingDemo = await User.countDocuments({ email: /agent[0-9]+@demo/ });
    if (existingDemo > 0) {
      return res.json({
        message: 'Demo data already exists',
        existingAgents: existingDemo
      });
    }

    const { leads, users } = generateAllDemoData();

    // Hash passwords for demo users (bcrypt)
    const bcrypt = require('bcryptjs');
    for (const user of users) {
      user.password = await bcrypt.hash('Demo@123456', 10);
    }

    // Clear existing demo data if any
    await Lead.deleteMany({ userId: { $in: users.map(u => u._id) } });
    await User.deleteMany({ email: /agent[0-9]+@demo/ });

    // Insert users first
    const insertedUsers = await User.insertMany(users);
    logger.info(`✅ Created ${insertedUsers.length} demo agents`);

    // Assign leads to inserted users
    const userIdMap = {};
    insertedUsers.forEach(u => {
      userIdMap[`demo_user_${u.businessProfile.agencyName.split(' ')[1] || 1}`] = u._id;
    });

    // Insert leads with correct userId references
    for (let i = 0; i < leads.length; i++) {
      const lead = leads[i];
      const userIndex = i % insertedUsers.length;
      lead.userId = insertedUsers[userIndex]._id;
    }

    const insertedLeads = await Lead.insertMany(leads);
    logger.info(`✅ Created ${insertedLeads.length} demo leads`);

    res.json({
      success: true,
      message: 'Demo data loaded successfully',
      agentsCreated: insertedUsers.length,
      leadsCreated: insertedLeads.length,
      demoLogin: {
        email: 'agent1@demo.com',
        password: 'Demo@123456'
      }
    });
  } catch (error) {
    logger.error('Demo load error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/demo/simulate-lead
 * Simulate a new lead arriving (for testing automation)
 */
router.post('/simulate-lead', protect, async (req, res) => {
  try {
    const { city, propertyType, budgetMin, budgetMax, name, phone } = req.body;
    
    const Lead = require('../models/Lead');
    
    const newLead = new Lead({
      userId: req.user.id,
      name: name || 'Test Lead',
      email: `test.${Date.now()}@example.com`,
      phone: phone || `+91${Math.floor(7000000000 + Math.random() * 3000000000)}`,
      propertyType: propertyType || '2BHK',
      budget: {
        min: budgetMin || 5000000,
        max: budgetMax || 8000000
      },
      budgetDisplay: `₹${(budgetMin||50)}–${(budgetMax||80)} Lakhs`,
      location: {
        city: city || req.user?.businessProfile?.city || 'Mumbai',
        locality: 'Test Locality',
        area: 'Test Area'
      },
      readinessTimeline: 'Immediate',
      transactionType: 'buy',
      source: 'website',
      status: 'new',
      score: 50,
      automationLevel: 'full',
      createdAt: new Date(),
      activityLog: [{
        action: 'lead_created',
        timestamp: new Date(),
        by: 'system',
        details: 'Simulated via demo endpoint'
      }]
    });

    await newLead.save();

    // Score it
    const scoringService = require('../services/realEstateLeadScorer');
    const scoreResult = await scoringService.calculateScore(newLead);
    newLead.score = scoreResult.score;
    newLead.scoreBreakdown = scoreResult.breakdown;
    await newLead.save();

    // Notify via socket
    const io = req.app.get('io');
    if (io) {
      io.to(`user_${req.user.id}`).emit('new_lead', {
        lead: newLead,
        score: scoreResult.score
      });
    }

    res.json({
      success: true,
      message: 'Simulated lead created',
      lead: {
        id: newLead._id,
        name: newLead.name,
        score: newLead.score,
        status: newLead.status
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/demo/stats
 * Get demo system statistics
 */
router.get('/stats', protect, async (req, res) => {
  try {
    const getStats = async () => {
      const totalLeads = await Lead.countDocuments();
      const totalUsers = await User.countDocuments();
      const hotLeads = await Lead.countDocuments({ isHotLead: true });
      const avgScore = await Lead.aggregate([
        { $group: { _id: null, avg: { $avg: '$score' } } }
      ]);
      
      return {
        totalLeads,
        totalUsers,
        hotLeads,
        avgScore: avgScore[0]?.avg || 0,
        niche: 'real_estate',
        version: '3.0.0'
      };
    };

    const stats = await getStats();
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * DELETE /api/demo/clear
 * Remove all demo data (admin only)
 */
router.delete('/clear', protect, authorize('admin'), async (req, res) => {
  try {
    const result = await Promise.all([
      Lead.deleteMany({ email: /@demo/ }),
      User.deleteMany({ email: /@demo/ })
    ]);

    res.json({
      success: true,
      message: 'Demo data cleared',
      deletedLeads: result[0].deletedCount,
      deletedUsers: result[1].deletedCount
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Initialize service (optional, if needed by other components)
router.initService = (automationService) => {
  // Store or use the service if necessary
};

module.exports = router;
