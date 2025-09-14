import React, { useState } from 'react';
import { useAppContext } from '../hooks/useAppContext';
import { Mood } from '../types';
import { MOOD_COLORS } from '../constants';

interface MoodCheckinModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const moodEmojis: { [key in Mood]: string } = {
    [Mood.Happy]: '😄',
    [Mood.Excited]: '🥳',
    [Mood.Calm]: '😌',
    [Mood.Anxious]: '😟',
    [Mood.Sad]: '😢',
    [Mood.Angry]: '😠',
};

const MoodCheckinModal: React.FC<MoodCheckinModalProps> = ({ isOpen, onClose }) => {
    const { userProfile, addDiaryEntry } = useAppContext();
    const [selectedMood, setSelectedMood] = useState<Mood>(Mood.Calm);
    const [note, setNote] = useState('');

    if (!isOpen) return null;

    const handleSubmit = () => {
        const entryText = note.trim() === '' ? `Just checking in. Feeling ${selectedMood}.` : note;
        addDiaryEntry({ text: entryText, mood: selectedMood }, true);
        setNote('');
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 animate-fade-in" onClick={onClose}>
            <div className="bg-theme-lavender-bg p-6 rounded-2xl shadow-2xl max-w-sm mx-4 w-full text-center" onClick={e => e.stopPropagation()}>
                <h2 className="text-2xl font-bold mb-2">Hey {userProfile?.name},</h2>
                <p className="mb-6 opacity-80">How are you feeling right now?</p>

                <div className="text-6xl mb-6">
                    {moodEmojis[selectedMood]}
                </div>
                
                <div className="flex flex-wrap gap-2 justify-center mb-6">
                    {Object.values(Mood).map(mood => (
                        <button 
                            key={mood} 
                            onClick={() => setSelectedMood(mood as Mood)}
                            className={`p-2 w-12 h-12 rounded-full text-2xl transition-transform transform hover:scale-110 ${selectedMood === mood ? `${MOOD_COLORS[mood as Mood]}` : 'bg-black/5'}`}
                        >
                            {moodEmojis[mood as Mood]}
                        </button>
                    ))}
                </div>

                <textarea
                    value={note}
                    onChange={e => setNote(e.target.value)}
                    placeholder="(Optional) Add a short note"
                    className="w-full p-2 rounded-lg bg-white/50 dark:bg-black/10 border-2 border-transparent focus:border-theme-lavender-primary focus:outline-none transition-colors h-20 mb-4"
                />

                <button onClick={handleSubmit} className="w-full p-3 rounded-lg bg-theme-lavender-primary text-white font-semibold">
                    Log My Mood
                </button>
            </div>
        </div>
    );
};

export default MoodCheckinModal;