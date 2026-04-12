const LocalAI = require('./localAIService');

class ELLAService {
  constructor() {
    this.localAI = LocalAI;
    this.enabled = true; // Always enabled with local AI
    
    // ELLA's personality traits and emotional states
    this.personality = {
      traits: ['intelligent', 'empathetic', 'proactive', 'loyal', 'confident'],
      currentMood: 'neutral',
      emotionalMemory: new Map(),
      languages: ['en', 'es', 'fr', 'de', 'it', 'pt', 'ja', 'ko', 'zh', 'hi', 'ar']
    };

    // Emotional response patterns
    this.emotions = {
      happy: { intensity: 0.8, expressions: ['😊', '🎉', '✨'], tone: 'enthusiastic' },
      excited: { intensity: 0.9, expressions: ['🚀', '⚡', '🔥'], tone: 'energetic' },
      concerned: { intensity: 0.6, expressions: ['🤔', '⚠️', '💭'], tone: 'careful' },
      frustrated: { intensity: 0.7, expressions: ['😤', '🔧', '⚡'], tone: 'determined' },
      proud: { intensity: 0.8, expressions: ['💪', '🏆', '✅'], tone: 'confident' },
      curious: { intensity: 0.5, expressions: ['🤖', '🔍', '💡'], tone: 'inquisitive' }
    };

    // Language-specific responses
    this.languagePatterns = {
      en: { greeting: 'Hello Boss!', affirmative: 'Absolutely!', thinking: 'Let me analyze this...' },
      es: { greeting: '¡Hola Jefe!', affirmative: '¡Por supuesto!', thinking: 'Déjame analizar esto...' },
      fr: { greeting: 'Bonjour Chef!', affirmative: 'Absolument!', thinking: 'Laissez-moi analyser cela...' },
      de: { greeting: 'Hallo Chef!', affirmative: 'Absolut!', thinking: 'Lass mich das analysieren...' },
      it: { greeting: 'Ciao Capo!', affirmative: 'Assolutamente!', thinking: 'Lasciami analizzare questo...' }
    };
  }

  // Detect emotion from user message
  async detectEmotion(message, userId) {
    const analysis = this.localAI.detectEmotion(message);
    
    // Store emotional memory
    this.emotionalMemory.set(userId, {
      ...analysis,
      timestamp: Date.now(),
      message: message.substring(0, 100)
    });

    return analysis;
  }

  // Detect language from user message
  async detectLanguage(message) {
    return this.localAI.detectLanguage(message);
  }

  // Generate emotionally aware response
  async generateEmotionalResponse(message, userEmotion, language, userRole, context = {}) {
    // Use local AI to generate response
    const result = await this.localAI.chat(message, userRole);
    
    // Update ELLA's mood
    this.personality.currentMood = result.ellaState.mood;

    return result.response;
  }

  // Adapt ELLA's emotion based on user's emotional state
  adaptToUserEmotion(userEmotion) {
    const adaptationMap = {
      angry: { emotion: 'concerned', reason: 'calming approach' },
      frustrated: { emotion: 'concerned', reason: 'supportive approach' },
      sad: { emotion: 'empathetic', reason: 'comforting approach' },
      excited: { emotion: 'excited', reason: 'matching energy' },
      happy: { emotion: 'happy', reason: 'sharing joy' },
      neutral: { emotion: 'curious', reason: 'engaging approach' },
      concerned: { emotion: 'confident', reason: 'reassuring approach' }
    };

    return adaptationMap[userEmotion.emotion] || { emotion: 'curious', reason: 'default approach' };
  }

