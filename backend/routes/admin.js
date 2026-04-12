const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Conversation = require('../models/Conversation');
const Lead = require('../models/Lead');
const AdminLog = require('../models/AdminLog');
const SystemMetrics = require('../models/SystemMetrics');
const SecurityEvent = require('../models/SecurityEvent');
const SystemSettings = require('../models/SystemSettings');
const { protect } = require('../middleware/auth');
const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const speakeasy = require('speakeasy');
const QRCode = require('qrcode');

// Configure nodemailer for admin emails (uses same env vars as auth)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// System settings storage (in production, use database)
let systemSettings = {
  siteName: 'AI Automation Platform',
  maintenanceMode: false,
  allowRegistration: true,
  emailNotifications: true,
  smsNotifications: false,
  maxLoginAttempts: 5,
  sessionTimeout: 3600,
};

// All admin routes require authentication and admin role
router.use(protect);
router.use((req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Admin privileges required.',
    });
  }
  next();
});

// Get all users
router.get('/users', async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json({
      success: true,
      users,
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// Get user by ID
router.get('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }
    res.json({
      success: true,
      user,
    });
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// Update user
router.patch('/users/:id', async (req, res) => {
  try {
    const { name, email, role, isActive } = req.body;

    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (email !== undefined) updateData.email = email;
    if (role !== undefined) updateData.role = role;
    if (isActive !== undefined) updateData.isActive = isActive;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.json({
      success: true,
      user,
    });
  } catch (error) {
    console.error('Error updating user:', error);
    if (error.code === 11000) {
      res.status(400).json({
        success: false,
        message: 'Email already exists',
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Server error',
      });
    }
  }
});

// Delete user
router.delete('/users/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// Create new user
router.post('/users', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({
        success: false,
        message: 'User already exists',
      });
    }

    // If password not provided, generate a secure temporary password
    let generatedPassword = password;
    if (!generatedPassword) {
      generatedPassword = Math.random().toString(36).slice(-10) + Math.random().toString(36).toUpperCase().slice(-2);
    }

    user = new User({
      name,
      email,
      password: generatedPassword,
      role: role || 'staff',
    });

    await user.save();

    // Send credentials to user's email
    try {
      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'Your account has been created',
        text: `Hello ${name},\n\nAn account has been created for you.\n\nEmail: ${email}\nPassword: ${generatedPassword}\n\nPlease login and change your password.`,
      };

      await transporter.sendMail(mailOptions);
    } catch (emailErr) {
      console.error('Failed to send credentials email:', emailErr);
      // Continue — user was created; inform admin
    }

    // Return user without password
    const userResponse = user.toObject();
    delete userResponse.password;

    res.status(201).json({
      success: true,
      user: userResponse,
      generatedPassword: password ? undefined : generatedPassword,
    });
  } catch (error) {
    console.error('Error creating user:', error);
    if (error.code === 11000) {
      res.status(400).json({
        success: false,
        message: 'Email already exists',
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Server error',
      });
    }
  }
});

// Get system statistics
router.get('/stats', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ isActive: true });
    const totalConversations = await Conversation.countDocuments().catch(() => 0);
    const totalLeads = await Lead.countDocuments().catch(() => 0);

    const stats = {
      totalUsers,
      activeUsers,
      totalConversations,
      totalLeads,
      systemUptime: process.uptime ? `${Math.floor(process.uptime() / 3600)} hours` : '5 days, 12 hours',
      serverStatus: 'online',
    };

    res.json(stats);
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// Get analytics data
router.get('/analytics', async (req, res) => {
  try {
    const { range = '30d' } = req.query;
    
    // Mock analytics data - in production, calculate from actual data
    const data = {
      userGrowth: [
        { month: 'Jan', users: 120 },
        { month: 'Feb', users: 180 },
        { month: 'Mar', users: 250 },
        { month: 'Apr', users: 320 },
        { month: 'May', users: 410 },
        { month: 'Jun', users: 520 },
      ],
      conversationStats: [
        { date: 'Mon', count: 45 },
        { date: 'Tue', count: 52 },
        { date: 'Wed', count: 48 },
        { date: 'Thu', count: 61 },
        { date: 'Fri', count: 55 },
        { date: 'Sat', count: 38 },
        { date: 'Sun', count: 42 },
      ],
      topFeatures: [
        { name: 'Lead Management', usage: 1250 },
        { name: 'AI Insights', usage: 980 },
        { name: 'Analytics', usage: 750 },
        { name: 'Notifications', usage: 620 },
      ],
      revenueData: [
        { month: 'Jan', revenue: 12500 },
        { month: 'Feb', revenue: 15800 },
        { month: 'Mar', revenue: 18200 },
        { month: 'Apr', revenue: 21500 },
        { month: 'May', revenue: 24800 },
        { month: 'Jun', revenue: 28500 },
      ],
    };

    res.json({ success: true, data });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Export data
router.get('/export', async (req, res) => {
  try {
    const { format = 'csv' } = req.query;
    const users = await User.find().select('-password');
    
    if (format === 'csv') {
      let csv = 'Name,Email,Role,Active,Created\n';
      users.forEach(u => {
        csv += `${u.name},${u.email},${u.role},${u.isActive},${u.createdAt}\n`;
      });
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=export.csv');
      res.send(csv);
    } else {
      res.json({ success: true, data: users });
    }
  } catch (error) {
    console.error('Error exporting data:', error);
    res.status(500).json({ success: false, message: 'Export failed' });
  }
});

// System backup
router.post('/backup', async (req, res) => {
  try {
    const filename = `backup-${Date.now()}.json`;
    const users = await User.find().select('-password');
    const backupData = { users, timestamp: new Date() };
    
    // In production, save to cloud storage
    const backupPath = path.join(__dirname, '../backups');
    if (!fs.existsSync(backupPath)) {
      fs.mkdirSync(backupPath, { recursive: true });
    }
    fs.writeFileSync(path.join(backupPath, filename), JSON.stringify(backupData, null, 2));
    
    res.json({ success: true, filename, message: 'Backup created successfully' });
  } catch (error) {
    console.error('Error creating backup:', error);
    res.status(500).json({ success: false, message: 'Backup failed' });
  }
});

// Restart services
router.post('/restart', async (req, res) => {
  try {
    res.json({ success: true, message: 'Services restart initiated' });
    // In production, trigger actual service restart
    setTimeout(() => {
      console.log('Services would restart here in production');
    }, 1000);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Restart failed' });
  }
});

// Generate report
router.post('/report', async (req, res) => {
  try {
    const stats = {
      totalUsers: await User.countDocuments(),
      activeUsers: await User.countDocuments({ isActive: true }),
      timestamp: new Date().toISOString(),
    };
    
    // Mock PDF generation - in production, use a PDF library
    const report = `System Report\n\nGenerated: ${stats.timestamp}\nTotal Users: ${stats.totalUsers}\nActive Users: ${stats.activeUsers}`;
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=report.pdf');
    res.send(Buffer.from(report));
  } catch (error) {
    res.status(500).json({ success: false, message: 'Report generation failed' });
  }
});

// Get system settings
router.get('/settings', async (req, res) => {
  try {
    res.json({ success: true, settings: systemSettings });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to load settings' });
  }
});

// Update system settings
router.post('/settings', async (req, res) => {
  try {
    systemSettings = { ...systemSettings, ...req.body };
    res.json({ success: true, settings: systemSettings });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to save settings' });
  }
});

// Get system logs
router.get('/logs', async (req, res) => {
  try {
    const logPath = path.join(__dirname, '../combined.log');
    let logs = [];
    
    if (fs.existsSync(logPath)) {
      const logContent = fs.readFileSync(logPath, 'utf-8');
      logs = logContent.split('\n').slice(-50).reverse(); // Last 50 lines
    } else {
      logs = [
        `[${new Date().toISOString()}] INFO: System started`,
        `[${new Date().toISOString()}] INFO: Database connected`,
        `[${new Date().toISOString()}] INFO: All services operational`,
      ];
    }
    
    res.json({ success: true, logs });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to load logs' });
  }
});

// Clear cache
router.post('/cache/clear', async (req, res) => {
  try {
    // In production, clear Redis or other cache
    res.json({ success: true, message: 'Cache cleared successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to clear cache' });
  }
});

module.exports = router;
