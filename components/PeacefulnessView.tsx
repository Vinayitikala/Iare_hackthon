import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../hooks/useAppContext';
import { Mood, Theme } from '../types';
import { SONGS_BY_MOOD, Song } from '../constants';
import PlayIcon from './icons/PlayIcon';

const MusicIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
);
const WindIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2" /><path d="M9.6 4.6A2 2 0 1 1 11 8H2" /><path d="M12.6 19.4A2 2 0 1 0 14 16H2" /></svg>
);


const Breathe: React.FC = () => {
    const { theme } = useAppContext();
    const [instruction, setInstruction] = useState('Get ready...');

    const themeColors: { [key in Theme]: string } = {
        [Theme.Pink]: 'bg-theme-pink-accent',
        [Theme.Blue]: 'bg-theme-blue-accent',
        [Theme.Lavender]: 'bg-theme-lavender-accent',
        [Theme.Mint]: 'bg-theme-mint-accent',
    };

    useEffect(() => {
        setInstruction('Breathe In...');
        const cycle = setInterval(() => {
            setInstruction(prev => {
                if (prev === 'Breathe In...') return 'Hold...';
                if (prev === 'Hold...') return 'Breathe Out...';
                return 'Breathe In...';
            });
        }, 4000); // 4 seconds for each phase

        return () => clearInterval(cycle);
    }, []);
    
    return (
        <div className="flex-1 flex flex-col items-center justify-center">
            <div className="relative w-64 h-64 flex items-center justify-center">
                <div className={`absolute w-full h-full ${themeColors[theme]} rounded-full animate-breath`}></div>
                <p className="relative text-2xl font-bold transition-opacity duration-1000">{instruction}</p>
            </div>
            <p className="mt-8 opacity-70">Follow the circle. Inhale as it expands, exhale as it contracts.</p>
        </div>
    );
}

const Music: React.FC = () => {
    type Language = 'all' | 'en' | 'hi' | 'te';
    const [mood, setMood] = useState<Mood>(Mood.Calm);
    const [selectedLang, setSelectedLang] = useState<Language>('all');
    
    const allSongs = SONGS_BY_MOOD[mood] || [];
    const songs = allSongs.filter(song => {
        if (selectedLang === 'all') return true;
        return song.lang === selectedLang;
    });

    const languageOptions: { id: Language, label: string }[] = [
        { id: 'all', label: 'All' },
        { id: 'en', label: 'English' },
        { id: 'hi', label: 'Hindi' },
        { id: 'te', label: 'Telugu' },
    ];

    return (
        <div className="flex-1 flex flex-col w-full">
            <h3 className="text-lg font-bold mb-4">What's your vibe?</h3>
             <div className="flex flex-wrap gap-2 mb-4">
                {Object.values(Mood).map(m => (
                    <button key={m} onClick={() => setMood(m)} className={`px-3 py-1 text-sm rounded-full font-semibold transition-all ${mood === m ? `bg-theme-lavender-primary text-white scale-110` : 'bg-black/5'}`}>
                        {m}
                    </button>
                ))}
            </div>

            <h3 className="text-lg font-bold mb-4">Filter by Language:</h3>
            <div className="flex flex-wrap gap-2 mb-6">
                 {languageOptions.map(lang => (
                    <button key={lang.id} onClick={() => setSelectedLang(lang.id)} className={`px-3 py-1 text-sm rounded-full font-semibold transition-all ${selectedLang === lang.id ? `bg-theme-lavender-primary text-white scale-110` : 'bg-black/5'}`}>
                        {lang.label}
                    </button>
                ))}
            </div>

            <div className="space-y-3 overflow-y-auto flex-1 pr-2">
                {songs.map(song => (
                    <a 
                        key={song.title} 
                        href={`https://www.youtube.com/results?search_query=${encodeURIComponent(song.title + ' ' + song.artist)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-white/50 dark:bg-black/10 p-4 rounded-lg flex items-center justify-between transition-transform hover:scale-105 animate-slide-in-up"
                    >
                        <div>
                            <p className="font-semibold">{song.title}</p>
                            <p className="text-sm opacity-70">{song.artist}</p>
                        </div>
                        <PlayIcon className="w-6 h-6 opacity-50" />
                    </a>
                ))}
                {songs.length === 0 && <p className="text-center opacity-60 py-8">No songs found for this combination.</p>}
            </div>
        </div>
    );
};

const PeacefulnessView: React.FC = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<'breathe' | 'music'>('breathe');
    
    const TabButton: React.FC<{ tabId: 'breathe' | 'music', children: React.ReactNode }> = ({ tabId, children }) => (
        <button onClick={() => setActiveTab(tabId)} className={`flex-1 p-3 font-semibold rounded-t-lg transition-colors flex items-center justify-center gap-2 ${activeTab === tabId ? 'bg-black/10' : 'opacity-60 hover:bg-black/5'}`}>
            {children}
        </button>
    );

    return (
        <div className="flex flex-col h-full text-center animate-fade-in">
            <header className="flex items-center mb-4">
                <button onClick={() => navigate('/')} className="mr-4 p-2 rounded-full hover:bg-black/10">&larr;</button>
                <h1 className="text-2xl font-bold">Peacefulness</h1>
            </header>

            <div className="flex border-b-2 border-black/10">
                <TabButton tabId="breathe"><WindIcon className="w-5 h-5"/> Breathe</TabButton>
                <TabButton tabId="music"><MusicIcon className="w-5 h-5"/> Music</TabButton>
            </div>
            
            <main className="flex-1 flex flex-col items-center justify-center pt-6">
                {activeTab === 'breathe' ? <Breathe /> : <Music />}
            </main>
        </div>
    );
};

export default PeacefulnessView;