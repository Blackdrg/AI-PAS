const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const User = require('../models/User');
const Notification = require('../models/Notification');

// Register device token for push notifications
router.post('/register-device', protect, async (req, res) => {
  try {
    const { deviceToken } = req.body;
    const userId = req.user.id;

    // Update user with device token
    await User.findByIdAndUpdate(userId, { deviceToken });

    res.json({ message: 'Device token registered successfully' });
  } catch (error) {
    console.error('Error registering device token:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Send push notification to user (for testing/admin purposes)
router.post('/send-notification', protect, async (req, res) => {
  try {
    const { title, body, userId } = req.body;

    // In a real implementation, you would use FCM/APNs to send the notification
    // For now, we'll just log it and return success
    console.log(`Sending notification to user ${userId}: ${title} - ${body}`);

    // Here you would integrate with Firebase Cloud Messaging or Apple Push Notification service
    // Example:
    // const message = {
    //   to: user.deviceToken,
    //   notification: { title, body },
    // };
    // await fetch('https://fcm.googleapis.com/fcm/send', { ... });

    res.json({ message: 'Notification sent successfully' });
  } catch (error) {
    console.error('Error sending notification:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's device token
router.get('/device-token', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('deviceToken');
    res.json({ deviceToken: user.deviceToken });
  } catch (error) {
    console.error('Error getting device token:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's notifications
router.get('/user-notifications', protect, async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(notifications);
  } catch (error) {
    console.error('Error getting notifications:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Mark notification as read
router.put('/mark-read/:id', protect, async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { read: true },
      { new: true }
    );
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }
    res.json(notification);
  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
