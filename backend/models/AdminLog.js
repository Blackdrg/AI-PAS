const mongoose = require('mongoose');

const adminLogSchema = new mongoose.Schema({
  adminId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  action: {
    type: String,
    required: true,
    enum: [
      'LOGIN', 'LOGOUT', 'USER_CREATE', 'USER_UPDATE', 'USER_DELETE', 'USER_SUSPEND',
      'SYSTEM_SETTINGS', 'BACKUP_CREATE', 'BACKUP_RESTORE', 'CACHE_CLEAR',
      'SERVICE_RESTART', 'MAINTENANCE_MODE', 'SECURITY_ALERT', 'DATA_EXPORT',
      'ROLE_CHANGE', 'PERMISSION_UPDATE', 'BULK_ACTION', 'REPORT_GENERATE'
    ]
  },
  targetId: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'targetModel'
  },
  targetModel: {
    type: String,
    enum: ['User', 'System', 'Report', 'Backup']
  },
  details: {
    type: mongoose.Schema.Types.Mixed
  },
  ipAddress: String,
  userAgent: String,
  location: {
    country: String,
    city: String,
    coordinates: [Number]
  },
  severity: {
    type: String,
    enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
    default: 'LOW'
  },
  status: {
    type: String,
    enum: ['SUCCESS', 'FAILED', 'PENDING'],
    default: 'SUCCESS'
  }
}, {
  timestamps: true
});

adminLogSchema.index({ adminId: 1, createdAt: -1 });
adminLogSchema.index({ action: 1, createdAt: -1 });
adminLogSchema.index({ severity: 1, createdAt: -1 });

module.exports = mongoose.model('AdminLog', adminLogSchema);