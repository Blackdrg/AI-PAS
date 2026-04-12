const express = require('express');
const router = express.Router();
const Lead = require('../models/Lead');
const Conversation = require('../models/Conversation');
const Notification = require('../models/Notification');

router.post('/lead', async (req, res) => {
  try {
    const { name, email, phone, source, value, userId } = req.body;
    const lead = await Lead.create({
      userId,
      name,
      email,
      phone,
      source: source || 'webhook',
      value: value || 0,
      score: 50
    });
    
    const io = req.app.get('io');
    io.emit('new_lead', lead);
    
    res.status(201).json({ success: true, lead });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

router.post('/conversation', async (req, res) => {
  try {
    const { userId, platform, message } = req.body;
    const conversation = await Conversation.create({
      userId,
      platform: platform || 'webhook',
      messages: [{ sender: 'user', content: message, timestamp: new Date() }]
    });
    
    const io = req.app.get('io');
    io.emit('new_conversation', conversation);
    
    res.status(201).json({ success: true, conversation });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

router.post('/notification', async (req, res) => {
  try {
    const { userId, title, message, type } = req.body;
    const notification = await Notification.create({
      userId,
      title,
      message,
      type: type || 'info'
    });
    
    const io = req.app.get('io');
    io.emit('notification', notification);
    
    res.status(201).json({ success: true, notification });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

module.exports = router;
