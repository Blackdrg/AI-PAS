"use client";
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ButtonRipple } from './Animations';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  suggestions?: string[];
}

interface AIAssistantProps {
  userRole: 'admin' | 'user';
}

export default function AIAssistant({ userRole }: AIAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [context, setContext] = useState<string>('');
  const [isListeningForWakeWord, setIsListeningForWakeWord] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const wakeWordRecognitionRef = useRef<any>(null);

  const adminFeatures = [
    '🎙️ Voice Assistant - Natural Conversation',
    '🤖 Autonomous Agent - Self Decision Making',
    '📊 Real-time Analytics & Monitoring',
    '🧠 Emotional Intelligence - Tone Detection',
    '📈 Self-Improving - Continuous Learning',
    '🎛️ Multi-System Control - Full Access',
    '🔐 Security & Threat Detection',
    '⚡ Performance Optimization',
  ];

  const userFeatures = [
    '💡 Lead Management Tips',
    '📞 Conversation Insights',
    '📊 Basic Analytics',
    '❓ How-to Guides',
    '🎯 Best Practices',
  ];

  const quickActions = userRole === 'admin' ? [
    '🎯 Execute full system scan',
    '🛡️ Analyze security threats',
    '⚡ Optimize all systems',
    '📊 Real-time performance report',
    '🤖 Deploy ML models',
    '🔮 Predict system anomalies',
  ] : [
    'How to add a lead?',
    'Show my top leads',
    'Conversation best practices',
    'Explain lead scoring',
    'How to export data?',
  ];

  useEffect(() => {
    if (userRole === 'admin' && typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        wakeWordRecognitionRef.current = new SpeechRecognition();
        wakeWordRecognitionRef.current.continuous = true;
        wakeWordRecognitionRef.current.interimResults = false;
        wakeWordRecognitionRef.current.lang = 'en-US';

        wakeWordRecognitionRef.current.onresult = (event: any) => {
          const transcript = event.results[event.results.length - 1][0].transcript.toLowerCase();
          if (transcript.includes('ella') || transcript.includes('hey ella') || transcript.includes('ok ella')) {
            setIsOpen(true);
            speak('Yes Boss? I\'m listening. What do you need?');
          }
        };

        wakeWordRecognitionRef.current.start();
        setIsListeningForWakeWord(true);
      }
    }

    return () => {
      if (wakeWordRecognitionRef.current) {
        wakeWordRecognitionRef.current.stop();
      }
    };
  }, [userRole]);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const welcomeMessage: Message = {
        id: Date.now().toString(),
        role: 'assistant',
        content: userRole === 'admin' 
          ? '👋 Hello Boss! I\'m ELLA, your autonomous AI assistant with full system control. I\'m monitoring everything in real-time and ready to execute your commands. I can make decisions, analyze threats, optimize performance, and control all systems. What would you like me to do? 🎯'
          : '👋 Hello! I\'m your AI assistant. I can help you with lead management, conversation insights, and basic analytics. How can I assist you today?',
        timestamp: new Date(),
        suggestions: quickActions.slice(0, 3),
      };
      setMessages([welcomeMessage]);
      if (userRole === 'admin') {
        speak('Hello Boss! I\'m ELLA, your autonomous AI assistant. All systems are operational and under my control. What would you like me to do?');
      }
    }
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const speak = (text: string) => {
    if (typeof window !== 'undefined' && window.speechSynthesis && userRole === 'admin') {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.15;
      utterance.pitch = 1.2;
      utterance.volume = 0.9;
      
      // VOICE CUSTOMIZATION LOCATION:
      // To use your own voice, replace this section with API call to:
      // - ElevenLabs: https://elevenlabs.io (Recommended)
      // - Play.ht: https://play.ht
      // - Resemble.ai: https://resemble.ai
      // See ELLA_VOICE_CUSTOMIZATION.md for detailed instructions
      
      const voices = window.speechSynthesis.getVoices();
      const femaleVoice = voices.find(v => 
        v.name.includes('Female') || 
        v.name.includes('Samantha') || 
        v.name.includes('Victoria') ||
        v.name.includes('Zira') ||
        (v.lang.includes('en-US') && v.name.includes('Google'))
      );
      if (femaleVoice) utterance.voice = femaleVoice;
      
      window.speechSynthesis.speak(utterance);
    }
  };

  const sendMessage = async (text: string = input) => {
    if (!text.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const token = localStorage.getItem(userRole === 'admin' ? 'admin_token' : 'token');
      const res = await fetch('http://localhost:5000/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          message: text,
          context: context,
          role: userRole,
          conversationHistory: messages.slice(-5),
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: data.response,
          timestamp: new Date(),
          suggestions: data.suggestions,
        };
        setMessages(prev => [...prev, assistantMessage]);
        if (data.context) setContext(data.context);
        if (userRole === 'admin') speak(data.response);
      }
    } catch (err) {
      console.error(err);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: userRole === 'admin' 
          ? '😅 Oops! Something went wrong on my end. Mind trying that again? I promise I\'m usually more reliable than this!'
          : 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
      if (userRole === 'admin') speak('Oops! Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <>
      {/* AI Assistant Button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 w-16 h-16 rounded-full shadow-2xl flex items-center justify-center z-40"
        style={{
          background: userRole === 'admin' 
            ? 'linear-gradient(135deg, #a855f7 0%, #ec4899 100%)'
            : 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)',
        }}
        whileHover={{ scale: 1.1, rotate: 5 }}
        whileTap={{ scale: 0.9 }}
        animate={{ 
          y: isOpen ? 500 : 0,
          boxShadow: userRole === 'admin' ? [
            '0 8px 24px rgba(168, 85, 247, 0.4)',
            '0 8px 32px rgba(168, 85, 247, 0.6)',
            '0 8px 24px rgba(168, 85, 247, 0.4)',
          ] : '0 8px 24px rgba(59, 130, 246, 0.4)',
        }}
        transition={{ duration: userRole === 'admin' ? 2 : 0.3, repeat: userRole === 'admin' ? Infinity : 0 }}
      >
        <span className="text-3xl">{userRole === 'admin' ? '👩💼' : '🤖'}</span>
        {userRole === 'admin' && (
          <>
            <span className="absolute -top-1 -right-1 w-6 h-6 bg-[#F59E0B] rounded-full flex items-center justify-center text-xs font-bold">
              PRO
            </span>
            {isListeningForWakeWord && (
              <motion.span 
                className="absolute -bottom-1 -left-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center text-xs"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                title="Listening for 'ELLA'"
              >
                🎤
              </motion.span>
            )}
          </>
        )}
      </motion.button>

      {/* AI Assistant Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="fixed bottom-6 right-6 w-96 h-[600px] bg-[#1E293B] rounded-2xl shadow-2xl border border-[#334155] z-40 flex flex-col overflow-hidden backdrop-blur-md"
            initial={{ opacity: 0, scale: 0.8, y: 100 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 100 }}
            transition={{ type: 'spring', damping: 25 }}
          >
            {/* Header */}
            <div className="p-4 flex items-center justify-between" style={{
              background: userRole === 'admin'
                ? 'linear-gradient(135deg, #a855f7 0%, #ec4899 100%)'
                : 'linear-gradient(to right, #3B82F6, #2563EB)',
            }}>
              <div className="flex items-center gap-2">
                <motion.span 
                  className="text-2xl"
                  animate={userRole === 'admin' ? { rotate: [0, 10, -10, 0] } : {}}
                  transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                >
                  {userRole === 'admin' ? '👩💼' : '🤖'}
                </motion.span>
                <div>
                  <h3 className="font-semibold text-white">
                    {userRole === 'admin' ? 'ELLA - AI Assistant' : 'AI Assistant'}
                  </h3>
                  <p className="text-xs text-blue-100">
                    {userRole === 'admin' ? '🎯 Autonomous Control • All Systems Online • Awaiting Orders' : 'User Mode - Essential Features'}
                  </p>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-white hover:bg-white/20 rounded-lg p-1">
                ✕
              </button>
            </div>

            {/* Features Badge */}
            <div className="px-4 py-2 bg-[#0F172A] border-b border-[#334155]">
              <p className="text-xs text-[#94A3B8] mb-1">{userRole === 'admin' ? 'Autonomous Capabilities:' : 'Available Features:'}</p>
              <div className="flex flex-wrap gap-1">
                {(userRole === 'admin' ? adminFeatures : userFeatures).slice(0, 4).map((feature, i) => (
                  <span key={i} className="text-xs px-2 py-1 bg-[#1E293B] rounded-full text-[#94A3B8]">
                    {feature}
                  </span>
                ))}
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((message, index) => (
                <motion.div
                  key={message.id}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <div className={`max-w-[80%] ${message.role === 'user' ? 'bg-[#3B82F6]' : 'bg-[#334155]'} rounded-2xl p-3`}>
                    <p className="text-sm text-white whitespace-pre-wrap">{message.content}</p>
                    {message.suggestions && (
                      <div className="mt-2 space-y-1">
                        {message.suggestions.map((suggestion, i) => (
                          <button
                            key={i}
                            onClick={() => sendMessage(suggestion)}
                            className="block w-full text-left text-xs px-2 py-1 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
                          >
                            💡 {suggestion}
                          </button>
                        ))}
                      </div>
                    )}
                    <p className="text-xs text-white/50 mt-1">
                      {message.timestamp.toLocaleTimeString()}
                    </p>
                  </div>
                </motion.div>
              ))}
              {loading && (
                <motion.div
                  className="flex justify-start"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <div className="bg-[#334155] rounded-2xl p-3">
                    {userRole === 'admin' ? (
                      <motion.div
                        className="text-sm text-white"
                        animate={{ opacity: [0.5, 1, 0.5] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                      >
                        ELLA is thinking<motion.span animate={{ opacity: [0, 1, 0] }} transition={{ duration: 0.5, repeat: Infinity, delay: 0 }}>.</motion.span><motion.span animate={{ opacity: [0, 1, 0] }} transition={{ duration: 0.5, repeat: Infinity, delay: 0.2 }}>.</motion.span><motion.span animate={{ opacity: [0, 1, 0] }} transition={{ duration: 0.5, repeat: Infinity, delay: 0.4 }}>.</motion.span>
                      </motion.div>
                    ) : (
                      <div className="flex gap-1">
                        <span className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                        <span className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                        <span className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Actions */}
            <div className="px-4 py-2 border-t border-[#334155] bg-[#0F172A]">
              <div className="flex gap-2 overflow-x-auto pb-2">
                {quickActions.slice(0, 3).map((action, i) => (
                  <button
                    key={i}
                    onClick={() => sendMessage(action)}
                    className="text-xs px-3 py-1 bg-[#1E293B] hover:bg-[#334155] rounded-full whitespace-nowrap text-[#94A3B8] transition-colors"
                  >
                    {action}
                  </button>
                ))}
              </div>
            </div>

            {/* Input */}
            <div className="p-4 border-t border-[#334155] bg-[#0F172A]">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Ask me anything..."
                  className="flex-1 px-4 py-2 bg-[#1E293B] border border-[#334155] rounded-xl text-[#F1F5F9] text-sm focus:outline-none focus:border-[#3B82F6]"
                  disabled={loading}
                />
                <ButtonRipple
                  onClick={() => sendMessage()}
                  className="px-4 py-2 bg-[#3B82F6] text-white rounded-xl disabled:opacity-50"
                  disabled={loading || !input.trim()}
                >
                  ➤
                </ButtonRipple>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
