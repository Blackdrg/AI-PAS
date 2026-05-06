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

// Configure nodemailer (optional; avoid crashing if email deps/config are missing)
let transporter = null;
try {
  if (typeof nodemailer?.createTransport === 'function') {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }
} catch (e) {
  transporter = null;
}


// Middleware for logging admin actions
const logAdminAction = async (req, res, next) => {
  const originalSend = res.send;
  res.send = function(data) {
    if (res.statusCode < 400) {
      AdminLog.create({
        adminId: req.user._id,
        action: req.adminAction || 'UNKNOWN',
        targetId: req.targetId,
        targetModel: req.targetModel,
        details: req.actionDetails,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
        severity: req.actionSeverity || 'LOW'
      }).catch(console.error);
    }
    originalSend.call(this, data);
  };
  next();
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
router.use(logAdminAction);

// 🔐 1. AUTHENTICATION & ACCESS CONTROL

// Multi-factor authentication setup
router.post('/mfa/setup', async (req, res) => {
  req.adminAction = 'MFA_SETUP';
  try {
    const secret = speakeasy.generateSecret({
      name: `AI Platform (${req.user.email})`,
      issuer: 'AI Automation Platform'
    });

    await User.findByIdAndUpdate(req.user._id, {
      mfaSecret: secret.base32,
      mfaEnabled: false
    });

    const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url);
    
    res.json({
      success: true,
      secret: secret.base32,
      qrCode: qrCodeUrl,
      manualEntryKey: secret.base32
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'MFA setup failed' });
  }
});

