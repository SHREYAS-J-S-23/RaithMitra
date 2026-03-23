import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Send, X, Volume2, User, Bot, Sprout } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { showToast } from '../utils/helpers';
import api from '../api/axiosInstance';

const Timmanna = () => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      from: 'bot',
      text: 'ನಮಸ್ಕಾರ! ನಾನು ತಿಮ್ಮಣ್ಣ, ನಿಮ್ಮ ಕೃಷಿ ಸಹಾಯಕ 🌱\n\nHello! I am Timmanna, your AI farming assistant.\n\nAsk me about:\n• ಬೆಳೆ ಶಿಫಾರಸು / Crop advice\n• ರೋಗ ಪತ್ತೆ / Disease detection\n• ನೀರಾವರಿ / Irrigation planning\n• ಗೊಬ್ಬರ / Fertilizer advice\n• ಮಾರುಕಟ್ಟೆ / Market prices',
      timestamp: new Date(),
    }
  ]);
  const [input, setInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);
  const { language } = useAuthStore();

  const QUICK = language === 'kn' ? [
    'ನನ್ನ ಜಮೀನಿಗೆ ಯಾವ ಬೆಳೆ ಉತ್ತಮ?',
    'ಇಂದು ನೀರು ಹಾಕಬೇಕಾ?',
    'ಟೊಮ್ಯಾಟೊ ಧಾರಣೆ ಎಷ್ಟಿದೆ?',
    'DAP ಗೊಬ್ಬರ ಎಷ್ಟು ಹಾಕಬೇಕು?',
  ] : [
    'What crop is best for my land?',
    'Should I irrigate today?',
    'What is tomato price today?',
    'How much DAP fertilizer should I apply?',
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text = input) => {
    if (!text.trim()) return;
    const userMsg = { id: Date.now(), from: 'user', text: text.trim(), timestamp: new Date() };
    setMessages(m => [...m, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const resp = await api.post('/ai/timmanna', {
        query: text.trim(),
        language: language === 'kn' ? 'kannada' : 'english',
      });
      const data = resp.data.data;
      const replyText = data.translatedResponse?.translatedText || data.englishResponse?.message || 'I understand your question. Let me help you!';
      setMessages(m => [...m, { id: Date.now(), from: 'bot', text: replyText, timestamp: new Date() }]);
    } catch {
      setMessages(m => [...m, {
        id: Date.now(), from: 'bot',
        text: language === 'kn'
          ? '⚠️ ಕ್ಷಮಿಸಿ, ಸರ್ವರ್ ತಲುಪಲಿಲ್ಲ. ದಯವಿಟ್ಟು ನಂತರ ಪ್ರಯತ್ನಿಸಿ.'
          : '⚠️ Sorry, could not reach server. Please check your connection.',
        timestamp: new Date(),
      }]);
    } finally {
      setLoading(false);
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      showToast(language === 'kn' ? 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಬೆಂಬಲ ಇಲ್ಲ' : 'Speech recognition not supported in this browser', 'warning');
      return;
    }
    const rec = new SpeechRecognition();
    rec.continuous = false;
    rec.interimResults = false;
    rec.lang = language === 'kn' ? 'kn-IN' : 'en-IN';
    rec.onstart = () => setIsRecording(true);
    rec.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setInput(transcript);
      setIsRecording(false);
    };
    rec.onerror = () => { setIsRecording(false); showToast('Voice recognition failed', 'error'); };
    rec.onend = () => setIsRecording(false);
    recognitionRef.current = rec;
    rec.start();
  };

  const speakText = (text) => {
    if (!window.speechSynthesis) return;
    const cleaned = text.replace(/\n/g, ' ').replace(/•/g, '');
    const utt = new SpeechSynthesisUtterance(cleaned);
    utt.lang = language === 'kn' ? 'kn-IN' : 'en-IN';
    utt.rate = 0.9;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utt);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] md:h-[calc(100vh-5rem)] pb-mobile">
      {/* Header */}
      <div className="hero-gradient rounded-2xl p-4 mb-4 flex items-center gap-4">
        <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
          <Sprout className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-white">ತಿಮ್ಮಣ್ಣ | Timmanna</h1>
          <p className="text-green-200 text-sm">{language === 'kn' ? 'ನಿಮ್ಮ AI ಕೃಷಿ ಸಲಹೆಗಾರ' : 'Your AI Farming Assistant'}</p>
        </div>
        <div className="ml-auto flex items-center gap-1">
          <div className="w-2 h-2 bg-green-300 rounded-full animate-pulse" />
          <span className="text-green-200 text-xs">{language === 'kn' ? 'ಆನ್‌ಲೈನ್' : 'Online'}</span>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-3 shrink-0">
        {QUICK.map((q, i) => (
          <button key={i} onClick={() => sendMessage(q)}
            className="bg-white border border-gray-200 text-gray-700 text-xs px-3 py-2 rounded-full whitespace-nowrap hover:border-primary-400 hover:text-primary-600 transition-all shadow-sm">
            {q}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-1">
        {messages.map((msg) => (
          <motion.div key={msg.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className={`flex gap-2 ${msg.from === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
            <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center ${msg.from === 'bot' ? 'bg-primary-100 text-primary-600' : 'bg-gray-200 text-gray-600'}`}>
              {msg.from === 'bot' ? <Sprout className="w-4 h-4" /> : <User className="w-4 h-4" />}
            </div>
            <div className={`group max-w-[80%] rounded-2xl px-4 py-3 text-sm whitespace-pre-line ${msg.from === 'bot' ? 'bg-white shadow-card text-gray-800 rounded-tl-none' : 'bg-primary-600 text-white rounded-tr-none'}`}>
              {msg.text}
              {msg.from === 'bot' && (
                <button onClick={() => speakText(msg.text)} className="opacity-0 group-hover:opacity-100 transition-opacity ml-2 text-gray-400 hover:text-primary-600">
                  <Volume2 className="w-3.5 h-3.5 inline" />
                </button>
              )}
            </div>
          </motion.div>
        ))}
        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-2">
            <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
              <Sprout className="w-4 h-4 text-primary-600" />
            </div>
            <div className="bg-white shadow-card rounded-2xl rounded-tl-none px-4 py-3">
              <div className="flex gap-1 h-5 items-center">
                {[0, 1, 2, 3, 4].map(i => (
                  <div key={i} className="wave-bar h-4" style={{ animationDelay: `${i * 0.1}s` }} />
                ))}
              </div>
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="mt-3 flex gap-2 items-end shrink-0">
        <div className="flex-1 bg-white rounded-2xl shadow-card border border-gray-100 flex items-center gap-2 px-4 py-2">
          <input
            className="flex-1 outline-none text-sm bg-transparent"
            placeholder={language === 'kn' ? 'ಇಲ್ಲಿ ನಿಮ್ಮ ಪ್ರಶ್ನೆ ಬರೆಯಿರಿ...' : 'Type your farming question...'}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
          />
          <button onClick={toggleRecording}
            className={`p-2 rounded-xl transition-all ${isRecording ? 'bg-red-500 text-white animate-pulse' : 'text-gray-400 hover:text-primary-600 hover:bg-primary-50'}`}>
            {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>
        </div>
        <button onClick={() => sendMessage()} disabled={loading || !input.trim()}
          className="btn btn-primary w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 disabled:opacity-50">
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default Timmanna;
