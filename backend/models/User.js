const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a name'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Please add an email'],
    unique: true,
    lowercase: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please add a valid email',
    ],
  },
  phone: {
    type: String,
    required: true,
    match: [
      /^\+?[1-9]\d{1,14}$/,
      'Please add a valid phone number',
    ],
  },
  password: {
    type: String,
    required: [true, 'Please add a password'],
    minlength: 6,
    select: false,
  },
  // 🏢 Real Estate Business Profile
  businessProfile: {
    agencyName: { type: String, trim: true },
    businessType: {
      type: String,
      enum: ['individual_agent', 'brokerage', 'agency', 'property_consultant', 'builder'],
      default: 'individual_agent'
    },
    city: { 
      type: String, 
      required: true,
      enum: ['Mumbai', 'Bangalore', 'Delhi', 'Pune', 'Hyderabad', 'Chennai', 'Other']
    },
    locality: String,
    teamSize: {
      type: Number,
      default: 1,
      min: 1,
      max: 500
    },
    yearsInBusiness: { type: Number, min: 0, max: 50 },
    whatsappBusinessNumber: String,
    magicbricksId: String,
    acres99Id: String,
    propertyTypesSpecialized: [{
      type: String,
      enum: ['1BHK', '2BHK', '3BHK', '4BHK', 'Villa', 'Plot', 'Commercial']
    }],
    averageDealValue: { type: Number, default: 5000000 },
    commissionPercentage: { type: Number, default: 1.5 }
  },
  role: {
    type: String,
    enum: ['admin', 'business_owner', 'agent', 'staff'],
    default: 'agent'
  },
  business: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Business',
  },
  emergencyContact: {
    name: { type: String },
    phone: {
      type: String,
      match: [/^\+?[1-9]\d{1,14}$/, 'Please add a valid emergency contact phone number']
    }
  },
  isVerified: { type: Boolean, default: false },
  otp: {
    code: { type: String, select: false },
    expiresAt: { type: Date, select: false },
    type: { type: String, enum: ['email', 'sms'], select: false }
  },
  loginAttempts: { type: Number, default: 0 },
  lockUntil: { type: Date },
  isActive: { type: Boolean, default: true },
  // 📊 Real Estate Metrics
  stats: {
    totalLeads: { type: Number, default: 0 },
    totalDealsClosed: { type: Number, default: 0 },
    totalRevenueGenerated: { type: Number, default: 0 },
    avgDealValue: { type: Number, default: 0 },
    avgResponseTime: { type: Number, default: 0 },
    conversionRate: { type: Number, default: 0 }
  },
  // 🎯 Subscription & Billing
  subscription: {
    plan: {
      type: String,
      enum: ['starter', 'pro', 'enterprise'],
      default: 'starter'
    },
    monthlyRate: { type: Number, default: 4999 },
    leadQuota: { type: Number, default: 200 },
    leadsUsed: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    stripeCustomerId: String,
    nextBillingDate: Date
  },
  // 🔔 Notification Preferences
  notificationPrefs: {
    email: { type: Boolean, default: true },
    whatsapp: { type: Boolean, default: true },
    push: { type: Boolean, default: true },
    hotLeadAlert: { type: Boolean, default: true },
    dailyDigest: { type: Boolean, default: true }
  },
  createdAt: { type: Date, default: Date.now },
});

// Encrypt password
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Sign JWT
userSchema.methods.getSignedJwtToken = function() {
  return jwt.sign({ id: this._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });
};

// Match password
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Generate OTP
userSchema.methods.generateOTP = function(type = 'email') {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  this.otp = {
    code: otp,
    expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    type,
  };
  return otp;
};

// Verify OTP
userSchema.methods.verifyOTP = function(otp) {
  if (!this.otp?.code || !this.otp?.expiresAt) return false;
  if (new Date() > this.otp.expiresAt) return false;
  return this.otp.code === otp;
};

// Clear OTP
userSchema.methods.clearOTP = function() {
  this.otp = undefined;
};

// Increment login attempts
userSchema.methods.incLoginAttempts = function() {
  if (this.lockUntil && this.lockUntil < Date.now()) {
    return this.updateOne({
      $unset: { lockUntil: 1 },
      $set: { loginAttempts: 1 },
    });
  }
  const updates = { $inc: { loginAttempts: 1 } };
  if (this.loginAttempts + 1 >= 5 && !this.lockUntil) {
    updates.$set = { lockUntil: Date.now() + 2 * 60 * 60 * 1000 };
  }
  return this.updateOne(updates);
};

// Check if locked
userSchema.methods.isLocked = function() {
  return !!(this.lockUntil && this.lockUntil > Date.now());
};

// Reset login attempts
userSchema.methods.resetLoginAttempts = async function() {
  this.loginAttempts = 0;
  this.lockUntil = undefined;
  return await this.save();
};

module.exports = mongoose.model('User', userSchema);
