import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaMicrophone, FaMicrophoneSlash, FaVolumeUp } from 'react-icons/fa';
import { colors } from '../styles/colors';

interface VoiceCommandsProps {
  onCommand: (command: string, params?: any) => void;
  isAdmin?: boolean;
}

const VoiceCommands: React.FC<VoiceCommandsProps> = ({ onCommand, isAdmin = true }) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [feedback, setFeedback] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;
        recognitionRef.current.lang = 'en-US';

        recognitionRef.current.onresult = (event: any) => {
          const current = event.resultIndex;
          const transcriptText = event.results[current][0].transcript;
          setTranscript(transcriptText);

          if (event.results[current].isFinal) {
            processCommand(transcriptText.toLowerCase());
          }
        };

        recognitionRef.current.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error);
          setIsListening(false);
        };
      }

      synthRef.current = window.speechSynthesis;
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const speak = (text: string) => {
    if (synthRef.current) {
      synthRef.current.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.1;
      utterance.pitch = 1;
      utterance.volume = 1;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      synthRef.current.speak(utterance);
    }
  };

  const processCommand = (command: string) => {
    setTranscript('');
    let response = '';

    // Navigation commands
    if (command.includes('go to') || command.includes('open') || command.includes('show')) {
      if (command.includes('dashboard') || command.includes('overview')) {
        onCommand('navigate', { page: 'dashboard' });
        response = 'Opening dashboard';
      } else if (command.includes('user') && !command.includes('create')) {
        onCommand('navigate', { page: 'users' });
        response = 'Opening user management';
      } else if (command.includes('analytic')) {
        onCommand('navigate', { page: 'analytics' });
        response = 'Opening analytics';
      } else if (command.includes('setting')) {
        onCommand('navigate', { page: 'settings' });
        response = 'Opening settings';
      } else if (command.includes('notification')) {
        onCommand('openNotifications');
        response = 'Opening notifications';
      } else if (command.includes('profile')) {
        onCommand('openProfile');
        response = 'Opening profile';
      } else if (command.includes('ai') || command.includes('assistant')) {
        onCommand('openAI');
        response = 'Opening AI assistant';
      } else if (command.includes('model') || command.includes('machine learning')) {
        onCommand('navigate', { page: 'ml-models' });
        response = 'Opening ML models';
      }
    }
    // System actions
    else if (command.includes('backup')) {
      onCommand('backup');
      response = 'Starting system backup';
    } else if (command.includes('restart') && command.includes('system')) {
      onCommand('restart');
      response = 'Restarting system';
    } else if (command.includes('generate report')) {
      onCommand('generateReport');
      response = 'Generating system report';
    } else if (command.includes('clear cache')) {
      onCommand('clearCache');
      response = 'Clearing cache';
    }
    // User management
    else if (command.includes('create user')) {
      onCommand('createUser');
      response = 'Opening create user form';
    } else if (command.includes('export') && command.includes('user')) {
      onCommand('exportUsers');
      response = 'Exporting users';
    }
    // Data export
    else if (command.includes('export') && command.includes('csv')) {
      onCommand('export', { format: 'csv' });
      response = 'Exporting data as CSV';
    } else if (command.includes('export') && command.includes('pdf')) {
      onCommand('export', { format: 'pdf' });
      response = 'Exporting data as PDF';
    }
    // Stats queries
    else if (command.includes('how many user')) {
      onCommand('queryStats', { type: 'users' });
      response = 'Fetching user count';
    } else if (command.includes('revenue') || command.includes('sales')) {
      onCommand('queryStats', { type: 'revenue' });
      response = 'Fetching revenue data';
    } else if (command.includes('active') && command.includes('lead')) {
      onCommand('queryStats', { type: 'leads' });
      response = 'Fetching active leads';
    }
    // Refresh
    else if (command.includes('refresh') || command.includes('reload')) {
      onCommand('refresh');
      response = 'Refreshing data';
    }
    // Help
    else if (command.includes('help') || command.includes('what can you do')) {
      response = 'I can navigate pages, manage users, generate reports, backup system, export data, and query statistics. Try saying: open dashboard, create user, backup system, or export CSV';
    } else {
      response = 'Command not recognized. Say help for available commands';
    }

    setFeedback(response);
    speak(response);
    setTimeout(() => setFeedback(''), 3000);
  };

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      setTranscript('');
    } else {
      recognitionRef.current?.start();
      setIsListening(true);
      speak('Listening for commands');
    }
  };

  if (!recognitionRef.current) {
    return null;
  }

  return (
    <>
      {/* Voice Button */}
      <motion.button
        onClick={toggleListening}
        className="voice-command-button"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        animate={isListening ? { boxShadow: ['0 0 0 0 rgba(59, 130, 246, 0.7)', '0 0 0 20px rgba(59, 130, 246, 0)'] } : {}}
        transition={isListening ? { duration: 1.5, repeat: Infinity } : {}}
        style={{
          position: 'fixed',
          bottom: '24px',
          right: isAdmin ? '100px' : '24px',
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          background: isListening ? colors.primary : colors.card,
          border: `2px solid ${isListening ? colors.primary : colors.border}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          zIndex: 999,
          boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
        }}
      >
        {isListening ? (
          <FaMicrophone size={24} color="#fff" />
        ) : (
          <FaMicrophoneSlash size={24} color={colors.textSecondary} />
        )}
      </motion.button>

      {/* Transcript Display */}
      <AnimatePresence>
        {(transcript || feedback) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            style={{
              position: 'fixed',
              bottom: '100px',
              right: '24px',
              background: colors.card,
              border: `1px solid ${colors.border}`,
              borderRadius: '12px',
              padding: '16px 20px',
              maxWidth: '320px',
              zIndex: 999,
              boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
            }}
          >
            {isSpeaking && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <FaVolumeUp color={colors.primary} />
                <motion.div
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 1, repeat: Infinity }}
                  style={{ color: colors.textSecondary, fontSize: '14px' }}
                >
                  Speaking...
                </motion.div>
              </div>
            )}
            {transcript && (
              <div style={{ marginBottom: feedback ? '8px' : '0' }}>
                <div style={{ fontSize: '12px', color: colors.textSecondary, marginBottom: '4px' }}>
                  Listening:
                </div>
                <div style={{ color: colors.text, fontSize: '14px' }}>
                  {transcript}
                </div>
              </div>
            )}
            {feedback && (
              <div>
                <div style={{ fontSize: '12px', color: colors.success, marginBottom: '4px' }}>
                  Response:
                </div>
                <div style={{ color: colors.text, fontSize: '14px' }}>
                  {feedback}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <style jsx>{`
        .voice-command-button {
          transition: all 0.3s ease;
        }
      `}</style>
    </>
  );
};

export default VoiceCommands;
