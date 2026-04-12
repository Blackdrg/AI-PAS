const express = require('express');
const router = express.Router();
const Conversation = require('../models/Conversation');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/', async (req, res) => {
  try {
    const conversations = await Conversation.find({ userId: req.user.id })
      .populate('leadId', 'name email')
      .sort({ updatedAt: -1 });
    res.json(conversations);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const conversation = await Conversation.findOne({ 
      _id: req.params.id, 
      userId: req.user.id 
    }).populate('leadId', 'name email');
    
    if (!conversation) return res.status(404).json({ message: 'Conversation not found' });
    res.json(conversation);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const conversation = await Conversation.create({
      ...req.body,
      userId: req.user.id
    });
    res.status(201).json(conversation);
  } catch (error) {
    res.status(400).json({ message: 'Failed to create conversation', error: error.message });
  }
});

router.post('/:id/messages', async (req, res) => {
  try {
    const conversation = await Conversation.findOne({ 
      _id: req.params.id, 
      userId: req.user.id 
    });
    
    if (!conversation) return res.status(404).json({ message: 'Conversation not found' });
    
    conversation.messages.push({
      sender: req.body.sender || 'user',
      content: req.body.content,
      timestamp: new Date()
    });
    
    await conversation.save();
    
    const io = req.app.get('io');
    io.emit('new_message', { conversationId: conversation._id, message: conversation.messages[conversation.messages.length - 1] });
    
    res.json(conversation);
  } catch (error) {
    res.status(400).json({ message: 'Failed to add message', error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const conversation = await Conversation.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!conversation) return res.status(404).json({ message: 'Conversation not found' });
    res.json(conversation);
  } catch (error) {
    res.status(400).json({ message: 'Failed to update conversation', error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const conversation = await Conversation.findOneAndDelete({ 
      _id: req.params.id, 
      userId: req.user.id 
    });
    if (!conversation) return res.status(404).json({ message: 'Conversation not found' });
    res.json({ message: 'Conversation deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
