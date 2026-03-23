import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mic, MicOff, Send, X, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axiosInstance';
import { useAuthStore } from '../store/authStore';

const Timmanna = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();
    const { language } = useAuthStore();
    const chatEndRef = useRef(null);
    const mediaRecorderRef = useRef(null);
    const mediaStreamRef = useRef(null);
    const audioChunksRef = useRef([]);
    const autoStopTimerRef = useRef(null);
    const recognitionRef = useRef(null);
    const recognitionTimerRef = useRef(null);
    const speechResolvedRef = useRef(false);

    const transcribeWithBrowserFallback = () => {
        return new Promise((resolve) => {
            if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
                resolve('');
                return;
            }

            try {
                const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
                const recog = new SpeechRecognition();
                recog.continuous = false;
                recog.interimResults = false;
                recog.lang = language === 'kn' ? 'kn-IN' : 'en-IN';

                let done = false;
                const finish = (text = '') => {
                    if (done) return;
                    done = true;
                    try { recog.stop(); } catch {}
                    resolve((text || '').trim());
                };

                const timeout = setTimeout(() => finish(''), 9000);

                recog.onresult = (event) => {
                    clearTimeout(timeout);
                    const text = event?.results?.[0]?.[0]?.transcript || '';
                    finish(text);
                };

                recog.onerror = () => {
                    clearTimeout(timeout);
                    finish('');
                };

                recog.onend = () => {
                    clearTimeout(timeout);
                    finish('');
                };

                recog.start();
            } catch {
                resolve('');
            }
        });
    };

    useEffect(() => {
      return () => {
        if (autoStopTimerRef.current) clearTimeout(autoStopTimerRef.current);
                if (recognitionTimerRef.current) clearTimeout(recognitionTimerRef.current);
                try { recognitionRef.current?.stop(); } catch {}
        try { mediaRecorderRef.current?.stop(); } catch {}
        try { mediaStreamRef.current?.getTracks()?.forEach((t) => t.stop()); } catch {}
      };
    }, []);

    // Initial Greeting
    useEffect(() => {
        if (isOpen && messages.length === 0) {
            handleGreeting();
        }
    }, [isOpen]);

    // Auto-scroll
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const speakWithBrowserTTS = (text) => {
        if (!text || !window?.speechSynthesis) return;
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = language === 'kn' ? 'kn-IN' : 'en-US';
        utter.rate = 0.95;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utter);
    };

    const playAudio = (audioBase64, fallbackText = '') => {
        if (!audioBase64) {
            speakWithBrowserTTS(fallbackText);
            return;
        }
        const audio = new Audio(`data:audio/mp3;base64,${audioBase64}`);
        audio.play().catch(() => speakWithBrowserTTS(fallbackText));
    };

    const handleGreeting = async () => {
        setIsLoading(true);
        try {
            const res = await api.get('/timmanna/greet');
            if (res.data.success) {
                setMessages([{ role: 'assistant', text: res.data.data.greeting }]);
                playAudio(res.data.data.audio, res.data.data.greeting);
            }
        } catch (e) {
            const fallback = "ನಮಸ್ಕಾರ! ನಾನು ತಿಮ್ಮಣ್ಣ. ನಿಮಗೆ ಏನು ಸಹಾಯ ಮಾಡಲಿ?";
            setMessages([{ role: 'assistant', text: fallback }]);
            speakWithBrowserTTS(fallback);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSend = async (textToSend) => {
        const text = textToSend || input;
        if (!text.trim()) return;

        // Add user message
        const newMessages = [...messages, { role: 'user', text }];
        setMessages(newMessages);
        setInput('');
        setIsLoading(true);

        try {
            // Prepare history for context
            const history = newMessages.slice(-6).map(m => ({
                role: m.role === 'user' ? 'user' : 'model',
                text: m.text
            }));

            const res = await api.post('/timmanna', { text, history });
            
            if (res.data.success) {
                const { reply, navigate_to, audio } = res.data.data;
                
                setMessages(prev => [...prev, { role: 'assistant', text: reply }]);
                playAudio(audio, reply);

                if (navigate_to) {
                    setTimeout(() => {
                        navigate('/' + navigate_to.toLowerCase().replace('_', '-'));
                    }, 2000);
                }
            }
        } catch (e) {
            console.error(e);
            setMessages(prev => [...prev, { role: 'assistant', text: "ಕ್ಷಮಿಸಿ, ಸಂಪರ್ಕ ಕಡಿತಗೊಂಡಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ." }]);
        } finally {
            setIsLoading(false);
        }
    };

    const sendVoiceToAssistant = async (audioBlob) => {
        if (!audioBlob) return;

        setIsLoading(true);
        try {
            const history = messages.slice(-6).map(m => ({
                role: m.role === 'user' ? 'user' : 'model',
                text: m.text
            }));

            const formData = new FormData();
            formData.append('audio', audioBlob, 'voice.webm');
            formData.append('history', JSON.stringify(history));

            const res = await api.post('/timmanna/voice', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (res.data.success) {
                const { transcript, reply, navigate_to, audio, stt_error } = res.data.data;

                // If backend STT is blocked (e.g., Groq org model permissions), try browser STT once.
                if (!transcript?.trim() && stt_error) {
                    const browserText = await transcribeWithBrowserFallback();
                    if (browserText) {
                        await handleSend(browserText);
                        return;
                    }

                    // Avoid repeating backend dummy text if STT model itself is blocked.
                    if (stt_error === 'STT_MODEL_BLOCKED') {
                        const msg = language === 'kn'
                          ? 'ಧ್ವನಿ ಗುರುತಿಸುವ ಸೇವೆ ತಾತ್ಕಾಲಿಕವಾಗಿ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ಪ್ರಶ್ನೆಯನ್ನು ಟೈಪ್ ಮಾಡಿ, ನಾನು ತಕ್ಷಣ ಉತ್ತರಿಸುತ್ತೇನೆ.'
                          : 'Voice recognition service is temporarily unavailable. Please type your question and I will respond immediately.';
                        setMessages(prev => [...prev, { role: 'assistant', text: msg }]);
                        speakWithBrowserTTS(msg);
                        return;
                    }
                }

                if (transcript?.trim()) {
                    setMessages(prev => [...prev, { role: 'user', text: transcript }]);
                }
                setMessages(prev => [...prev, { role: 'assistant', text: reply }]);
                setInput('');
                playAudio(audio, reply);

                if (navigate_to) {
                    setTimeout(() => {
                        navigate('/' + navigate_to.toLowerCase().replace('_', '-'));
                    }, 2000);
                }
            }
        } catch (e) {
            console.error(e);
            const errMsg = "ಕ್ಷಮಿಸಿ, ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆಯಲ್ಲಿ ತೊಂದರೆ ಉಂಟಾಗಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.";
            setMessages(prev => [...prev, { role: 'assistant', text: errMsg }]);
            speakWithBrowserTTS(errMsg);
        } finally {
            setIsLoading(false);
        }
    };

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaStreamRef.current = stream;

            const recorder = new MediaRecorder(stream, {
                mimeType: MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
                  ? 'audio/webm;codecs=opus'
                  : 'audio/webm'
            });

            mediaRecorderRef.current = recorder;
            audioChunksRef.current = [];

            recorder.ondataavailable = (event) => {
                if (event.data && event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                }
            };

            recorder.onstop = async () => {
                setIsListening(false);
                if (autoStopTimerRef.current) clearTimeout(autoStopTimerRef.current);

                const tracks = mediaStreamRef.current?.getTracks() || [];
                tracks.forEach((t) => t.stop());

                const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                if (blob.size > 0) {
                    await sendVoiceToAssistant(blob);
                }
            };

            recorder.start();
            setIsListening(true);

            // Auto-stop after 12 seconds so it waits for speech and then responds.
            autoStopTimerRef.current = setTimeout(() => {
                try {
                    if (mediaRecorderRef.current?.state === 'recording') {
                        mediaRecorderRef.current.stop();
                    }
                } catch {}
            }, 12000);
        } catch (err) {
            console.error('Mic start error', err);
            alert('Microphone permission is required to use voice input.');
            setIsListening(false);
        }
    };

    const startBrowserRecognitionFirst = () => {
        if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
            startRecording();
            return;
        }

        try {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            const recog = new SpeechRecognition();
            recognitionRef.current = recog;
            speechResolvedRef.current = false;

            recog.continuous = false;
            recog.interimResults = true;
            recog.lang = language === 'kn' ? 'kn-IN' : 'en-IN';

            let finalText = '';

            const finish = async (text = '') => {
                if (speechResolvedRef.current) return;
                speechResolvedRef.current = true;
                setIsListening(false);
                if (recognitionTimerRef.current) clearTimeout(recognitionTimerRef.current);

                const clean = (text || '').trim();
                if (clean) {
                    setInput(clean);
                    await handleSend(clean);
                    return;
                }

                // Browser STT could not capture -> fallback to backend audio STT.
                startRecording();
            };

            recog.onstart = () => setIsListening(true);

            recog.onresult = (event) => {
                let interim = '';
                for (let i = event.resultIndex; i < event.results.length; i++) {
                    const tx = event.results[i][0].transcript;
                    if (event.results[i].isFinal) finalText = `${finalText} ${tx}`.trim();
                    else interim += tx;
                }
                setInput(`${finalText} ${interim}`.trim());
            };

            recog.onerror = async () => {
                await finish(finalText);
            };

            recog.onend = async () => {
                await finish(finalText);
            };

            recognitionTimerRef.current = setTimeout(() => {
                try { recog.stop(); } catch {}
            }, 10000);

            recog.start();
        } catch {
            startRecording();
        }
    };

    const toggleListening = () => {
        if (isListening) {
            try {
                if (recognitionTimerRef.current) clearTimeout(recognitionTimerRef.current);
                recognitionRef.current?.stop();
                if (mediaRecorderRef.current?.state === 'recording') {
                    mediaRecorderRef.current.stop();
                }
            } catch {}
            setIsListening(false);
        } else {
            startBrowserRecognitionFirst();
        }
    };

    return (
        <>
            {/* Floating Action Button */}
            {!isOpen && (
                <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setIsOpen(true)}
                    className="fixed bottom-24 right-6 lg:bottom-10 lg:right-10 z-50 bg-[#FFB300] text-amber-900 p-4 rounded-full shadow-2xl border-4 border-white flex items-center justify-center group"
                >
                    <div className="absolute inset-0 rounded-full animate-ping bg-amber-400 opacity-20 group-hover:opacity-40"></div>
                    <Sparkles className="w-8 h-8" />
                </motion.button>
            )}

            {/* Chat Window */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 100, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 100, scale: 0.9 }}
                        className="fixed bottom-0 right-0 sm:bottom-6 sm:right-6 z-50 w-full sm:w-[400px] h-[600px] max-h-[90vh] sm:rounded-3xl bg-white shadow-2xl border border-gray-100 flex flex-col overflow-hidden font-sans"
                    >
                        {/* Header */}
                        <div className="bg-[#1B5E20] p-4 flex justify-between items-center text-white relative overflow-hidden">
                             <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-3xl -mr-10 -mt-10"></div>
                             
                             <div className="flex items-center gap-3 relative z-10">
                                <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center border border-white/30">
                                    <span className="text-2xl">👨‍🌾</span>
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg leading-tight">Timmanna (ತಿಮ್ಮಣ್ಣ)</h3>
                                    <div className="flex items-center gap-1.5 opacity-80">
                                        <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                                        <span className="text-xs font-medium">Online • AI Assistant</span>
                                    </div>
                                </div>
                             </div>
                             <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors relative z-10">
                                <X className="w-5 h-5" />
                             </button>
                        </div>

                        {/* Messages Area */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#F1F8E9]">
                            {messages.map((msg, idx) => (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div 
                                        className={`max-w-[85%] p-3.5 rounded-2xl text-sm leading-relaxed shadow-sm ${
                                            msg.role === 'user' 
                                            ? 'bg-[#1B5E20] text-white rounded-tr-none' 
                                            : 'bg-white text-gray-800 rounded-tl-none border border-gray-100'
                                        }`}
                                    >
                                        {msg.text}
                                    </div>
                                </motion.div>
                            ))}
                            {isLoading && (
                                <div className="flex justify-start">
                                    <div className="bg-white p-4 rounded-2xl rounded-tl-none shadow-sm border border-gray-100 flex gap-1">
                                        <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 0.6 }} className="w-2 h-2 bg-gray-400 rounded-full"></motion.div>
                                        <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} className="w-2 h-2 bg-gray-400 rounded-full"></motion.div>
                                        <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }} className="w-2 h-2 bg-gray-400 rounded-full"></motion.div>
                                    </div>
                                </div>
                            )}
                            <div ref={chatEndRef} />
                        </div>

                        {/* Input Area */}
                        <div className="p-3 bg-white border-t border-gray-100">
                            <div className="flex items-center gap-2 bg-gray-50 p-1.5 rounded-full border border-gray-200 focus-within:border-green-500 focus-within:ring-2 focus-within:ring-green-100 transition-all">
                                <button 
                                    onClick={toggleListening}
                                    className={`p-3 rounded-full transition-all duration-300 ${
                                        isListening 
                                        ? 'bg-red-500 text-white shadow-lg scale-105 animate-pulse' 
                                        : 'bg-white text-gray-500 hover:bg-gray-100 shadow-sm'
                                    }`}
                                >
                                    {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                                </button>
                                
                                <input
                                    type="text"
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                    placeholder={isListening ? "Recording... speak now" : "ಪ್ರಶ್ನೆ ಕೇಳಿ... (Ask...)"}
                                    className="flex-1 bg-transparent border-none outline-none text-gray-700 placeholder-gray-400 text-sm px-2"
                                />
                                
                                <button 
                                    onClick={() => handleSend()} 
                                    disabled={!input.trim() || isLoading}
                                    className="p-3 bg-[#1B5E20] text-white rounded-full hover:bg-[#2E7D32] disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-md"
                                >
                                    <Send className="w-4 h-4 ml-0.5" />
                                </button>
                            </div>
                            <div className="text-center mt-2">
                                <span className="text-[10px] text-gray-400 font-medium bg-gray-50 px-2 py-0.5 rounded-md border border-gray-100">
                                    Powered by Gemini 1.5 & ElevenLabs
                                </span>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default Timmanna;
