const express = require('express');
const router = express.Router();
const Lead = require('../models/Lead');
const Conversation = require('../models/Conversation');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/leads/csv', async (req, res) => {
  try {
    const leads = await Lead.find({ userId: req.user.id });
    
    let csv = 'Name,Email,Phone,Company,Status,Source,Score,Value,Created\n';
    leads.forEach(lead => {
      csv += `"${lead.name}","${lead.email}","${lead.phone || ''}","${lead.company || ''}","${lead.status}","${lead.source}",${lead.score},${lead.value},"${lead.createdAt}"\n`;
    });
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=leads.csv');
    res.send(csv);
  } catch (error) {
    res.status(500).json({ message: 'Export failed', error: error.message });
  }
});

router.get('/leads/json', async (req, res) => {
  try {
    const leads = await Lead.find({ userId: req.user.id });
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename=leads.json');
    res.json(leads);
  } catch (error) {
    res.status(500).json({ message: 'Export failed', error: error.message });
  }
});

router.get('/conversations/json', async (req, res) => {
  try {
    const conversations = await Conversation.find({ userId: req.user.id });
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename=conversations.json');
    res.json(conversations);
  } catch (error) {
    res.status(500).json({ message: 'Export failed', error: error.message });
  }
});

module.exports = router;
