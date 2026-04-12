const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// Get user profile
router.get('/', async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json({
      success: true,
      profile: {
        name: user.name,
        email: user.email,
        phone: user.phone || '',
        avatar: user.avatar || '',
        notifications: user.notificationPreferences || { email: true, sms: false, push: true },
        twoFactor: user.twoFactorEnabled || false,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Update user profile
router.patch('/', async (req, res) => {
  try {
    const { name, phone, notifications, twoFactor } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { 
        name, 
        phone, 
        notificationPreferences: notifications,
        twoFactorEnabled: twoFactor 
      },
      { new: true, runValidators: true }
    ).select('-password');
    
    res.json({ success: true, profile: user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Change password
router.post('/password', async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id).select('+password');
    
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect' });
    }
    
    user.password = newPassword;
    await user.save();
    
    res.json({ success: true, message: 'Password updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
