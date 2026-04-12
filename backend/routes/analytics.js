const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Lead = require('../models/Lead');
const Conversation = require('../models/Conversation');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/overview', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const filter = { userId: req.user._id };
    
    if (startDate && endDate) {
      filter.createdAt = { $gte: new Date(startDate), $lte: new Date(endDate) };
    }

    const [leadStats, convoStats, revenue] = await Promise.all([
      Lead.aggregate([
        { $match: filter },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      Conversation.aggregate([
        { $match: filter },
        { $group: { _id: '$platform', count: { $sum: 1 } } }
      ]),
      Lead.aggregate([
        { $match: { ...filter, status: 'converted' } },
        { $group: { _id: null, total: { $sum: '$value' } } }
      ])
    ]);

    res.json({
      leads: leadStats,
      conversations: convoStats,
      revenue: revenue[0]?.total || 0
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.get('/trends', async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const trends = await Lead.aggregate([
      { $match: { userId: req.user._id, createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
          value: { $sum: '$value' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json(trends);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.get('/conversion', async (req, res) => {
  try {
    const total = await Lead.countDocuments({ userId: req.user._id });
    const converted = await Lead.countDocuments({ userId: req.user._id, status: 'converted' });
    const rate = total > 0 ? ((converted / total) * 100).toFixed(2) : 0;

    res.json({ total, converted, rate: parseFloat(rate) });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
