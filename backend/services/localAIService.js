// Local AI Service - No external API required
class LocalAIService {
  constructor() {
    this.emotionKeywords = {
      happy: ['happy', 'great', 'awesome', 'excellent', 'wonderful', 'good', 'love', 'thanks', 'perfect'],
      sad: ['sad', 'unhappy', 'disappointed', 'down', 'depressed', 'upset'],
      angry: ['angry', 'mad', 'furious', 'hate', 'terrible', 'worst', 'annoyed'],
      frustrated: ['frustrated', 'stuck', 'confused', 'difficult', 'problem', 'issue', 'not working'],
      excited: ['excited', 'amazing', 'wow', 'incredible', 'fantastic', 'can\'t wait'],
      concerned: ['worried', 'concerned', 'anxious', 'nervous', 'unsure', 'help'],
      neutral: []
    };

    this.languagePatterns = {
      en: ['the', 'is', 'are', 'and', 'you', 'hello', 'hi', 'thanks'],
      es: ['el', 'la', 'es', 'hola', 'gracias', 'por favor', 'sí', 'no'],
      fr: ['le', 'la', 'est', 'bonjour', 'merci', 's\'il vous plaît', 'oui', 'non'],
      de: ['der', 'die', 'das', 'ist', 'hallo', 'danke', 'bitte', 'ja', 'nein'],
      it: ['il', 'la', 'è', 'ciao', 'grazie', 'per favore', 'sì', 'no'],
      pt: ['o', 'a', 'é', 'olá', 'obrigado', 'por favor', 'sim', 'não'],
      hi: ['है', 'हैं', 'नमस्ते', 'धन्यवाद', 'कृपया'],
      ar: ['هو', 'هي', 'مرحبا', 'شكرا', 'من فضلك'],
      zh: ['是', '的', '你好', '谢谢', '请'],
      ja: ['です', 'は', 'こんにちは', 'ありがとう', 'お願いします'],
      ko: ['입니다', '는', '안녕하세요', '감사합니다', '부탁합니다']
    };

    this.responses = {
      admin: {
        en: {
          greeting: "Hello Boss! I'm ELLA, ready to assist you with full system control. 🤖",
          happy: "Great to see you in good spirits, Boss! How can I help optimize your systems today? ✨",
          frustrated: "I understand your frustration, Boss. Let me help you resolve this immediately. 💪",
          concerned: "I'm here to help, Boss. Let's analyze the situation and find a solution. 🔍",
          default: "I'm listening, Boss. What would you like me to do? 🎯"
        },
        es: {
          greeting: "¡Hola Jefe! Soy ELLA, lista para asistirte con control total del sistema. 🤖",
          happy: "¡Me alegra verte de buen humor, Jefe! ¿Cómo puedo ayudar a optimizar tus sistemas hoy? ✨",
          frustrated: "Entiendo tu frustración, Jefe. Déjame ayudarte a resolver esto inmediatamente. 💪",
          default: "Estoy escuchando, Jefe. ¿Qué te gustaría que haga? 🎯"
        },
        fr: {
          greeting: "Bonjour Chef! Je suis ELLA, prête à vous assister avec un contrôle total du système. 🤖",
          happy: "Ravi de vous voir de bonne humeur, Chef! Comment puis-je optimiser vos systèmes aujourd'hui? ✨",
          frustrated: "Je comprends votre frustration, Chef. Laissez-moi vous aider à résoudre cela immédiatement. 💪",
          default: "J'écoute, Chef. Que voulez-vous que je fasse? 🎯"
        }
      },
      user: {
        en: {
          greeting: "Hello! I'm ELLA, your AI assistant. How can I help you today? 😊",
          happy: "Wonderful! I'm here to help you succeed. What would you like to know? ✨",
          frustrated: "I understand this can be challenging. Let me guide you through it step by step. 🤝",
          concerned: "Don't worry, I'm here to help. What specific issue are you facing? 💡",
          default: "I'm here to assist you. What can I do for you? 🌟"
        },
        es: {
          greeting: "¡Hola! Soy ELLA, tu asistente de IA. ¿Cómo puedo ayudarte hoy? 😊",
          happy: "¡Maravilloso! Estoy aquí para ayudarte a tener éxito. ¿Qué te gustaría saber? ✨",
          frustrated: "Entiendo que esto puede ser desafiante. Déjame guiarte paso a paso. 🤝",
          default: "Estoy aquí para asistirte. ¿Qué puedo hacer por ti? 🌟"
        },
        fr: {
          greeting: "Bonjour! Je suis ELLA, votre assistante IA. Comment puis-je vous aider aujourd'hui? 😊",
          happy: "Merveilleux! Je suis là pour vous aider à réussir. Que voulez-vous savoir? ✨",
          frustrated: "Je comprends que cela peut être difficile. Laissez-moi vous guider étape par étape. 🤝",
          default: "Je suis là pour vous aider. Que puis-je faire pour vous? 🌟"
        }
      }
    };

    this.contextResponses = {
      leads: "I can help you analyze your leads, score them, and provide insights on conversion opportunities.",
      analytics: "Let me show you the key metrics and trends in your business data.",
      help: "I'm here to guide you through any feature. What specific area do you need help with?",
      system: "I can monitor system health, optimize performance, and detect any anomalies.",
      security: "Security is my priority. I continuously monitor for threats and vulnerabilities."
    };
  }

