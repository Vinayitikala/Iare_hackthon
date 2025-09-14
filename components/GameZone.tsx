import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import GameIcon from './icons/GameIcon';
import { COPING_CARDS, EMOJIS_FOR_GAME } from '../constants';
import { CopingCard } from '../types';
import { analyzeImageWithPrompt } from '../services/geminiService';
import { useAppContext } from '../hooks/useAppContext';

const EmojiMimicGame: React.FC = () => {
    const { addEmojiGameScore, emojiGameScores } = useAppContext();
    const [targetEmoji, setTargetEmoji] = useState('');
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [scoreResult, setScoreResult] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    const cleanupCamera = useCallback(() => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            setStream(null);
        }
    }, [stream]);

    const startCamera = async () => {
        cleanupCamera();
        setScoreResult(null);
        setTargetEmoji(EMOJIS_FOR_GAME[Math.floor(Math.random() * EMOJIS_FOR_GAME.length)]);
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
            setStream(mediaStream);
        } catch (err) {
            console.error("Error accessing camera:", err);
            setScoreResult("Could not access camera. Please enable permissions.");
        }
    };
    
    useEffect(() => {
        if (stream && videoRef.current) {
            videoRef.current.srcObject = stream;
        }
        return cleanupCamera;
    }, [stream, cleanupCamera]);

    const captureAndAnalyze = async () => {
        if (!videoRef.current || !canvasRef.current || !targetEmoji) return;
        setIsLoading(true);
        setScoreResult(null);

        const video = videoRef.current;
        const canvas = canvasRef.current;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        canvas.getContext('2d')?.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        
        const base64Image = canvas.toDataURL('image/jpeg').split(',')[1];
        cleanupCamera();

        const prompt = `Analyze this user's face and compare it to the emoji "${targetEmoji}". How well did they mimic it? Be encouraging and fun. Start your response with a score out of 100 in the format "Score: [number]/100." and then provide a short, positive comment.`;
        const result = await analyzeImageWithPrompt(prompt, base64Image);
        setScoreResult(result);
        setIsLoading(false);

        const scoreMatch = result.match(/Score: (\d+)\/100/);
        if (scoreMatch && scoreMatch[1]) {
            const parsedScore = parseInt(scoreMatch[1], 10);
            addEmojiGameScore({ emoji: targetEmoji, score: parsedScore });
        }
    };

    return (
        <div className="w-full text-center">
            <h2 className="text-2xl font-bold mb-2">Emoji Mimic Challenge</h2>
            {!stream && !scoreResult && <button onClick={startCamera} className="px-6 py-3 rounded-lg bg-theme-lavender-primary text-white font-semibold">Start Game</button>}
            
            {stream && (
                <div className="mt-4">
                    <p className="text-lg mb-2">Try to match this emoji!</p>
                    <p className="text-6xl mb-4">{targetEmoji}</p>
                    <div className="relative w-full aspect-square bg-gray-200 rounded-lg overflow-hidden shadow-inner">
                        <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover transform -scale-x-100"></video>
                        <canvas ref={canvasRef} className="hidden"></canvas>
                    </div>
                    <button onClick={captureAndAnalyze} disabled={isLoading} className="mt-4 px-6 py-3 rounded-lg bg-green-500 text-white font-semibold w-full disabled:bg-gray-400">
                        {isLoading ? 'Analyzing...' : 'I\'m Ready!'}
                    </button>
                </div>
            )}
             {scoreResult && (
                <div className="mt-4 p-4 bg-white/50 rounded-lg">
                    <p className="font-bold text-lg mb-2">Result:</p>
                    <p className="whitespace-pre-wrap">{scoreResult}</p>
                    <button onClick={startCamera} className="mt-4 px-6 py-3 rounded-lg bg-theme-lavender-primary text-white font-semibold">Play Again</button>
                </div>
            )}
            
            {emojiGameScores.length > 0 && !stream && (
                <div className="mt-6 w-full text-left">
                    <h3 className="text-xl font-bold mb-3">Score History</h3>
                    <ul className="space-y-2 max-h-48 overflow-y-auto pr-2">
                        {emojiGameScores.map(s => (
                            <li key={s.id} className="bg-white/50 p-3 rounded-lg flex justify-between items-center">
                                <div>
                                    <span className="text-2xl mr-3">{s.emoji}</span>
                                    <span>{new Date(s.date).toLocaleDateString()}</span>
                                </div>
                                <span className="font-bold text-lg">{s.score}/100</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
};

const CopeCardsGame: React.FC = () => {
    const [card, setCard] = useState<CopingCard | null>(null);

    const drawCard = () => {
        const randomIndex = Math.floor(Math.random() * COPING_CARDS.length);
        setCard(COPING_CARDS[randomIndex]);
    };
    
    return (
        <div className="w-full text-center">
             <h2 className="text-2xl font-bold mb-2">Coping Cards</h2>
             <p className="mb-4 opacity-70">Feeling overwhelmed? Draw a card for a quick relaxation task.</p>
             <button onClick={drawCard} className="px-6 py-3 rounded-lg bg-theme-lavender-primary text-white font-semibold">Draw a Card</button>
             {card && (
                <div className="mt-6 p-6 bg-white/50 rounded-2xl animate-slide-in-up text-left">
                    <p className="text-4xl mb-4">{card.icon}</p>
                    <h3 className="text-xl font-bold">{card.title}</h3>
                    <p className="mt-1">{card.description}</p>
                </div>
             )}
        </div>
    );
};

const GameZone: React.FC = () => {
    const navigate = useNavigate();
    const [activeGame, setActiveGame] = useState<'menu' | 'emoji' | 'cope'>('menu');

    const renderGame = () => {
        switch(activeGame) {
            case 'emoji': return <EmojiMimicGame />;
            case 'cope': return <CopeCardsGame />;
            default:
                return (
                    <div className="text-center">
                        <GameIcon className="w-20 h-20 text-theme-lavender-primary opacity-50 mb-6 mx-auto" />
                        <h1 className="text-3xl font-bold">Game Zone</h1>
                        <p className="mt-4 text-lg opacity-70">Choose a game to play for fun and relief.</p>
                        <div className="mt-6 space-y-4">
                            <button onClick={() => setActiveGame('emoji')} className="w-full p-4 rounded-lg bg-theme-lavender-accent font-semibold text-lg hover:bg-theme-lavender-primary/20 transition-colors">🎭 Emoji Mimic</button>
                            <button onClick={() => setActiveGame('cope')} className="w-full p-4 rounded-lg bg-theme-lavender-accent font-semibold text-lg hover:bg-theme-lavender-primary/20 transition-colors">🃏 Coping Cards</button>
                             <button disabled className="w-full p-4 rounded-lg bg-gray-200 font-semibold text-lg text-gray-500 cursor-not-allowed">🎯 Target Smash (Coming Soon)</button>
                        </div>
                    </div>
                );
        }
    }

    return (
        <div className="flex flex-col h-full animate-fade-in">
            <header className="flex items-center w-full">
                <button onClick={() => activeGame === 'menu' ? navigate('/') : setActiveGame('menu')} className="mr-4 p-2 rounded-full hover:bg-black/10">&larr;</button>
                <h1 className="text-xl font-bold">Game Zone</h1>
            </header>
            <main className="flex-1 flex items-center justify-center">
                 {renderGame()}
            </main>
        </div>
    );
};

export default GameZone;