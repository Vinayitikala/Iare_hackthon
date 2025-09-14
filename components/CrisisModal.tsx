
import React from 'react';
import { useAppContext } from '../hooks/useAppContext';
import { useNavigate } from 'react-router-dom';
import MoonIcon from './icons/MoonIcon';

interface CrisisModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const CrisisModal: React.FC<CrisisModalProps> = ({ isOpen, onClose }) => {
    const { userProfile } = useAppContext();
    const navigate = useNavigate();
    
    if (!isOpen) return null;

    const handleGoToBedtime = () => {
        onClose();
        navigate('/bedtime');
    };

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 animate-fade-in" onClick={onClose}>
            <div className="bg-theme-pink-bg text-theme-pink-text p-6 rounded-2xl shadow-2xl max-w-sm mx-4 text-center transform transition-transform animate-slide-in-up" onClick={e => e.stopPropagation()}>
                <div className="mx-auto w-16 h-16 bg-theme-pink-primary text-white flex items-center justify-center rounded-full mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2z"/><path d="m12 16.5-4-4"/><path d="m16 16.5-4-4"/><path d="m12 8 .01 0"/></svg>
                </div>
                <h2 className="text-2xl font-bold mb-2">It sounds like you're going through a lot.</h2>
                <p className="mb-6">Please know that you're not alone and help is available. Talking to someone can make a difference.</p>
                <div className="space-y-3">
                    <h3 className="font-bold">Immediate Help</h3>
                    <a href="tel:988" className="block w-full p-4 bg-theme-pink-primary text-white rounded-lg font-semibold">Call or Text 988 (Crisis & Suicide Lifeline)</a>
                    
                    {userProfile && userProfile.trustedContacts.length > 0 && (
                        <div className="pt-4">
                            <h3 className="font-bold">Your Support Circle</h3>
                            {userProfile.trustedContacts.map(contact => (
                                <p key={contact.id} className="mt-1">{contact.nickname || contact.name}</p>
                            ))}
                        </div>
                    )}

                    <div className="pt-4">
                        <button 
                            onClick={handleGoToBedtime}
                            className="w-full p-3 bg-theme-pink-accent/80 text-theme-pink-text rounded-lg font-semibold flex items-center justify-center gap-2"
                        >
                            <MoonIcon className="w-5 h-5"/>
                            Enter Calm-down Scene
                        </button>
                    </div>
                </div>
                <button onClick={onClose} className="mt-6 text-sm font-semibold opacity-70 hover:opacity-100">Close</button>
            </div>
        </div>
    );
};

export default CrisisModal;