  // Detect emotion from message
  detectEmotion(message) {
    const lowerMessage = message.toLowerCase();
    let detectedEmotion = 'neutral';
    let maxMatches = 0;

    for (const [emotion, keywords] of Object.entries(this.emotionKeywords)) {
      const matches = keywords.filter(keyword => lowerMessage.includes(keyword)).length;
      if (matches > maxMatches) {
        maxMatches = matches;
        detectedEmotion = emotion;
      }
    }

    // Detect urgency
    const urgentWords = ['urgent', 'immediately', 'asap', 'critical', 'emergency', 'now'];
    const urgency = urgentWords.some(word => lowerMessage.includes(word)) ? 'high' : 
                    maxMatches > 2 ? 'medium' : 'low';

    // Determine sentiment
    const positiveEmotions = ['happy', 'excited'];
    const negativeEmotions = ['sad', 'angry', 'frustrated'];
    const sentiment = positiveEmotions.includes(detectedEmotion) ? 'positive' :
                     negativeEmotions.includes(detectedEmotion) ? 'negative' : 'neutral';

    return {
      emotion: detectedEmotion,
      confidence: maxMatches > 0 ? Math.min(0.3 + (maxMatches * 0.2), 0.95) : 0.5,
      urgency,
      sentiment
    };
  }

  // Detect language from message
  detectLanguage(message) {
    const lowerMessage = message.toLowerCase();
    let detectedLang = 'en';
    let maxMatches = 0;

    for (const [lang, patterns] of Object.entries(this.languagePatterns)) {
      const matches = patterns.filter(pattern => lowerMessage.includes(pattern)).length;
      if (matches > maxMatches) {
        maxMatches = matches;
        detectedLang = lang;
      }
    }

    return detectedLang;
  }

  // Generate response based on context
  generateResponse(message, emotionalData, language, userRole) {
    const roleResponses = this.responses[userRole] || this.responses.user;
    const langResponses = roleResponses[language] || roleResponses.en;
    
    // Check for greeting
    const greetings = ['hello', 'hi', 'hey', 'hola', 'bonjour', 'ciao'];
    if (greetings.some(g => message.toLowerCase().includes(g))) {
      return langResponses.greeting;
    }

    // Check for context keywords
    const lowerMessage = message.toLowerCase();
    for (const [context, response] of Object.entries(this.contextResponses)) {
      if (lowerMessage.includes(context)) {
        return response;
      }
    }

    // Respond based on emotion
    const emotionResponse = langResponses[emotionalData.emotion] || langResponses.default;
    
    // Add contextual advice
    let additionalContext = '';
    if (lowerMessage.includes('lead')) {
      additionalContext = ' I can help you score leads, analyze conversion rates, and identify top opportunities.';
    } else if (lowerMessage.includes('report') || lowerMessage.includes('analytics')) {
      additionalContext = ' I can generate detailed reports and provide actionable insights from your data.';
    } else if (lowerMessage.includes('optimize') || lowerMessage.includes('performance')) {
      additionalContext = ' I can analyze system performance and suggest optimization strategies.';
    }

    return emotionResponse + additionalContext;
  }

  // Main chat function
  async chat(message, userRole = 'user') {
    const emotionalData = this.detectEmotion(message);
    const language = this.detectLanguage(message);
    const response = this.generateResponse(message, emotionalData, language, userRole);

    return {
      response,
      emotionalData,
      language,
      ellaState: {
        mood: this.adaptMoodToEmotion(emotionalData.emotion),
        traits: ['intelligent', 'empathetic', 'proactive', 'helpful']
      }
    };
  }

  // Adapt ELLA's mood based on user emotion
  adaptMoodToEmotion(userEmotion) {
    const moodMap = {
      angry: 'concerned',
      frustrated: 'concerned',
      sad: 'empathetic',
      excited: 'excited',
      happy: 'happy',
      neutral: 'curious',
      concerned: 'confident'
    };
    return moodMap[userEmotion] || 'curious';
  }

  // Get suggestions based on role and emotion
  getSuggestions(userRole, emotionalData, language) {
    const suggestions = {
      admin: {
        en: ['🎯 System scan', '🛡️ Security check', '⚡ Optimize performance', '📊 Generate report'],
        es: ['🎯 Escaneo del sistema', '🛡️ Verificación de seguridad', '⚡ Optimizar rendimiento'],
        fr: ['🎯 Scan système', '🛡️ Vérification sécurité', '⚡ Optimiser performance']
      },
      user: {
        en: ['Show top leads', 'View analytics', 'Export data', 'Get help'],
        es: ['Mostrar mejores leads', 'Ver análisis', 'Exportar datos', 'Obtener ayuda'],
        fr: ['Afficher meilleurs leads', 'Voir analyses', 'Exporter données', 'Obtenir aide']
      }
    };

    let baseSuggestions = suggestions[userRole][language] || suggestions[userRole].en;

    // Add emotion-specific suggestions
    if (emotionalData.urgency === 'high') {
      baseSuggestions = ['⚡ Quick help', ...baseSuggestions];
    }

    return baseSuggestions.slice(0, 4);
  }
}

module.exports = new LocalAIService();
