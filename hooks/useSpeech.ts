import { useState, useEffect, useRef, useCallback } from 'react';
import { VoiceTone } from '../types';

// Define types for the Web Speech API to fix TypeScript errors
interface SpeechRecognitionAlternative {
    readonly transcript: string;
    readonly confidence: number;
}

interface SpeechRecognitionResult {
    readonly isFinal: boolean;
    readonly length: number;
    item(index: number): SpeechRecognitionAlternative;
    [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionResultList {
    readonly length: number;
    item(index: number): SpeechRecognitionResult;
    [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionEvent extends Event {
    readonly resultIndex: number;
    readonly results: SpeechRecognitionResultList;
}

interface SpeechRecognitionErrorEvent extends Event {
    readonly error: string;
}

interface SpeechSynthesisErrorEvent extends Event {
    readonly utterance: SpeechSynthesisUtterance;
    readonly charIndex: number;
    readonly elapsedTime: number;
    readonly name: string;
    readonly error: string;
}

interface SpeechRecognition extends EventTarget {
    continuous: boolean;
    interimResults: boolean;
    lang: string;
    start(): void;
    stop(): void;
    onresult: (event: SpeechRecognitionEvent) => void;
    onerror: (event: SpeechRecognitionErrorEvent) => void;
    onend: () => void;
}

declare global {
    interface Window {
        SpeechRecognition: { new(): SpeechRecognition };
        webkitSpeechRecognition: { new(): SpeechRecognition };
    }
}

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

export const useSpeech = (onResult?: (transcript: string) => void, onError?: (error: string) => void) => {
    const [isListening, setIsListening] = useState(false);
    const recognitionRef = useRef<SpeechRecognition | null>(null);
    const onResultRef = useRef(onResult);
    const onErrorRef = useRef(onError);

    useEffect(() => {
        onResultRef.current = onResult;
        onErrorRef.current = onError;
    }, [onResult, onError]);

    const setup = useCallback(() => {
        if (!SpeechRecognition) {
            console.warn("Speech Recognition API is not supported in this browser.");
            return;
        }

        if (recognitionRef.current) return;

        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            onResultRef.current?.(transcript);
        };

        recognition.onerror = (event) => {
            console.error("Speech recognition error", event.error);
            onErrorRef.current?.(event.error);
        };
        
        recognition.onend = () => {
            setIsListening(false);
        };

        recognitionRef.current = recognition;

    }, []);

    const startListening = useCallback(() => {
        if (recognitionRef.current && !isListening) {
            try {
                recognitionRef.current.start();
                setIsListening(true);
            } catch (error) {
                console.error("Could not start speech recognition:", error);
                onErrorRef.current?.('start-failed');
            }
        }
    }, [isListening]);

    const stopListening = useCallback(() => {
        if (recognitionRef.current && isListening) {
            recognitionRef.current.stop();
            setIsListening(false);
        }
    }, [isListening]);

    const speak = useCallback((text: string, options?: { voiceURI?: string | null, voiceTone?: VoiceTone, onEnd?: () => void, onError?: (error: string) => void }) => {
        if (!window.speechSynthesis) {
            console.warn("Speech Synthesis API is not supported in this browser.");
            if (options?.onEnd) options.onEnd();
            return;
        }
        
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        
        if (options?.voiceTone === VoiceTone.Soft) {
            utterance.pitch = 0.8;
            utterance.rate = 0.9;
            utterance.volume = 0.8;
        }

        if(options?.voiceURI){
            const voices = window.speechSynthesis.getVoices();
            const selectedVoice = voices.find(v => v.voiceURI === options.voiceURI);
            if(selectedVoice) {
                utterance.voice = selectedVoice;
            }
        }

        utterance.onend = () => {
            options?.onEnd?.();
        };
        
        utterance.onerror = (e: Event) => {
            const errorEvent = e as SpeechSynthesisErrorEvent;
            console.error("Speech synthesis error", errorEvent.error);
            options?.onError?.(errorEvent.error || 'speak-failed');
            options?.onEnd?.();
        }

        window.speechSynthesis.speak(utterance);
    }, []);

    return { isListening, startListening, stopListening, speak, setup };
};