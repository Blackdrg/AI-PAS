const express = require('express');
const router = express.Router();
const Lead = require('../models/Lead');
const { protect } = require('../middleware/auth');

router.use(protect);

function calculateLeadScore(lead) {
  let score = 50;
  if (lead.email) score += 10;
  if (lead.phone) score += 10;
  if (lead.company) score += 15;
  if (lead.value > 1000) score += 15;
  return Math.min(score, 100);
}

router.get('/', async (req, res) => {
  try {
    const { status, source, sortBy = 'createdAt', order = 'desc' } = req.query;
    const filter = { userId: req.user.id };
    if (status) filter.status = status;
    if (source) filter.source = source;
    
    const leads = await Lead.find(filter).sort({ [sortBy]: order === 'desc' ? -1 : 1 });
    res.json(leads);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.get('/stats', async (req, res) => {
  try {
    const stats = await Lead.aggregate([
      { $match: { userId: req.user._id } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalValue: { $sum: '$value' }
        }
      }
    ]);
    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const lead = await Lead.findOne({ _id: req.params.id, userId: req.user.id });
    if (!lead) return res.status(404).json({ message: 'Lead not found' });
    res.json(lead);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const leadData = { ...req.body, userId: req.user.id };
    leadData.score = calculateLeadScore(leadData);
    
    const lead = await Lead.create(leadData);
    
    const io = req.app.get('io');
    io.emit('new_lead', lead);
    
    res.status(201).json(lead);
  } catch (error) {
    res.status(400).json({ message: 'Failed to create lead', error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const updateData = { ...req.body };
    if (updateData.status === 'converted' && !updateData.convertedAt) {
      updateData.convertedAt = new Date();
    }
    if (updateData.status === 'contacted' && !updateData.lastContactedAt) {
      updateData.lastContactedAt = new Date();
    }
    
    const lead = await Lead.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      updateData,
      { new: true, runValidators: true }
    );
    if (!lead) return res.status(404).json({ message: 'Lead not found' });
    
    const io = req.app.get('io');
    io.emit('lead_updated', lead);
    
    res.json(lead);
  } catch (error) {
    res.status(400).json({ message: 'Failed to update lead', error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const lead = await Lead.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!lead) return res.status(404).json({ message: 'Lead not found' });
    res.json({ message: 'Lead deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
