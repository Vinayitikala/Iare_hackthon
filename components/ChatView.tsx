
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAppContext } from '../hooks/useAppContext';
import { ChatMessage, VoiceTone } from '../types';
import { sendMessageToAI, reframeText } from '../services/geminiService';
import CrisisModal from './CrisisModal';
import { CRISIS_KEYWORDS } from '../constants';
import { useSpeech } from '../hooks/useSpeech';
import EndCallIcon from './icons/EndCallIcon';

const MicrophoneIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
        <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="22"></line>
    </svg>
);
const PhoneIcon: React.FC<{ className?: string, active?: boolean }> = ({ className, active }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
    </svg>
);

type CallState = 'IDLE' | 'AI_SPEAKING' | 'USER_LISTENING' | 'AI_THINKING';

const ChatView: React.FC = () => {
    const { avatar, userProfile, grantReward } = useAppContext();
    const location = useLocation();
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [callState, setCallState] = useState<CallState>('IDLE');
    const [showCrisisModal, setShowCrisisModal] = useState(false);
    const [speechError, setSpeechError] = useState<string | null>(null);
    const [callError, setCallError] = useState<string | null>(null);
    const [isReframing, setIsReframing] = useState(false);
    const navigate = useNavigate();
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const whisperMode = location.state?.whisperMode || false;
    const callTimerRef = useRef<NodeJS.Timeout | null>(null);
    const lastSpokenMessageId = useRef<string | null>(null);

    const isCalling = callState !== 'IDLE';

    const handleSend = useCallback(async (messageText: string) => {
        if (!messageText.trim()) return;

        const lowerCaseInput = messageText.toLowerCase();
        if (CRISIS_KEYWORDS.some(keyword => lowerCaseInput.includes(keyword))) {
            setShowCrisisModal(true);
            return;
        }

        const userMessage: ChatMessage = { id: Date.now().toString(), text: messageText, sender: 'user', timestamp: new Date() };
        setMessages(prev => [...prev, userMessage]);
        
        if (isCalling) {
            setCallState('AI_THINKING');
        } else {
            setInput('');
            setIsLoading(true);
        }

        try {
            const aiResponseText = await sendMessageToAI(messageText);
            const aiMessage: ChatMessage = { 
                id: Date.now().toString() + 'ai', 
                text: aiResponseText, 
                sender: 'ai', 
                timestamp: new Date(),
                voiceTone: whisperMode ? VoiceTone.Soft : undefined
            };
            setMessages(prev => [...prev, aiMessage]);
            if (isCalling) setCallState('AI_SPEAKING');
        } catch (error) {
            const errorText = "Sorry, I'm having trouble connecting. Please try again.";
            const errorMessage: ChatMessage = { id: Date.now().toString() + 'err', text: errorText, sender: 'ai', timestamp: new Date() };
            setMessages(prev => [...prev, errorMessage]);
            if (isCalling) setCallState('AI_SPEAKING'); // Speak the error
        } finally {
            if (!isCalling) setIsLoading(false);
        }
    }, [isCalling, whisperMode]);
    
    const handleSpeechResult = useCallback((transcript: string) => {
        if (isCalling) {
            handleSend(transcript);
        } else {
            setInput(transcript);
        }
    }, [isCalling, handleSend]);

    const handleSpeechError = useCallback((error: string) => {
        if (isCalling) {
            if (error === 'aborted' || error === 'network') return;
            const errorMessageText = error === 'no-speech' 
                ? "I'm sorry, I didn't catch that. Could you say it again?" 
                : "There was a voice connection issue.";
            const errorAiMessage: ChatMessage = { id: Date.now().toString() + 'err-speak', text: errorMessageText, sender: 'ai', timestamp: new Date() };
            setMessages(prev => [...prev, errorAiMessage]);
            setCallState('AI_SPEAKING');
            return;
        }
        
        let message = "Sorry, speech recognition failed.";
        if (error === 'no-speech' || error === 'audio-capture') message = "I didn't catch that. Please try again.";
        else if (error === 'not-allowed') message = "Microphone access is denied.";
        setSpeechError(message);
        setTimeout(() => setSpeechError(null), 5000);
    }, [isCalling]);

    const { isListening, startListening, stopListening, speak, setup } = useSpeech(handleSpeechResult, handleSpeechError);
    
    useEffect(() => {
        setup();
    }, [setup]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // Main Call State Machine
    useEffect(() => {
        if (callState === 'AI_SPEAKING') {
            const lastMessage = messages[messages.length - 1];
            if (lastMessage?.sender === 'ai' && lastMessage.id !== lastSpokenMessageId.current) {
                lastSpokenMessageId.current = lastMessage.id;
                speak(lastMessage.text, {
                    voiceURI: userProfile?.customVoiceURI,
                    voiceTone: lastMessage.voiceTone,
                    onEnd: () => setCallState('USER_LISTENING'),
                    onError: (err) => {
                        console.error("Call speech synthesis error:", err);
                        setCallError("Sorry, I couldn't speak.");
                        setCallState('IDLE');
                    }
                });
            }
        } else if (callState === 'USER_LISTENING') {
            startListening();
        }
    }, [callState, messages, speak, startListening, userProfile]);

    const handleToggleCall = () => {
        if (isCalling) {
            setCallState('IDLE');
        } else {
            setMessages([]);
            const initialMessage: ChatMessage = { 
                id: '0', 
                text: `Hi ${userProfile?.name}! Let's talk.`, 
                sender: 'ai', 
                timestamp: new Date(),
                voiceTone: whisperMode ? VoiceTone.Soft : undefined
            };
            setMessages([initialMessage]);
            setCallState('AI_SPEAKING');
        }
    };

    // Call Start/End and Cleanup Logic
    useEffect(() => {
        if (!isCalling) {
            if (callTimerRef.current) clearTimeout(callTimerRef.current);
            stopListening();
            window.speechSynthesis.cancel();
            lastSpokenMessageId.current = null;
            setCallError(null);
        } else {
            if (callTimerRef.current) clearTimeout(callTimerRef.current);
            callTimerRef.current = setTimeout(() => {
                grantReward('VOICE_CALL');
            }, 120000); // 2 minutes
        }
        return () => {
            if (callTimerRef.current) clearTimeout(callTimerRef.current);
        };
    }, [isCalling, grantReward, stopListening]);
    
    const handleReframe = async () => {
        if (!input.trim() || isReframing) return;
        setIsReframing(true);
        const reframed = await reframeText(input);
        setInput(reframed);
        setIsReframing(false);
    };

    const handleTextSend = () => handleSend(input);

    if (isCalling) {
        const subtitleText = callError || 
            (callState === 'AI_THINKING' ? '...' : 
            (callState === 'USER_LISTENING' ? 'Listening...' : 
            (messages[messages.length-1]?.text || 'Connecting...')));
        
        return (
            <div className="fixed inset-0 bg-gray-800 text-white flex flex-col items-center justify-between p-8 z-50 animate-fade-in">
                <div className="text-center">
                    <h2 className="text-3xl font-bold">{userProfile?.friendName || 'Friend'}</h2>
                    <p className={`text-lg font-medium transition-opacity duration-300 ${callState === 'USER_LISTENING' ? 'text-green-400' : 'text-gray-400'}`}>
                        {callError ? "Error" : (callState === 'USER_LISTENING' ? "Listening..." : "Voice Call")}
                    </p>
                </div>
                <div className="flex flex-col items-center">
                    <img src={avatar.path} alt="Avatar" className="w-48 h-48 rounded-full border-4 border-white shadow-lg object-cover" />
                </div>
                <div className="text-center w-full">
                    <div className="h-24 text-xl flex items-center justify-center p-2 ${callError ? 'text-red-400' : 'opacity-90'}`}">
                        <p>{subtitleText}</p>
                    </div>
                    <button onClick={handleToggleCall} className="bg-red-500 rounded-full p-5 mt-4 transform active:scale-90 transition-transform">
                        <EndCallIcon className="w-8 h-8 text-white" />
                    </button>
                </div>
            </div>
        );
    }
    
    return (
        <div className="flex flex-col h-full animate-fade-in">
            <header className="flex items-center p-4 -mx-4 -mt-4 mb-4 bg-black/5 backdrop-blur-sm sticky top-0 z-10">
                <button onClick={() => navigate('/')} className="mr-4 p-2 rounded-full hover:bg-black/10">&larr;</button>
                <img src={avatar.path} alt="Avatar" className="w-10 h-10 rounded-full mr-3 object-cover" />
                <div>
                    <h2 className="font-bold">{userProfile?.friendName || 'Friend'}</h2>
                    <p className="text-sm opacity-70 capitalize">{whisperMode ? 'Whisper Mode' : userProfile?.friendRelationship}</p>
                </div>
                <div className="flex-grow"></div>
                <button onClick={handleToggleCall} className={`p-2 rounded-full transition-colors ${isCalling ? 'text-green-500 bg-green-500/20' : 'hover:bg-black/10'}`}>
                    <PhoneIcon active={isCalling} />
                </button>
            </header>
            
            <main className="flex-1 overflow-y-auto pr-2 space-y-4">
                {messages.length === 0 && (
                     <div className="text-center py-16 opacity-60">
                         <p>Start a conversation with {userProfile?.friendName || 'your friend'}.</p>
                     </div>
                )}
                {messages.map((msg) => (
                    <div key={msg.id} className={`flex items-end gap-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        {msg.sender === 'ai' && <img src={avatar.path} alt="AI Avatar" className="w-8 h-8 rounded-full object-cover" />}
                        <div className={`max-w-xs md:max-w-md p-3 rounded-2xl ${msg.sender === 'user' ? 'bg-theme-lavender-primary text-white rounded-br-lg' : 'bg-theme-lavender-accent rounded-bl-lg'}`}>
                            <p>{msg.text}</p>
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex items-end gap-2 justify-start">
                        <img src={avatar.path} alt="AI Avatar" className="w-8 h-8 rounded-full object-cover" />
                        <div className="max-w-xs p-3 rounded-2xl bg-theme-lavender-accent rounded-bl-lg">
                           <div className="flex space-x-1">
                               <div className="w-2 h-2 bg-theme-lavender-primary rounded-full animate-bounce" style={{animationDelay: '0s'}}></div>
                               <div className="w-2 h-2 bg-theme-lavender-primary rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                               <div className="w-2 h-2 bg-theme-lavender-primary rounded-full animate-bounce" style={{animationDelay: '0.4s'}}></div>
                           </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </main>
            
            <footer className="mt-4">
                <div className="flex items-center gap-2">
                     <button onClick={handleReframe} disabled={isReframing || !input.trim()} className="p-3 rounded-full hover:bg-black/10 transition-colors disabled:opacity-50">
                        {isReframing ? '...' : '🌈'}
                    </button>
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleTextSend()}
                        placeholder={isListening ? "Listening..." : `Talk to ${userProfile?.friendName || '...'}`}
                        className={`flex-1 p-3 rounded-full bg-white/80 dark:bg-black/20 focus:outline-none focus:ring-2 transition-all border-2 ${!!speechError ? 'border-red-400 focus:ring-red-400' : 'border-transparent focus:ring-theme-lavender-primary'}`}
                        disabled={isLoading || isListening}
                        aria-invalid={!!speechError}
                        aria-describedby="speech-error"
                    />
                     <button onClick={startListening} disabled={isListening || isLoading} className={`p-3 rounded-full  text-white ${isListening ? 'bg-red-500 animate-pulse' : 'bg-theme-lavender-primary'} disabled:bg-gray-400`}>
                        <MicrophoneIcon />
                    </button>
                    <button onClick={handleTextSend} disabled={isLoading || !input.trim()} className="p-3 rounded-full bg-theme-lavender-primary text-white disabled:bg-gray-400">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                    </button>
                </div>
                 {speechError && <p id="speech-error" role="alert" className="text-red-500 text-sm text-center mt-2 animate-fade-in">{speechError}</p>}
            </footer>
            <CrisisModal isOpen={showCrisisModal} onClose={() => setShowCrisisModal(false)} />
        </div>
    );
};

export default ChatView;