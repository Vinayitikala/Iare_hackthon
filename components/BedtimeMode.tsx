import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../hooks/useAppContext';
import { AMBIENT_MUSIC, BEDTIME_STORIES, NIGHTLY_QUOTES } from '../constants';
import MoonIcon from './icons/MoonIcon';
import PlayIcon from './icons/PlayIcon';

const BedtimeMode: React.FC = () => {
    const navigate = useNavigate();
    const { userProfile } = useAppContext();
    const [quote, setQuote] = useState('');

    useEffect(() => {
        setQuote(NIGHTLY_QUOTES[Math.floor(Math.random() * NIGHTLY_QUOTES.length)]);
    }, []);

    const openLink = (url: string) => {
        window.open(url, '_blank', 'noopener,noreferrer');
    };

    return (
        <div className="fixed inset-0 bg-gray-900 text-gray-300 flex flex-col items-center p-6 z-50 animate-fade-in">
            <header className="w-full flex items-center mb-6">
                <button onClick={() => navigate('/')} className="mr-4 p-2 rounded-full hover:bg-white/10 text-gray-400">&larr;</button>
                <h1 className="text-2xl font-bold text-white">Bedtime Mode</h1>
            </header>

            <main className="w-full flex-1 flex flex-col justify-center items-center text-center">
                <MoonIcon className="w-24 h-24 text-yellow-300 opacity-80 mb-4 animate-pulse" />
                <h2 className="text-2xl text-white font-bold">Time to wind down, {userProfile?.name}.</h2>
                <p className="mt-4 text-gray-300 italic text-lg">"{quote}"</p>
                
                <div className="w-full max-w-sm mt-10 space-y-4">
                    <button 
                        onClick={() => navigate('/chat', { state: { whisperMode: true } })}
                        className="w-full p-4 rounded-lg bg-indigo-500/30 text-indigo-200 font-semibold hover:bg-indigo-500/50 transition-colors"
                    >
                        Whisper Chat
                    </button>
                    
                    <button 
                        onClick={() => navigate('/diary')}
                        className="w-full p-4 rounded-lg bg-indigo-500/30 text-indigo-200 font-semibold hover:bg-indigo-500/50 transition-colors"
                    >
                        Night Diary Entry
                    </button>
                </div>
            </main>

            <footer className="w-full max-w-sm space-y-4">
                <div>
                    <h3 className="font-bold text-lg text-white mb-2">Sleep Stories</h3>
                    <div className="space-y-2">
                        {BEDTIME_STORIES.map(story => (
                             <button key={story.title} onClick={() => openLink(story.url)} className="w-full p-3 rounded-lg bg-white/10 text-left flex justify-between items-center hover:bg-white/20">
                                <span>{story.title}</span>
                                <PlayIcon className="w-5 h-5 text-gray-400" />
                            </button>
                        ))}
                    </div>
                </div>
                <div>
                    <h3 className="font-bold text-lg text-white mb-2">Ambient Music</h3>
                    <div className="space-y-2">
                         {AMBIENT_MUSIC.map(music => (
                             <button key={music.title} onClick={() => openLink(music.url)} className="w-full p-3 rounded-lg bg-white/10 text-left flex justify-between items-center hover:bg-white/20">
                                <span>{music.title}</span>
                                <PlayIcon className="w-5 h-5 text-gray-400" />
                            </button>
                        ))}
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default BedtimeMode;