
import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../hooks/useAppContext';
import { Mood, DiaryEntry } from '../types';
import { MOOD_COLORS } from '../constants';

const EditIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg>
);
const TrashIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
);

const EditDiaryEntryModal: React.FC<{
    entry: DiaryEntry;
    isOpen: boolean;
    onClose: () => void;
    onSave: (id: string, updatedData: Partial<Omit<DiaryEntry, 'id' | 'date'>>) => void;
}> = ({ entry, isOpen, onClose, onSave }) => {
    const [text, setText] = useState(entry.text);
    const [mood, setMood] = useState(entry.mood);

    if (!isOpen) return null;

    const handleSave = () => {
        onSave(entry.id, { text, mood });
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 animate-fade-in" onClick={onClose}>
            <div className="bg-theme-lavender-bg p-6 rounded-2xl shadow-2xl max-w-sm mx-4 w-full" onClick={e => e.stopPropagation()}>
                <h2 className="text-xl font-bold mb-4">Edit Entry</h2>
                <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    className="w-full p-3 rounded-lg bg-white/50 dark:bg-black/10 border-2 border-transparent focus:border-theme-lavender-primary focus:outline-none transition-colors h-32"
                />
                <div className="my-4">
                    <div className="flex flex-wrap gap-2">
                        {Object.values(Mood).map(m => (
                            <button key={m} type="button" onClick={() => setMood(m)} className={`px-3 py-1 text-sm rounded-full font-semibold transition-all ${mood === m ? `${MOOD_COLORS[m]} scale-110` : 'bg-black/5'}`}>
                                {m}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="flex justify-end gap-4">
                    <button onClick={onClose} className="px-4 py-2 rounded-lg bg-gray-200 font-semibold">Cancel</button>
                    <button onClick={handleSave} className="px-4 py-2 rounded-lg bg-theme-lavender-primary text-white font-semibold">Save</button>
                </div>
            </div>
        </div>
    );
};


const DiaryView: React.FC = () => {
    const { diaryEntries, addDiaryEntry, updateDiaryEntry, deleteDiaryEntry, theme } = useAppContext();
    const [text, setText] = useState('');
    const [selectedMood, setSelectedMood] = useState<Mood>(Mood.Calm);
    const [imageFile, setImageFile] = useState<string | undefined>();
    const [audioFile, setAudioFile] = useState<string | undefined>();
    const [editingEntry, setEditingEntry] = useState<DiaryEntry | null>(null);

    const navigate = useNavigate();
    const imageInputRef = useRef<HTMLInputElement>(null);
    const audioInputRef = useRef<HTMLInputElement>(null);

    const themeClasses = {
        pink: { border: 'focus:border-theme-pink-primary', button: 'bg-theme-pink-primary text-white' },
        blue: { border: 'focus:border-theme-blue-primary', button: 'bg-theme-blue-primary text-white' },
        lavender: { border: 'focus:border-theme-lavender-primary', button: 'bg-theme-lavender-primary text-white' },
        mint: { border: 'focus:border-theme-mint-primary', button: 'bg-theme-mint-primary text-white' },
    }[theme];

    const fileToBase64 = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = error => reject(error);
        });
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'audio') => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const base64 = await fileToBase64(file);
            if (type === 'image') setImageFile(base64);
            if (type === 'audio') setAudioFile(base64);
        }
    };
    
    const clearForm = () => {
        setText('');
        setSelectedMood(Mood.Calm);
        setImageFile(undefined);
        setAudioFile(undefined);
        if(imageInputRef.current) imageInputRef.current.value = "";
        if(audioInputRef.current) audioInputRef.current.value = "";
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!text.trim()) return;
        addDiaryEntry({ text, mood: selectedMood, imageUrl: imageFile, audioUrl: audioFile });
        clearForm();
    };

    return (
        <div className="flex flex-col h-full animate-fade-in">
            <header className="flex items-center mb-6">
                <button onClick={() => navigate('/')} className="mr-4 p-2 rounded-full hover:bg-black/10">&larr;</button>
                <h1 className="text-2xl font-bold">Digital Diary</h1>
            </header>

            <form onSubmit={handleSubmit} className="mb-6">
                <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="How are you feeling today?" className={`w-full p-3 rounded-lg bg-white/50 dark:bg-black/10 border-2 border-transparent ${themeClasses.border} focus:outline-none transition-colors h-28`} />
                <div className="my-4"><p className="font-semibold mb-2">Tag your mood:</p><div className="flex flex-wrap gap-2">{Object.values(Mood).map(mood => (<button key={mood} type="button" onClick={() => setSelectedMood(mood)} className={`px-3 py-1 text-sm rounded-full font-semibold transition-all ${selectedMood === mood ? `${MOOD_COLORS[mood]} scale-110` : 'bg-black/5'}`}>{mood}</button>))}</div></div>
                <div className="flex gap-4 mb-4">
                    <label className="flex-1 p-2 text-center rounded-lg bg-black/5 cursor-pointer hover:bg-black/10">{imageFile ? "Image Added" : "Add Image"} <input type="file" accept="image/*" ref={imageInputRef} className="hidden" onChange={(e) => handleFileChange(e, 'image')} /></label>
                    <label className="flex-1 p-2 text-center rounded-lg bg-black/5 cursor-pointer hover:bg-black/10">{audioFile ? "Audio Added" : "Add Voice Note"} <input type="file" accept="audio/*" ref={audioInputRef} className="hidden" onChange={(e) => handleFileChange(e, 'audio')} /></label>
                </div>
                <button type="submit" className={`w-full p-3 rounded-lg font-bold transition-colors ${themeClasses.button}`}>Add Entry</button>
            </form>

            <main className="flex-1 overflow-y-auto space-y-4 pr-2">
                <h2 className="text-xl font-bold">Past Entries</h2>
                {diaryEntries.length === 0 ? <p className="opacity-70 text-center mt-8">Your diary is empty. Write your first entry!</p> : diaryEntries.map(entry => (
                    <div key={entry.id} className="bg-white/50 dark:bg-black/10 p-4 rounded-lg animate-slide-in-up">
                        <div className="flex justify-between items-start mb-2">
                            <div>
                                <p className="text-sm font-semibold opacity-70">{new Date(entry.date).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</p>
                                <span className={`px-3 py-1 mt-1 inline-block text-xs rounded-full font-bold ${MOOD_COLORS[entry.mood]}`}>{entry.mood}</span>
                            </div>
                            <div className="flex gap-2">
                                <button onClick={() => setEditingEntry(entry)} className="p-2 hover:bg-black/10 rounded-full"><EditIcon className="w-4 h-4" /></button>
                                <button onClick={() => deleteDiaryEntry(entry.id)} className="p-2 hover:bg-black/10 rounded-full"><TrashIcon className="w-4 h-4 text-red-500" /></button>
                            </div>
                        </div>
                        <p className="whitespace-pre-wrap">{entry.text}</p>
                        {entry.imageUrl && <img src={entry.imageUrl} alt="Diary entry" className="mt-2 rounded-lg max-h-48 w-auto"/>}
                        {entry.audioUrl && <audio controls src={entry.audioUrl} className="mt-2 w-full"></audio>}
                    </div>
                ))}
            </main>
            {editingEntry && <EditDiaryEntryModal entry={editingEntry} isOpen={!!editingEntry} onClose={() => setEditingEntry(null)} onSave={updateDiaryEntry} />}
        </div>
    );
};

export default DiaryView;