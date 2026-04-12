const mongoose = require('mongoose');

const systemMetricsSchema = new mongoose.Schema({
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  },
  cpu: {
    usage: Number,
    cores: Number,
    loadAverage: [Number]
  },
  memory: {
    total: Number,
    used: Number,
    free: Number,
    percentage: Number
  },
  disk: {
    total: Number,
    used: Number,
    free: Number,
    percentage: Number
  },
  network: {
    bytesIn: Number,
    bytesOut: Number,
    packetsIn: Number,
    packetsOut: Number
  },
  database: {
    connections: Number,
    responseTime: Number,
    operations: Number,
    size: Number
  },
  api: {
    totalRequests: Number,
    successfulRequests: Number,
    failedRequests: Number,
    averageResponseTime: Number,
    activeConnections: Number
  },
  services: {
    backend: { status: String, uptime: Number },
    database: { status: String, uptime: Number },
    cache: { status: String, uptime: Number },
    queue: { status: String, uptime: Number }
  },
  alerts: [{
    type: String,
    message: String,
    severity: { type: String, enum: ['INFO', 'WARNING', 'ERROR', 'CRITICAL'] },
    timestamp: Date
  }]
}, {
  timestamps: true
});

// TTL index to automatically delete old metrics after 30 days
systemMetricsSchema.index({ timestamp: 1 }, { expireAfterSeconds: 2592000 });

module.exports = mongoose.model('SystemMetrics', systemMetricsSchema);