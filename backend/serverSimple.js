const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

// Middleware
app.use(cors({ origin: '*', credentials: true }));
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    mode: 'quick-start'
  });
});

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'AI-Powered Automation API - Quick Start Mode',
    status: 'running'
  });
});

// Auth routes
const authSimple = require('./routes/authSimple');
app.use('/api/auth', authSimple);

// Dashboard stats
app.get('/api/dashboard/stats', (req, res) => {
  res.json({
    success: true,
    data: {
      totalLeads: 150,
      activeLeads: 45,
      convertedLeads: 32,
      revenue: 125000,
      conversionRate: 21.3,
      avgResponseTime: '2.5h',
      totalUsers: 28,
      activeAutomations: 12,
      tasksCompleted: 456,
      customerSatisfaction: 4.8
    }
  });
});

// Dashboard activity
app.get('/api/dashboard/activity', (req, res) => {
  res.json({
    success: true,
    data: [
      { id: 1, type: 'lead', message: 'New lead from website', time: '5 min ago', icon: '👤' },
      { id: 2, type: 'conversion', message: 'Lead converted to customer', time: '15 min ago', icon: '✅' },
      { id: 3, type: 'message', message: 'New message from client', time: '1 hour ago', icon: '💬' },
      { id: 4, type: 'automation', message: 'Automation workflow completed', time: '2 hours ago', icon: '⚡' },
      { id: 5, type: 'report', message: 'Weekly report generated', time: '3 hours ago', icon: '📊' }
    ]
  });
});

// Leads endpoint
app.get('/api/leads', (req, res) => {
  res.json({
    success: true,
    data: [
      { id: 1, name: 'John Doe', email: 'john@example.com', status: 'active', score: 85 },
      { id: 2, name: 'Jane Smith', email: 'jane@example.com', status: 'converted', score: 92 },
      { id: 3, name: 'Bob Johnson', email: 'bob@example.com', status: 'active', score: 78 }
    ]
  });
});

// Notifications endpoint
app.get('/api/notifications', (req, res) => {
  res.json({
    success: true,
    data: [
      { id: 1, title: 'New Lead', message: 'You have a new lead from the website', read: false, time: '5 min ago' },
      { id: 2, title: 'Task Complete', message: 'Automation task completed successfully', read: false, time: '1 hour ago' },
      { id: 3, title: 'Report Ready', message: 'Your weekly report is ready', read: true, time: '3 hours ago' }
    ]
  });
});

// AI Insights endpoint
app.get('/api/insights', (req, res) => {
  res.json({
    success: true,
    data: {
      insights: [
        { type: 'opportunity', message: 'Your conversion rate increased by 15% this week', priority: 'high' },
        { type: 'warning', message: 'Response time is slower than usual', priority: 'medium' },
        { type: 'suggestion', message: 'Consider automating follow-up emails', priority: 'low' }
      ],
      predictions: {
        nextWeekLeads: 52,
        expectedRevenue: 135000,
        conversionTrend: 'up'
      }
    }
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log('========================================');
  console.log(`✓ Server running on port ${PORT}`);
  console.log(`✓ Mode: Quick Start (No MongoDB)`);
  console.log(`✓ Backend API: http://localhost:${PORT}`);
  console.log('========================================');
});

module.exports = app;