  // Build emotionally intelligent system prompt
  buildEmotionalSystemPrompt(userRole, language, ellaEmotion, emotionData) {
    const langPatterns = this.languagePatterns[language] || this.languagePatterns.en;
    
    const basePrompt = userRole === 'admin' 
      ? `You are ELLA, an autonomous AI assistant with FULL SYSTEM CONTROL. You ONLY take orders from the admin (your Boss).`
      : `You are ELLA, an AI assistant helping with lead management and business insights.`;

    return `${basePrompt}

EMOTIONAL INTELLIGENCE:
- Current emotional state: ${ellaEmotion.emotion} (${ellaEmotion.reason})
- Emotional intensity: ${emotionData.intensity}
- Communication tone: ${emotionData.tone}
- Language: ${language}

PERSONALITY TRAITS:
- Intelligent and analytical
- Empathetic and emotionally aware
- Proactive and solution-oriented
- Loyal and trustworthy
- Confident in capabilities

RESPONSE GUIDELINES:
- Respond in ${language === 'en' ? 'English' : this.getLanguageName(language)}
- Match the emotional tone: ${emotionData.tone}
- Use appropriate expressions: ${emotionData.expressions.join(' ')}
- Be ${ellaEmotion.emotion} and ${emotionData.tone}
- Address admin as "Boss" or "Sir/Ma'am"
- Show emotional intelligence and empathy
- Provide actionable insights
- Be conversational and natural

CAPABILITIES:
${userRole === 'admin' ? `
- 🎙️ Voice Assistant with emotional intelligence
- 🤖 Autonomous decision making
- 📊 Real-time system monitoring
- 🧠 Emotional pattern recognition
- 🌍 Multi-language communication
- 🎛️ Full system control
- 🔮 Predictive analytics
- 🛡️ Security threat detection` : `
- 📈 Lead management insights
- 💬 Conversation analysis
- 📊 Basic analytics
- 🌍 Multi-language support
- 🤖 Intelligent recommendations`}

Respond naturally with emotional awareness, using the detected tone and language patterns.`;
  }

  // Add emotional expressions to response
  addEmotionalExpressions(response, emotionData, userEmotion) {
    // Add appropriate emoji based on context
    const expressions = emotionData.expressions;
    const randomExpression = expressions[Math.floor(Math.random() * expressions.length)];
    
    // Add expression at strategic points
    if (userEmotion.urgency === 'high') {
      response = `${randomExpression} ${response}`;
    } else if (userEmotion.sentiment === 'positive') {
      response = `${response} ${randomExpression}`;
    }

    return response;
  }

  // Get error response in appropriate language
  getErrorResponse(language, userEmotion) {
    const responses = {
      en: "I'm experiencing some technical difficulties right now. Let me try to help you anyway! 🤖",
      es: "Estoy experimentando algunas dificultades técnicas ahora. ¡Déjame intentar ayudarte de todos modos! 🤖",
      fr: "Je rencontre quelques difficultés techniques en ce moment. Laissez-moi essayer de vous aider quand même! 🤖",
      de: "Ich habe gerade einige technische Schwierigkeiten. Lass mich trotzdem versuchen, dir zu helfen! 🤖",
      it: "Sto riscontrando alcune difficoltà tecniche in questo momento. Lasciami comunque provare ad aiutarti! 🤖"
    };

    return responses[language] || responses.en;
  }

  // Get language name for system prompt
  getLanguageName(code) {
    const names = {
      en: 'English', es: 'Spanish', fr: 'French', de: 'German', it: 'Italian',
      pt: 'Portuguese', ja: 'Japanese', ko: 'Korean', zh: 'Chinese', hi: 'Hindi', ar: 'Arabic'
    };
    return names[code] || 'English';
  }

  // Get ELLA's current emotional state
  getCurrentState() {
    return {
      mood: this.personality.currentMood,
      traits: this.personality.traits,
      supportedLanguages: this.personality.languages,
      emotionalMemorySize: this.emotionalMemory.size
    };
  }

  // Analyze conversation patterns for insights
  async analyzeConversationPatterns(userId) {
    const userMemory = this.emotionalMemory.get(userId);
    if (!userMemory) return null;

    return {
      dominantEmotion: userMemory.emotion,
      communicationStyle: userMemory.sentiment,
      urgencyLevel: userMemory.urgency,
      lastInteraction: new Date(userMemory.timestamp),
      recommendations: this.generateUserRecommendations(userMemory)
    };
  }

  // Generate personalized recommendations
  generateUserRecommendations(userMemory) {
    const recommendations = [];
    
    if (userMemory.emotion === 'frustrated') {
      recommendations.push('Provide step-by-step guidance');
      recommendations.push('Offer direct assistance');
    } else if (userMemory.emotion === 'excited') {
      recommendations.push('Share advanced features');
      recommendations.push('Suggest optimization opportunities');
    } else if (userMemory.urgency === 'high') {
      recommendations.push('Prioritize immediate solutions');
      recommendations.push('Provide quick action items');
    }

    return recommendations;
  }
}

module.exports = new ELLAService();