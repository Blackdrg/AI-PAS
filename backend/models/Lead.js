const mongoose = require('mongoose');

const LeadSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // 👤 Lead Info
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  alternatePhone: String,
  
  // 🏠 Real Estate Specific
  propertyType: {
    type: String,
    enum: ['1BHK', '2BHK', '3BHK', '4BHK', 'Villa', 'Plot', 'Commercial', 'Other'],
    default: '2BHK'
  },
  budget: {
    min: { type: Number, default: 0 },      // in INR (lakhs)
    max: { type: Number, default: 0 }
  },
  budgetDisplay: String,                    // e.g., "50-75 Lakhs"
  location: {
    city: { type: String, required: true, default: 'Mumbai' },
    locality: String,
    area: String
  },
  readinessTimeline: {
    type: String,
    enum: ['Immediate', '1-3 months', '3-6 months', '6-12 months', 'Exploring'],
    default: 'Exploring'
  },
  transactionType: {
    type: String,
    enum: ['buy', 'rent', 'sell', 'invest'],
    default: 'buy'
  },
  
  // 🏢 Property Details
  propertyConfiguration: {
    type: String,
    enum: ['Unfurnished', 'Semi-furnished', 'Furnished', 'Under Construction'],
    default: 'Unfurnished'
  },
  possessionDate: Date,
  floorPreference: String,
  preferredView: String,
  
  // 📊 Pipeline & Status
  status: {
    type: String,
    enum: [
      'new',              // Just arrived
      'contacted',        // AI/agent replied
      'engaged',          // Lead responded, conversation ongoing
      'qualified',        // Budget/timeline confirmed
      'site_view_scheduled',
      'site_view_completed',
      'offer_made',
      'deal_closed',
      'deal_lost',
      'dead_lead'
    ],
    default: 'new'
  },
  
  // 🎯 AI Scoring
  score: {
    type: Number,
    min: 0,
    max: 100,
    default: 50
  },
  scoreBreakdown: {
    budgetMatch: { type: Number, default: 0 },        // 0–20
    timelineMatch: { type: Number, default: 0 },      // 0–15
    engagementLevel: { type: Number, default: 0 },    // 0–25
    sourceQuality: { type: Number, default: 0 },      // 0–10
    responsiveness: { type: Number, default: 0 },     // 0–20
    propertyMatch: { type: Number, default: 0 }       // 0–10
  },
  
  // 🔗 Source & Attribution
  source: {
    type: String,
    enum: [
      'magicbricks', 
      '99acres', 
      'housing_com', 
      'website', 
      'referral', 
      'walk_in', 
      'social_media',
      'email_campaign',
      'other'
    ],
    default: 'website'
  },
  sourceDetails: String,                // e.g., "MagicBricks - Mumbai West"
  utmSource: String,                    // tracking
  
  // 💬 Engagement History
  whatsappMessageCount: { type: Number, default: 0 },
  lastWhatsAppAt: Date,
  lastAgentContactAt: Date,
  nextFollowUpDue: Date,
  followUpCount: { type: Number, default: 0 },
  
  // 💰 Deal Value
  expectedValue: { type: Number, default: 0 },     // Expected property value (INR)
  commissionPotential: { type: Number, default: 0 }, // 1–2% of property value
  actualDealValue: { type: Number, default: 0 },
  
  // 📝 Notes & Activity
  notes: String,
  tags: [String],
  activityLog: [{
    action: String,
    timestamp: { type: Date, default: Date.now },
    by: String,                         // 'AI' or agent name
    details: String
  }],
  
  // 🤖 AI & Automation
  aiConversationHistory: [{
    message: String,
    sender: { type: String, enum: ['lead', 'ai', 'agent'] },
    timestamp: { type: Date, default: Date.now }
  }],
  automationLevel: {
    type: String,
    enum: ['full', 'partial', 'manual'],
    default: 'full'
  },
  isHotLead: { type: Boolean, default: false },     // score > 80
  
  // ⏰ Timestamps
  firstContactAt: Date,
  lastContactedAt: Date,
  convertedAt: Date,
  lostReason: String,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes for fast queries
LeadSchema.index({ userId: 1, createdAt: -1 });
LeadSchema.index({ userId: 1, status: 1 });
LeadSchema.index({ score: -1 });
LeadSchema.index({ 'location.city': 1 });
LeadSchema.index({ 'propertyType': 1 });
LeadSchema.index({ source: 1 });
LeadSchema.index({ isHotLead: 1, status: 1 });

// Auto-update updatedAt
LeadSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Auto-calculate commission potential (1.5% of expected value)
  if (this.expectedValue && !this.commissionPotential) {
    this.commissionPotential = this.expectedValue * 0.015;
  }
  
  // Auto-mark hot lead if score > 80
  if (this.score > 80) {
    this.isHotLead = true;
  }
  
  next();
});

module.exports = mongoose.model('Lead', LeadSchema);

LeadSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Lead', LeadSchema);