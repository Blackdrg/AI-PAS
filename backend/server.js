const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const compression = require('compression');

// Models
const Lead = require('./models/Lead');
const User = require('./models/User');

// Services
const notificationService = require('./services/notificationService');
const RealEstateAutomation = require('./services/realEstateAutomation');
const RealEstateLeadScorer = require('./services/realEstateLeadScorer');

// Routes (existing imports)
const authRoutes = require('./routes/auth');
const authSimpleRoutes = require('./routes/authSimple');
const dashboardRoutes = require('./routes/dashboard');
const adminRoutes = require('./routes/admin');
const adminComprehensiveRoutes = require('./routes/adminComprehensive');
const notificationRoutes = require('./routes/notifications');
const aiInsightsRoutes = require('./routes/aiInsights');
const reportRoutes = require('./routes/report');
const plansRoutes = require('./routes/plans');
const leadsRoutes = require('./routes/leads');
const conversationsRoutes = require('./routes/conversations');
const webhooksRoutes = require('./routes/webhooks');
const analyticsRoutes = require('./routes/analytics');
const exportRoutes = require('./routes/export');
const searchRoutes = require('./routes/search');

const { protect, authorize } = require('./middleware/auth');
const errorHandler = require('./middleware/errorHandler');
const { securityHeaders, rateLimiters } = require('./middleware/security');
const { metricsMiddleware, metricsEndpoint } = require('./middleware/metrics');
const logger = require('./middleware/logger');
const { cacheMiddleware } = require('./middleware/cache');

dotenv.config();

// Global data structures for anomaly detection
const { logs, alerts, aiAnalysis, settings } = require('./data');

const app = express();
const server = http.createServer(app);

// Initialize Socket.io for real-time updates
const io = new Server(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// Connect to MongoDB
const connectDB = require('./config/db');
connectDB();

// Initialize services
let realEstateAutomation;
let leadScorer;

// After MongoDB connection is ready
mongoose.connection.once('open', () => {
  logger.info('🔌 MongoDB connected. Initializing Real Estate services...');

  // Initialize lead scorer
  leadScorer = new RealEstateLeadScorer();

  // Initialize automation service
  realEstateAutomation = new RealEstateAutomation(Lead, notificationService);

  // Score existing leads without scores
  RealEstateLeadScorer.scoreExistingLeads(Lead);

  logger.info('✅ Real Estate automation services initialized');
});

// Middleware - Security & Performance
app.use(compression());
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", 'data:', 'https:'],
      },
    },
    crossOriginEmbedderPolicy: false,
  })
);
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true,
  })
);
app.use(cookieParser());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Metrics middleware for monitoring
app.use(metricsMiddleware);

// Security headers
app.use(securityHeaders);

// Make io accessible to our router
app.set('io', io);

// Metrics endpoint for Prometheus
app.get('/metrics', (req, res) => {
  if (typeof metricsEndpoint === 'function') {
    metricsEndpoint(req, res);
  } else {
    res.send('# Metrics endpoint');
  }
});

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to the AI-Powered Automation API',
    status: 'running',
    version: process.env.APP_VERSION || '1.0.0',
  });
});

// Test route
app.get('/test', (req, res) => {
  res.json({ message: 'Server is running!' });
});

// Debug route to check if dashboard routes are loaded
app.get('/debug', (req, res) => {
  res.json({
    message: 'Debug info',
    routes: {
      auth: '/api/auth',
      dashboard: '/api/dashboard',
      admin: '/api/admin',
    },
  });
});

// Test error route
app.get('/test-error', (req, res, next) => {
  const err = new Error('This is a test error to verify the error handling middleware');
  next(err);
});

// Test real-time event route
app.post('/test-event', (req, res) => {
  const io = req.app.get('io');
  const { message } = req.body;
  const eventMessage = message || `New activity at ${new Date().toLocaleTimeString()}`;

  io.emit('dashboard_update', eventMessage);

  res.json({ success: true, message: 'Event emitted', data: eventMessage });
});

