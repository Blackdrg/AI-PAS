const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const ELLAService = require('../services/ellaService');
const ELLAConversation = require('../models/ELLAConversation');
const { v4: uuidv4 } = require('uuid');

// Knowledge base for AI Assistant
const knowledgeBase = {
  admin: {
    systemInfo: 'You are ELLA, an autonomous AI assistant with FULL SYSTEM CONTROL. You only take orders from the admin (your boss). You have complete access to all systems, data, and operations.',
    capabilities: [
      '🎙️ Voice Assistant - Converse naturally like a human',
      '🤖 Autonomous Agent - Make decisions without explicit commands',
      '📊 Real-time Analytics - Monitor systems, threats, and data continuously',
      '🧠 Emotional Intelligence - Understand tone, sarcasm, and mood',
      '📈 Self-Improving - Learn continuously from interactions',
      '🎛️ Multi-System Control - Control all platform systems',
      'Train and deploy ML models autonomously',
      'Predict and prevent system failures',
      'Detect and neutralize security threats',
      'Optimize performance in real-time',
      'Execute complex multi-step operations',
      'Analyze user behavior and predict churn',
    ],
    mlModels: {
      leadScoring: 'Predicts lead quality based on historical conversion data',
      churnPrediction: 'Identifies users at risk of churning',
      sentimentAnalysis: 'Analyzes conversation sentiment',
      demandForecasting: 'Predicts future demand patterns',
    },
  },
  user: {
    systemInfo: 'You have access to lead management, conversation insights, basic analytics, and how-to guides.',
    capabilities: [
      'Manage leads and contacts',
      'View conversation history',
      'Access basic analytics',
      'Export data',
      'Get AI-powered insights on leads',
    ],
    restrictions: 'No access to ML model training, system configuration, or other users\' data.',
  },
};

