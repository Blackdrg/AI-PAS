const mongoose = require('mongoose');

const systemSettingsSchema = new mongoose.Schema({
  category: {
    type: String,
    required: true,
    enum: ['GENERAL', 'SECURITY', 'NOTIFICATIONS', 'FEATURES', 'INTEGRATIONS', 'BILLING']
  },
  key: {
    type: String,
    required: true
  },
  value: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  type: {
    type: String,
    enum: ['STRING', 'NUMBER', 'BOOLEAN', 'OBJECT', 'ARRAY'],
    required: true
  },
  description: String,
  isPublic: {
    type: Boolean,
    default: false
  },
  validation: {
    required: Boolean,
    min: Number,
    max: Number,
    pattern: String,
    options: [String]
  },
  lastModifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

systemSettingsSchema.index({ category: 1, key: 1 }, { unique: true });

// Default settings
const defaultSettings = [
  { category: 'GENERAL', key: 'siteName', value: 'AI Automation Platform', type: 'STRING', description: 'Site name displayed in UI' },
  { category: 'GENERAL', key: 'maintenanceMode', value: false, type: 'BOOLEAN', description: 'Enable maintenance mode' },
  { category: 'GENERAL', key: 'allowRegistration', value: true, type: 'BOOLEAN', description: 'Allow new user registration' },
  { category: 'SECURITY', key: 'maxLoginAttempts', value: 5, type: 'NUMBER', description: 'Maximum login attempts before lockout' },
  { category: 'SECURITY', key: 'sessionTimeout', value: 3600, type: 'NUMBER', description: 'Session timeout in seconds' },
  { category: 'SECURITY', key: 'requireMFA', value: false, type: 'BOOLEAN', description: 'Require multi-factor authentication' },
  { category: 'SECURITY', key: 'passwordPolicy', value: { minLength: 8, requireSpecial: true, requireNumbers: true }, type: 'OBJECT', description: 'Password policy settings' },
  { category: 'NOTIFICATIONS', key: 'emailNotifications', value: true, type: 'BOOLEAN', description: 'Enable email notifications' },
  { category: 'NOTIFICATIONS', key: 'smsNotifications', value: false, type: 'BOOLEAN', description: 'Enable SMS notifications' },
  { category: 'FEATURES', key: 'aiInsights', value: true, type: 'BOOLEAN', description: 'Enable AI insights feature' },
  { category: 'FEATURES', key: 'voiceCommands', value: true, type: 'BOOLEAN', description: 'Enable voice commands' },
  { category: 'BILLING', key: 'currency', value: 'USD', type: 'STRING', description: 'Default currency' },
  { category: 'BILLING', key: 'taxRate', value: 0.08, type: 'NUMBER', description: 'Default tax rate' }
];

systemSettingsSchema.statics.initializeDefaults = async function() {
  for (const setting of defaultSettings) {
    await this.findOneAndUpdate(
      { category: setting.category, key: setting.key },
      setting,
      { upsert: true, new: true }
    );
  }
};

module.exports = mongoose.model('SystemSettings', systemSettingsSchema);