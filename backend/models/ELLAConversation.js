const mongoose = require('mongoose');

const EmotionalDataSchema = new mongoose.Schema({
  emotion: {
    type: String,
    enum: ['happy', 'sad', 'angry', 'frustrated', 'excited', 'neutral', 'concerned', 'empathetic'],
    default: 'neutral'
  },
  confidence: {
    type: Number,
    min: 0,
    max: 1,
    default: 0.5
  },
  urgency: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'low'
  },
  sentiment: {
    type: String,
    enum: ['positive', 'negative', 'neutral'],
    default: 'neutral'
  }
});

const ELLAConversationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  sessionId: {
    type: String,
    required: true,
    index: true
  },
  language: {
    type: String,
    enum: ['en', 'es', 'fr', 'de', 'it', 'pt', 'ja', 'ko', 'zh', 'hi', 'ar'],
    default: 'en'
  },
  messages: [{
    sender: { 
      type: String, 
      enum: ['user', 'ella', 'system'], 
      required: true 
    },
    content: { 
      type: String, 
      required: true 
    },
    timestamp: { 
      type: Date, 
      default: Date.now 
    },
    emotionalData: EmotionalDataSchema,
    language: {
      type: String,
      default: 'en'
    },
    ellaState: {
      mood: String,
      responseStrategy: String,
      emotionalIntensity: Number
    }
  }],
  conversationSummary: {
    dominantEmotion: String,
    languagePreference: String,
    communicationStyle: String,
    keyTopics: [String],
    userSatisfaction: {
      type: Number,
      min: 1,
      max: 5
    }
  },
  ellaPersonality: {
    adaptedTraits: [String],
    learningPoints: [String],
    userPreferences: {
      formalityLevel: {
        type: String,
        enum: ['formal', 'casual', 'mixed'],
        default: 'mixed'
      },
      responseLength: {
        type: String,
        enum: ['brief', 'detailed', 'adaptive'],
        default: 'adaptive'
      },
      emojiUsage: {
        type: String,
        enum: ['minimal', 'moderate', 'expressive'],
        default: 'moderate'
      }
    }
  },
  analytics: {
    totalMessages: { type: Number, default: 0 },
    averageResponseTime: { type: Number, default: 0 },
    emotionalJourney: [{
      emotion: String,
      timestamp: Date,
      trigger: String
    }],
    languageSwitches: [{
      from: String,
      to: String,
      timestamp: Date
    }],
    satisfactionTrend: [{
      score: Number,
      timestamp: Date
    }]
  },
  status: {
    type: String,
    enum: ['active', 'paused', 'completed', 'archived'],
    default: 'active'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Middleware to update analytics
ELLAConversationSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Update message count
  this.analytics.totalMessages = this.messages.length;
  
  // Update emotional journey
  const lastMessage = this.messages[this.messages.length - 1];
  if (lastMessage && lastMessage.emotionalData) {
    this.analytics.emotionalJourney.push({
      emotion: lastMessage.emotionalData.emotion,
      timestamp: lastMessage.timestamp,
      trigger: lastMessage.content.substring(0, 50)
    });
  }
  
  next();
});

// Methods for conversation analysis
ELLAConversationSchema.methods.getEmotionalPattern = function() {
  const emotions = this.messages
    .filter(msg => msg.emotionalData)
    .map(msg => msg.emotionalData.emotion);
  
  const emotionCounts = emotions.reduce((acc, emotion) => {
    acc[emotion] = (acc[emotion] || 0) + 1;
    return acc;
  }, {});
  
  return Object.entries(emotionCounts)
    .sort(([,a], [,b]) => b - a)
    .map(([emotion, count]) => ({ emotion, count, percentage: (count / emotions.length) * 100 }));
};

ELLAConversationSchema.methods.getLanguageUsage = function() {
  const languages = this.messages.map(msg => msg.language || 'en');
  const langCounts = languages.reduce((acc, lang) => {
    acc[lang] = (acc[lang] || 0) + 1;
    return acc;
  }, {});
  
  return Object.entries(langCounts)
    .sort(([,a], [,b]) => b - a)
    .map(([language, count]) => ({ language, count, percentage: (count / languages.length) * 100 }));
};

ELLAConversationSchema.methods.getSatisfactionTrend = function() {
  return this.analytics.satisfactionTrend.slice(-10); // Last 10 satisfaction scores
};

ELLAConversationSchema.methods.addMessage = function(sender, content, emotionalData = null, language = 'en', ellaState = null) {
  const message = {
    sender,
    content,
    timestamp: new Date(),
    language,
    emotionalData,
    ellaState
  };
  
  this.messages.push(message);
  return this.save();
};

// Static methods for analytics
ELLAConversationSchema.statics.getUserEmotionalProfile = async function(userId) {
  const conversations = await this.find({ userId }).lean();
  
  const allEmotions = conversations
    .flatMap(conv => conv.messages)
    .filter(msg => msg.emotionalData)
    .map(msg => msg.emotionalData);
  
  if (allEmotions.length === 0) return null;
  
  const emotionCounts = allEmotions.reduce((acc, data) => {
    acc[data.emotion] = (acc[data.emotion] || 0) + 1;
    return acc;
  }, {});
  
  const avgConfidence = allEmotions.reduce((sum, data) => sum + data.confidence, 0) / allEmotions.length;
  const avgUrgency = allEmotions.filter(data => data.urgency === 'high').length / allEmotions.length;
  
  return {
    dominantEmotions: Object.entries(emotionCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3)
      .map(([emotion, count]) => ({ emotion, count })),
    averageConfidence: avgConfidence,
    urgencyRate: avgUrgency,
    totalInteractions: allEmotions.length,
    communicationStyle: this.determineCommunicationStyle(allEmotions)
  };
};

ELLAConversationSchema.statics.determineCommunicationStyle = function(emotionalData) {
  const positiveEmotions = ['happy', 'excited'].length;
  const negativeEmotions = ['angry', 'frustrated', 'sad'].length;
  const neutralEmotions = ['neutral', 'concerned'].length;
  
  if (positiveEmotions > negativeEmotions && positiveEmotions > neutralEmotions) {
    return 'optimistic';
  } else if (negativeEmotions > positiveEmotions) {
    return 'direct';
  } else {
    return 'balanced';
  }
};

module.exports = mongoose.model('ELLAConversation', ELLAConversationSchema);