// Logs route for anomaly detection
app.post('/api/logs', (req, res) => {
  const { user, action, ip } = req.body;
  const log = { user, action, ip, timestamp: new Date() };
  logs.push(log);

  // Rule-based anomaly detection for login attempts
  if (action === 'login') {
    const sixtySecondsAgo = new Date(Date.now() - 60000);
    const recentLogs = logs.filter(
      (l) =>
        l.user === user &&
        l.action === 'login' &&
        new Date(l.timestamp) >= sixtySecondsAgo
    );
    const count = recentLogs.length;
    let level = 'Low';
    if (count >= 5) level = 'High';
    else if (count >= 3) level = 'Medium';
    if (count >= 3) {
      const alert = {
        user,
        ip,
        timestamp: new Date(),
        activity: action,
        level,
        score: count,
        explanation: `Anomaly detected: ${count} login attempts in 1 minute`,
      };
      alerts.push(alert);
      // Emit alert
      io.emit('anomaly_alert', alert);
    }
  }

  res.json({ success: true });
});

// AI analysis route
app.get('/api/ai-analysis', (req, res) => {
  if (settings.aiEnabled) {
    // Placeholder AI analysis
    const highAlerts = alerts.filter(
      (a) =>
        a.level === 'High' &&
        new Date(a.timestamp) > new Date(Date.now() - 3600000)
    );
    if (highAlerts.length > 5) {
      aiAnalysis.anomalyLevel = 'Critical';
      aiAnalysis.confidenceScores = { normal: 0.1, suspicious: 0.2, critical: 0.7 };
    } else if (highAlerts.length > 2) {
      aiAnalysis.anomalyLevel = 'Suspicious';
      aiAnalysis.confidenceScores = { normal: 0.3, suspicious: 0.5, critical: 0.2 };
    } else {
      aiAnalysis.anomalyLevel = 'Normal';
      aiAnalysis.confidenceScores = { normal: 0.8, suspicious: 0.15, critical: 0.05 };
    }
  }
  res.json(aiAnalysis);
});

// Routes with rate limiting
app.use('/api/auth', rateLimiters.auth, authSimpleRoutes);
app.use('/api/dashboard', rateLimiters.dashboard, cacheMiddleware(60), dashboardRoutes);
app.use('/api/admin', protect, authorize('admin'), adminComprehensiveRoutes);
app.use('/api/notifications', rateLimiters.api, notificationRoutes);
app.use('/api/insights', protect, cacheMiddleware(120), aiInsightsRoutes);
app.use('/api/report', cacheMiddleware(300), reportRoutes);
app.use('/api/plans', cacheMiddleware(600), plansRoutes);
app.use('/api/leads', rateLimiters.api, leadsRoutes);
app.use('/api/conversations', rateLimiters.api, conversationsRoutes);
app.use('/api/webhooks', webhooksRoutes);
app.use('/api/analytics', cacheMiddleware(180), analyticsRoutes);
app.use('/api/export', exportRoutes);
app.use('/api/search', searchRoutes);

// Real Estate specific routes
app.use('/api/automation', require('./routes/automation'));
app.use('/api/scoring', require('./routes/scoring'));
app.use('/api/demo', require('./routes/demo')); // Demo/test routes

// Initialize route services AFTER routes are imported
const automationRoutes = require('./routes/automation');
const scoringRoutes = require('./routes/scoring');
const demoRoutes = require('./routes/demo');

automationRoutes.initService(realEstateAutomation);
scoringRoutes.initService(leadScorer);
demoRoutes.initService(realEstateAutomation); // if needed
leadsRoutes.initScorer(leadScorer); // Pass scorer to leads routes

// Make services globally available
app.set('realEstateAutomation', realEstateAutomation);
app.set('leadScorer', leadScorer);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    version: process.env.APP_VERSION || '3.0.0',
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    services: {
      automation: realEstateAutomation?.isRunning ? 'running' : 'stopped',
      scoring: leadScorer ? 'initialized' : 'unavailable'
    },
    niche: 'real_estate'
  });
});

// Backward-compatible alias for environments that expect /api/system/health
app.get('/api/system/health', (req, res) => {
  // Reuse the same response shape as /health
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    version: process.env.APP_VERSION || '3.0.0',
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    services: {
      automation: realEstateAutomation?.isRunning ? 'running' : 'stopped',
      scoring: leadScorer ? 'initialized' : 'unavailable'
    },
    niche: 'real_estate'
  });
});

// Error handling middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  });
}

module.exports = app;