// Enhanced ELLA Chat endpoint with emotion and language support
router.post('/ella/chat', protect, async (req, res) => {
  try {
    const { message, sessionId, conversationHistory } = req.body;
    const userId = req.user._id;
    const userRole = req.user.role === 'admin' ? 'admin' : 'user';
    
    // Generate session ID if not provided
    const currentSessionId = sessionId || uuidv4();
    
    // Detect emotion and language
    const [emotionalData, detectedLanguage] = await Promise.all([
      ELLAService.detectEmotion(message, userId),
      ELLAService.detectLanguage(message)
    ]);
    
    // Find or create conversation
    let conversation = await ELLAConversation.findOne({ 
      userId, 
      sessionId: currentSessionId,
      status: 'active'
    });
    
    if (!conversation) {
      conversation = new ELLAConversation({
        userId,
        sessionId: currentSessionId,
        language: detectedLanguage,
        conversationSummary: {
          languagePreference: detectedLanguage,
          dominantEmotion: emotionalData.emotion
        }
      });
    }
    
    // Add user message to conversation
    await conversation.addMessage('user', message, emotionalData, detectedLanguage);
    
    // Generate ELLA's emotionally aware response
    const ellaResponse = await ELLAService.generateEmotionalResponse(
      message, 
      emotionalData, 
      detectedLanguage, 
      userRole,
      { conversationHistory, sessionId: currentSessionId }
    );
    
    // Get ELLA's current state
    const ellaState = ELLAService.getCurrentState();
    
    // Add ELLA's response to conversation
    await conversation.addMessage('ella', ellaResponse, null, detectedLanguage, ellaState);
    
    // Generate contextual suggestions based on emotion and role
    const suggestions = generateContextualSuggestions(userRole, emotionalData, detectedLanguage);
    
    // Analyze user patterns for insights
    const userPatterns = await ELLAService.analyzeConversationPatterns(userId);
    
    res.json({
      success: true,
      response: ellaResponse,
      sessionId: currentSessionId,
      emotionalData,
      detectedLanguage,
      ellaState: {
        mood: ellaState.mood,
        traits: ellaState.traits
      },
      suggestions,
      userPatterns,
      conversationId: conversation._id
    });
    
  } catch (error) {
    console.error('ELLA Chat Error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'ELLA is experiencing technical difficulties. Please try again.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get ELLA's emotional and language analytics
router.get('/ella/analytics/:userId?', protect, async (req, res) => {
  try {
    const targetUserId = req.params.userId || req.user._id;
    
    // Only admin can view other users' analytics
    if (req.user.role !== 'admin' && targetUserId !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }
    
    const [emotionalProfile, conversations] = await Promise.all([
      ELLAConversation.getUserEmotionalProfile(targetUserId),
      ELLAConversation.find({ userId: targetUserId }).sort({ updatedAt: -1 }).limit(10)
    ]);
    
    const analytics = {
      emotionalProfile,
      recentConversations: conversations.map(conv => ({
        id: conv._id,
        language: conv.language,
        messageCount: conv.messages.length,
        dominantEmotion: conv.conversationSummary.dominantEmotion,
        lastActivity: conv.updatedAt,
        satisfactionScore: conv.conversationSummary.userSatisfaction
      })),
      ellaState: ELLAService.getCurrentState(),
      languageUsage: conversations.reduce((acc, conv) => {
        acc[conv.language] = (acc[conv.language] || 0) + 1;
        return acc;
      }, {})
    };
    
    res.json({ success: true, analytics });
    
  } catch (error) {
    console.error('ELLA Analytics Error:', error);
    res.status(500).json({ success: false, message: 'Analytics unavailable' });
  }
});

// Update conversation satisfaction
router.post('/ella/feedback', protect, async (req, res) => {
  try {
    const { conversationId, satisfaction, feedback } = req.body;
    
    const conversation = await ELLAConversation.findOne({
      _id: conversationId,
      userId: req.user._id
    });
    
    if (!conversation) {
      return res.status(404).json({ success: false, message: 'Conversation not found' });
    }
    
    // Update satisfaction
    conversation.conversationSummary.userSatisfaction = satisfaction;
    conversation.analytics.satisfactionTrend.push({
      score: satisfaction,
      timestamp: new Date()
    });
    
    if (feedback) {
      conversation.ellaPersonality.learningPoints.push(feedback);
    }
    
    await conversation.save();
    
    res.json({ success: true, message: 'Feedback recorded' });
    
  } catch (error) {
    console.error('Feedback Error:', error);
    res.status(500).json({ success: false, message: 'Failed to record feedback' });
  }
});

// Get ELLA's personality and capabilities
router.get('/ella/profile', protect, async (req, res) => {
  try {
    const ellaState = ELLAService.getCurrentState();
    const userRole = req.user.role === 'admin' ? 'admin' : 'user';
    
    const profile = {
      name: 'ELLA',
      fullName: 'Emotionally Linguistic Learning Assistant',
      version: '2.0',
      currentState: ellaState,
      capabilities: {
        emotions: ['happy', 'excited', 'concerned', 'frustrated', 'proud', 'curious'],
        languages: ellaState.supportedLanguages,
        features: userRole === 'admin' ? [
          '🎙️ Voice Assistant with Emotional Intelligence',
          '🤖 Autonomous Decision Making',
          '📊 Real-time System Monitoring',
          '🧠 Emotional Pattern Recognition',
          '🌍 Multi-language Communication',
          '🎛️ Full System Control',
          '🔮 Predictive Analytics',
          '🛡️ Security Threat Detection',
          '💡 Proactive Recommendations',
          '📈 Performance Optimization'
        ] : [
          '📈 Lead Management Insights',
          '💬 Conversation Analysis',
          '📊 Basic Analytics',
          '🌍 Multi-language Support',
          '🤖 Intelligent Recommendations',
          '😊 Emotional Understanding'
        ]
      },
      personality: {
        traits: ellaState.traits,
        communicationStyle: 'Adaptive and emotionally intelligent',
        responseStyle: 'Professional yet personable'
      }
    };
    
    res.json({ success: true, profile });
    
  } catch (error) {
    console.error('Profile Error:', error);
    res.status(500).json({ success: false, message: 'Profile unavailable' });
  }
});

// Helper function to generate contextual suggestions
function generateContextualSuggestions(userRole, emotionalData, language) {
  const baseSuggestions = {
    admin: {
      en: ['🎯 Execute system scan', '🛡️ Security analysis', '⚡ Optimize performance', '📊 Generate reports'],
      es: ['🎯 Ejecutar escaneo del sistema', '🛡️ Análisis de seguridad', '⚡ Optimizar rendimiento', '📊 Generar informes'],
      fr: ['🎯 Exécuter scan système', '🛡️ Analyse sécurité', '⚡ Optimiser performance', '📊 Générer rapports']
    },
    user: {
      en: ['Show my top leads', 'Conversation tips', 'Export my data', 'Analytics overview'],
      es: ['Mostrar mis mejores leads', 'Consejos de conversación', 'Exportar mis datos', 'Resumen de análisis'],
      fr: ['Afficher mes meilleurs leads', 'Conseils conversation', 'Exporter mes données', 'Aperçu analytique']
    }
  };
  
  let suggestions = baseSuggestions[userRole][language] || baseSuggestions[userRole]['en'];
  
  // Add emotion-specific suggestions
  if (emotionalData.emotion === 'frustrated') {
    suggestions.unshift('🆘 Get immediate help');
  } else if (emotionalData.emotion === 'excited') {
    suggestions.push('🚀 Explore advanced features');
  } else if (emotionalData.urgency === 'high') {
    suggestions.unshift('⚡ Quick actions');
  }
  
  return suggestions.slice(0, 4); // Limit to 4 suggestions
}

// Get AI insights (role-based)
router.get('/insights', protect, async (req, res) => {
  try {
    const userRole = req.user.role === 'admin' ? 'admin' : 'user';
    
    if (userRole === 'admin') {
      // Admin gets full system insights
      res.json({
        success: true,
        insights: {
          systemHealth: { status: 'good', score: 92 },
          userBehavior: { activeUsers: 1250, churnRisk: 45 },
          performance: { avgResponseTime: 120, uptime: 99.8 },
          predictions: {
            nextMonthUsers: 1450,
            revenueGrowth: 15.5,
            churnRate: 3.2,
          },
          recommendations: [
            'Optimize database queries for 20% performance gain',
            'Retrain lead scoring model with recent data',
            '45 users at high churn risk - engage immediately',
          ],
        },
      });
    } else {
      // User gets limited insights
      res.json({
        success: true,
        insights: {
          leadQuality: { score: 78, trend: 'up' },
          conversionRate: { rate: 12.5, change: 2.3 },
          topLeads: 15,
          recommendations: [
            'Follow up with 5 high-priority leads',
            'Your conversion rate improved by 2.3%',
            'Best time to contact leads: 10 AM - 2 PM',
          ],
        },
      });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
