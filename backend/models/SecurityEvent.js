const mongoose = require('mongoose');

const securityEventSchema = new mongoose.Schema({
  type: {
    type: String,
    required: true,
    enum: [
      'FAILED_LOGIN', 'SUSPICIOUS_ACTIVITY', 'BRUTE_FORCE', 'IP_BLOCKED',
      'UNAUTHORIZED_ACCESS', 'DATA_BREACH_ATTEMPT', 'MALWARE_DETECTED',
      'VULNERABILITY_SCAN', 'PRIVILEGE_ESCALATION', 'ANOMALY_DETECTED'
    ]
  },
  severity: {
    type: String,
    enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  ipAddress: {
    type: String,
    required: true
  },
  userAgent: String,
  location: {
    country: String,
    city: String,
    coordinates: [Number]
  },
  details: {
    type: mongoose.Schema.Types.Mixed
  },
  status: {
    type: String,
    enum: ['OPEN', 'INVESTIGATING', 'RESOLVED', 'FALSE_POSITIVE'],
    default: 'OPEN'
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  resolution: String,
  automated: {
    type: Boolean,
    default: false
  },
  riskScore: {
    type: Number,
    min: 0,
    max: 100
  }
}, {
  timestamps: true
});

securityEventSchema.index({ type: 1, createdAt: -1 });
securityEventSchema.index({ severity: 1, status: 1 });
securityEventSchema.index({ ipAddress: 1, createdAt: -1 });

module.exports = mongoose.model('SecurityEvent', securityEventSchema);