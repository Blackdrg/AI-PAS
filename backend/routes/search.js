const express = require('express');
const router = express.Router();
const Lead = require('../models/Lead');
const Conversation = require('../models/Conversation');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/', async (req, res) => {
  try {
    const { q, type = 'all' } = req.query;
    
    if (!q) {
      return res.status(400).json({ message: 'Search query required' });
    }

    const searchRegex = new RegExp(q, 'i');
    const results = { leads: [], conversations: [] };

    if (type === 'all' || type === 'leads') {
      results.leads = await Lead.find({
        userId: req.user.id,
        $or: [
          { name: searchRegex },
          { email: searchRegex },
          { company: searchRegex },
          { notes: searchRegex }
        ]
      }).limit(20);
    }

    if (type === 'all' || type === 'conversations') {
      results.conversations = await Conversation.find({
        userId: req.user.id,
        'messages.content': searchRegex
      }).limit(20);
    }

    res.json(results);
  } catch (error) {
    res.status(500).json({ message: 'Search failed', error: error.message });
  }
});

module.exports = router;
