const express = require('express');
const router = express.Router();
const Plan = require('../models/Plan');
const { protect, authorize } = require('../middleware/auth');

// Public: list active plans
router.get('/', async (req, res) => {
  try {
    const plans = await Plan.find({ isActive: true }).sort({ price: 1 });
    res.json({ success: true, plans });
  } catch (err) {
    console.error('Error fetching plans:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Admin: create plan
router.post('/', protect, authorize('admin'), async (req, res) => {
  try {
    const { name, price, billingCycle, features, isActive } = req.body;
    const plan = new Plan({ name, price, billingCycle, features, isActive });
    await plan.save();
    res.status(201).json({ success: true, plan });
  } catch (err) {
    console.error('Error creating plan:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Admin: update plan
router.patch('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const plan = await Plan.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!plan) return res.status(404).json({ success: false, message: 'Plan not found' });
    res.json({ success: true, plan });
  } catch (err) {
    console.error('Error updating plan:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Admin: delete plan
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const plan = await Plan.findByIdAndDelete(req.params.id);
    if (!plan) return res.status(404).json({ success: false, message: 'Plan not found' });
    res.json({ success: true, message: 'Plan deleted' });
  } catch (err) {
    console.error('Error deleting plan:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