// Verify MFA token
router.post('/mfa/verify', async (req, res) => {
  req.adminAction = 'MFA_VERIFY';
  try {
    const { token } = req.body;
    const user = await User.findById(req.user._id);
    
    const verified = speakeasy.totp.verify({
      secret: user.mfaSecret,
      encoding: 'base32',
      token,
      window: 2
    });

    if (verified) {
      await User.findByIdAndUpdate(req.user._id, { mfaEnabled: true });
      res.json({ success: true, message: 'MFA enabled successfully' });
    } else {
      res.status(400).json({ success: false, message: 'Invalid token' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: 'MFA verification failed' });
  }
});

// Login activity tracking
router.get('/auth/activity', async (req, res) => {
  try {
    const activities = await AdminLog.find({
      adminId: req.user._id,
      action: { $in: ['LOGIN', 'LOGOUT', 'MFA_VERIFY'] }
    }).sort({ createdAt: -1 }).limit(50);

    res.json({ success: true, activities });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch activity' });
  }
});

// Device verification
router.post('/auth/verify-device', async (req, res) => {
  req.adminAction = 'DEVICE_VERIFY';
  try {
    const { deviceId, deviceName } = req.body;
    const user = await User.findById(req.user._id);
    
    if (!user.trustedDevices) user.trustedDevices = [];
    
    const device = {
      id: deviceId,
      name: deviceName,
      addedAt: new Date(),
      lastUsed: new Date()
    };
    
    user.trustedDevices.push(device);
    await user.save();
    
    res.json({ success: true, message: 'Device verified and added to trusted list' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Device verification failed' });
  }
});

// 👥 2. USER MANAGEMENT SYSTEM

// Get all users with advanced filtering
router.get('/users', async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      search, 
      role, 
      status, 
      sortBy = 'createdAt', 
      sortOrder = 'desc' 
    } = req.query;

    const query = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    if (role) query.role = role;
    if (status) query.isActive = status === 'active';

    const users = await User.find(query)
      .select('-password -mfaSecret')
      .sort({ [sortBy]: sortOrder === 'desc' ? -1 : 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      users,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Bulk user actions
router.post('/users/bulk', async (req, res) => {
  req.adminAction = 'BULK_ACTION';
  try {
    const { action, userIds, data } = req.body;
    req.actionDetails = { action, userIds, data };

    let result;
    switch (action) {
      case 'activate':
        result = await User.updateMany(
          { _id: { $in: userIds } },
          { isActive: true }
        );
        break;
      case 'deactivate':
        result = await User.updateMany(
          { _id: { $in: userIds } },
          { isActive: false }
        );
        break;
      case 'delete':
        result = await User.deleteMany({ _id: { $in: userIds } });
        break;
      case 'updateRole':
        result = await User.updateMany(
          { _id: { $in: userIds } },
          { role: data.role }
        );
        break;
      default:
        return res.status(400).json({ success: false, message: 'Invalid action' });
    }

    res.json({ success: true, result, message: `Bulk ${action} completed` });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Bulk action failed' });
  }
});

// User behavioral analysis
router.get('/users/:id/analysis', async (req, res) => {
  try {
    const userId = req.params.id;
    const user = await User.findById(userId).select('-password');
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Mock behavioral analysis - in production, use ML models
    const analysis = {
      riskScore: Math.floor(Math.random() * 100),
      activityPattern: 'Normal',
      lastActive: user.lastLogin || new Date(),
      totalSessions: Math.floor(Math.random() * 100),
      averageSessionDuration: '15 minutes',
      suspiciousActivities: [],
      recommendations: [
        'User shows normal behavior patterns',
        'No security concerns detected'
      ]
    };

    res.json({ success: true, user, analysis });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Analysis failed' });
  }
});

// 📊 3. ANALYTICS & INSIGHTS PANEL

// Comprehensive dashboard stats
router.get('/dashboard/stats', async (req, res) => {
  try {
    const stats = {
      users: {
        total: await User.countDocuments(),
        active: await User.countDocuments({ isActive: true }),
        new: await User.countDocuments({ 
          createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } 
        }),
        growth: 12.5 // Mock percentage
      },
      conversations: {
        total: await Conversation.countDocuments().catch(() => 0),
        today: await Conversation.countDocuments({
          createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
        }).catch(() => 0)
      },
      leads: {
        total: await Lead.countDocuments().catch(() => 0),
        converted: await Lead.countDocuments({ status: 'converted' }).catch(() => 0)
      },
      system: {
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        cpu: os.loadavg(),
        status: 'healthy'
      },
      security: {
        threats: await SecurityEvent.countDocuments({ status: 'OPEN' }),
        blocked: await SecurityEvent.countDocuments({ type: 'IP_BLOCKED' })
      }
    };

    res.json({ success: true, stats });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch stats' });
  }
});

// Advanced analytics with AI insights
router.get('/analytics/insights', async (req, res) => {
  try {
    const { timeRange = '30d' } = req.query;
    
    // Mock AI insights - in production, use ML models
    const insights = {
      predictions: [
        {
          type: 'user_growth',
          prediction: 'Expected 25% user growth in next 30 days',
          confidence: 0.85,
          factors: ['Seasonal trends', 'Marketing campaigns', 'Product updates']
        },
        {
          type: 'churn_risk',
          prediction: '12 users at high risk of churning',
          confidence: 0.78,
          factors: ['Low engagement', 'Support tickets', 'Feature usage']
        }
      ],
      anomalies: [
        {
          type: 'traffic_spike',
          description: 'Unusual traffic increase detected',
          severity: 'medium',
          timestamp: new Date()
        }
      ],
      recommendations: [
        'Implement user retention campaign for at-risk users',
        'Optimize server capacity for expected growth',
        'Review security measures due to traffic anomalies'
      ]
    };

    res.json({ success: true, insights });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to generate insights' });
  }
});

// 🖥 4. SYSTEM MONITORING

// Real-time system metrics
router.get('/system/metrics', async (req, res) => {
  try {
    const metrics = {
      timestamp: new Date(),
      cpu: {
        usage: Math.random() * 100,
        cores: os.cpus().length,
        loadAverage: os.loadavg()
      },
      memory: {
        total: os.totalmem(),
        free: os.freemem(),
        used: os.totalmem() - os.freemem(),
        percentage: ((os.totalmem() - os.freemem()) / os.totalmem()) * 100
      },
      disk: {
        // Mock disk usage - in production, use actual disk monitoring
        total: 1000000000000,
        used: 450000000000,
        free: 550000000000,
        percentage: 45
      },
      network: {
        bytesIn: Math.floor(Math.random() * 1000000),
        bytesOut: Math.floor(Math.random() * 1000000)
      },
      services: {
        backend: { status: 'online', uptime: process.uptime() },
        database: { status: 'online', uptime: process.uptime() },
        cache: { status: 'online', uptime: process.uptime() }
      }
    };

    // Save metrics to database
    await SystemMetrics.create(metrics);

    res.json({ success: true, metrics });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch metrics' });
  }
});

// System health check
router.get('/system/health', async (req, res) => {
  try {
    const health = {
      status: 'healthy',
      timestamp: new Date(),
      services: {
        api: { status: 'up', responseTime: Math.random() * 100 },
        database: { status: 'up', responseTime: Math.random() * 50 },
        cache: { status: 'up', responseTime: Math.random() * 10 }
      },
      alerts: []
    };

    res.json({ success: true, health });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Health check failed' });
  }
});

// 🛡 9. SECURITY CONTROLS

// Security dashboard
router.get('/security/dashboard', async (req, res) => {
  try {
    const securityStats = {
      threats: {
        total: await SecurityEvent.countDocuments(),
        open: await SecurityEvent.countDocuments({ status: 'OPEN' }),
        critical: await SecurityEvent.countDocuments({ severity: 'CRITICAL' })
      },
      recentEvents: await SecurityEvent.find()
        .sort({ createdAt: -1 })
        .limit(10)
        .populate('userId', 'name email'),
      blockedIPs: await SecurityEvent.distinct('ipAddress', { type: 'IP_BLOCKED' }),
      riskScore: Math.floor(Math.random() * 100)
    };

    res.json({ success: true, securityStats });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch security data' });
  }
});

// Create security event
router.post('/security/events', async (req, res) => {
  req.adminAction = 'SECURITY_EVENT';
  try {
    const event = await SecurityEvent.create({
      ...req.body,
      automated: false
    });

    res.json({ success: true, event });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create security event' });
  }
});

// ⚙ 8. SYSTEM CONTROLS

// Get system settings
router.get('/settings', async (req, res) => {
  try {
    const settings = await SystemSettings.find().sort({ category: 1, key: 1 });
    const grouped = settings.reduce((acc, setting) => {
      if (!acc[setting.category]) acc[setting.category] = {};
      acc[setting.category][setting.key] = {
        value: setting.value,
        type: setting.type,
        description: setting.description
      };
      return acc;
    }, {});

    res.json({ success: true, settings: grouped });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to load settings' });
  }
});

// Update system settings
router.post('/settings', async (req, res) => {
  req.adminAction = 'SYSTEM_SETTINGS';
  try {
    const { category, key, value, type } = req.body;
    req.actionDetails = { category, key, value };

    const setting = await SystemSettings.findOneAndUpdate(
      { category, key },
      { value, type, lastModifiedBy: req.user._id },
      { new: true, upsert: true }
    );

    res.json({ success: true, setting });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to save settings' });
  }
});

// Feature toggles
router.post('/features/toggle', async (req, res) => {
  req.adminAction = 'FEATURE_TOGGLE';
  try {
    const { feature, enabled } = req.body;
    req.actionDetails = { feature, enabled };

    await SystemSettings.findOneAndUpdate(
      { category: 'FEATURES', key: feature },
      { value: enabled, lastModifiedBy: req.user._id },
      { upsert: true }
    );

    res.json({ success: true, message: `Feature ${feature} ${enabled ? 'enabled' : 'disabled'}` });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to toggle feature' });
  }
});

// 🧾 7. LOGS & ACTIVITY TRACKING

// Get admin logs
router.get('/logs', async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 50, 
      action, 
      severity, 
      adminId,
      startDate,
      endDate 
    } = req.query;

    const query = {};
    if (action) query.action = action;
    if (severity) query.severity = severity;
    if (adminId) query.adminId = adminId;
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const logs = await AdminLog.find(query)
      .populate('adminId', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await AdminLog.countDocuments(query);

    res.json({
      success: true,
      logs,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch logs' });
  }
});

// Export logs
router.get('/logs/export', async (req, res) => {
  req.adminAction = 'DATA_EXPORT';
  try {
    const { format = 'csv', ...filters } = req.query;
    const logs = await AdminLog.find(filters)
      .populate('adminId', 'name email')
      .sort({ createdAt: -1 });

    if (format === 'csv') {
      let csv = 'Timestamp,Admin,Action,Details,IP Address,Severity\n';
      logs.forEach(log => {
        csv += `${log.createdAt},${log.adminId?.name || 'Unknown'},${log.action},"${JSON.stringify(log.details)}",${log.ipAddress},${log.severity}\n`;
      });
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=admin-logs.csv');
      res.send(csv);
    } else {
      res.json({ success: true, logs });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: 'Export failed' });
  }
});

// 📁 5. DATA MANAGEMENT

// Database backup
router.post('/backup', async (req, res) => {
  req.adminAction = 'BACKUP_CREATE';
  req.actionSeverity = 'HIGH';
  try {
    const backupId = crypto.randomUUID();
    const timestamp = new Date().toISOString();
    
    // Mock backup process - in production, use proper backup tools
    const backup = {
      id: backupId,
      timestamp,
      size: '125MB',
      status: 'completed',
      collections: ['users', 'conversations', 'leads', 'logs']
    };

    res.json({ success: true, backup });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Backup failed' });
  }
});

// Data export
router.get('/export/:collection', async (req, res) => {
  req.adminAction = 'DATA_EXPORT';
  try {
    const { collection } = req.params;
    const { format = 'json' } = req.query;

    let data = [];
    switch (collection) {
      case 'users':
        data = await User.find().select('-password -mfaSecret');
        break;
      case 'conversations':
        data = await Conversation.find();
        break;
      case 'leads':
        data = await Lead.find();
        break;
      default:
        return res.status(400).json({ success: false, message: 'Invalid collection' });
    }

    if (format === 'csv') {
      // Convert to CSV format
      const csv = convertToCSV(data);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=${collection}.csv`);
      res.send(csv);
    } else {
      res.json({ success: true, data });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: 'Export failed' });
  }
});

// 🔔 10. NOTIFICATIONS CENTER

// Get admin notifications
router.get('/notifications', async (req, res) => {
  try {
    // Mock notifications - in production, implement proper notification system
    const notifications = [
      {
        id: '1',
        type: 'security',
        title: 'Security Alert',
        message: 'Multiple failed login attempts detected',
        severity: 'high',
        timestamp: new Date(),
        read: false
      },
      {
        id: '2',
        type: 'system',
        title: 'System Update',
        message: 'System maintenance scheduled for tonight',
        severity: 'medium',
        timestamp: new Date(),
        read: false
      }
    ];

    res.json({ success: true, notifications });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch notifications' });
  }
});

// Mark notification as read
router.patch('/notifications/:id/read', async (req, res) => {
  try {
    // Mock implementation
    res.json({ success: true, message: 'Notification marked as read' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update notification' });
  }
});

// Utility function to convert data to CSV
function convertToCSV(data) {
  if (!data.length) return '';
  
  const headers = Object.keys(data[0]);
  const csvHeaders = headers.join(',');
  const csvRows = data.map(row => 
    headers.map(header => {
      const value = row[header];
      return typeof value === 'string' ? `"${value.replace(/"/g, '""')}"` : value;
    }).join(',')
  );
  
  return [csvHeaders, ...csvRows].join('\n');
}

module.exports = router;