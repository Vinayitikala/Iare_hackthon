
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAppContext } from '../hooks/useAppContext';
import { Theme, AvatarId, UserProfile, TrustedContact, ManualEmotion, VoiceTone } from '../types';
import { AVATARS } from '../constants';
import TrashIcon from './icons/TrashIcon';

const SettingsView: React.FC = () => {
    const { 
        theme, setTheme, avatar, setAvatar, userProfile, updateUserProfile, 
        logout, changePassword, addTrustedContact, removeTrustedContact 
    } = useAppContext();
    const navigate = useNavigate();
    const location = useLocation();
    const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
    const [selectedVoice, setSelectedVoice] = useState(userProfile?.customVoiceURI || '');
    const avatarInputRef = useRef<HTMLInputElement>(null);
    const peerSupportRef = useRef<HTMLDivElement>(null);
    
    const [newContact, setNewContact] = useState({ name: '', nickname: '' });

    const [editData, setEditData] = useState<Partial<UserProfile>>({
        name: userProfile?.name || '',
        pronouns: userProfile?.pronouns || '',
        dob: userProfile?.dob || '',
        gender: userProfile?.gender || '',
        location: userProfile?.location || '',
        chatLanguage: userProfile?.chatLanguage || 'en-US',
        voiceLanguage: userProfile?.voiceLanguage || 'en-US',
        bedtimeSettings: userProfile?.bedtimeSettings || { enabled: true, time: "22:00" },
        moodCheckinSettings: userProfile?.moodCheckinSettings || { enabled: true, interval: 3 },
        manualEmotion: userProfile?.manualEmotion || ManualEmotion.Default,
        voiceTone: userProfile?.voiceTone || VoiceTone.Default,
        friendName: userProfile?.friendName || '',
        friendRelationship: userProfile?.friendRelationship || '',
        friendTone: userProfile?.friendTone || '',
        friendPetName: userProfile?.friendPetName || '',
        friendInsideJokes: userProfile?.friendInsideJokes || '',
        friendMemories: userProfile?.friendMemories || '',
        friendComfortPhrases: userProfile?.friendComfortPhrases || '',
        friendVoiceStyle: userProfile?.friendVoiceStyle || '',
    });

    const [passwordData, setPasswordData] = useState({ current: '', newPass: '', confirmPass: '' });
    
    useEffect(() => {
        const state = location.state as { scrollTo?: string };
        if(state?.scrollTo === 'peer-support') {
            peerSupportRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
    }, [location.state]);

    useEffect(() => {
        const loadVoices = () => {
            const systemVoices = window.speechSynthesis.getVoices();
            if (systemVoices.length > 0) {
                const langCode = editData.voiceLanguage?.split('-')[0] || 'en';
                setVoices(systemVoices.filter(v => v.lang.startsWith(langCode)));
            }
        };
        loadVoices();
        if (typeof window.speechSynthesis.onvoiceschanged !== 'undefined') {
            window.speechSynthesis.onvoiceschanged = loadVoices;
        }
    }, [editData.voiceLanguage]);

    const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        setEditData({ ...editData, [e.target.name]: e.target.value });
    };

    const handleNestedChange = (field: 'bedtimeSettings' | 'moodCheckinSettings', key: string, value: any) => {
        setEditData(prev => ({
            ...prev,
            [field]: { ...(prev as any)[field], [key]: value }
        }));
    };
    
    const handlePasswordInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
    };

    const handleProfileSave = () => {
        const finalData = { ...editData, customVoiceURI: selectedVoice };
        updateUserProfile(finalData);
        alert('Settings updated!');
    };
    
    const handlePasswordUpdate = () => {
        if (passwordData.newPass !== passwordData.confirmPass) {
            alert("New passwords do not match."); return;
        }
        if (!passwordData.current || !passwordData.newPass) {
            alert("Please fill in all password fields."); return;
        }
        const success = changePassword(passwordData.current, passwordData.newPass);
        if (success) {
            alert("Password updated successfully!");
            setPasswordData({ current: '', newPass: '', confirmPass: '' });
        } else {
            alert("Incorrect current password.");
        }
    };

    const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (event) => {
                updateUserProfile({ customAvatarUrl: event.target?.result as string });
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };
    
    const handleVoiceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const uri = e.target.value;
        setSelectedVoice(uri);
    };

    const handleAddContact = () => {
        if (newContact.name.trim() && newContact.nickname.trim()) {
            addTrustedContact(newContact);
            setNewContact({ name: '', nickname: '' });
        } else {
            alert("Please provide both a name and a nickname.");
        }
    };

    const handleLogout = () => {
        if (window.confirm("Are you sure you want to log out? All your data on this device will be cleared.")) {
            logout();
            navigate('/auth', { replace: true });
        }
    };

    const handleAccountDelete = () => {
        if (window.confirm("ARE YOU ABSOLUTELY SURE? This action is irreversible and will permanently delete your account and all data.")) {
            if (window.prompt("To confirm, please type 'DELETE' below:") === 'DELETE') {
                 logout(); 
                 alert("Account deleted successfully.");
                 navigate('/auth', { replace: true });
            } else {
                alert("Deletion cancelled.");
            }
        }
    };

    const formInputClasses = "p-2 rounded-md bg-white/80 border-2 border-transparent focus:outline-none focus:border-theme-lavender-primary w-full";
    const labelClasses = "text-sm font-semibold mb-1 block";

    return (
        <div className="flex flex-col h-full animate-fade-in">
            <header className="flex items-center mb-6">
                <button onClick={() => navigate('/')} className="mr-4 p-2 rounded-full hover:bg-black/10">&larr;</button>
                <h1 className="text-2xl font-bold">Settings</h1>
            </header>

            <main className="flex-1 overflow-y-auto space-y-8 pr-2 pb-4">
                
                <section>
                    <h2 className="text-xl font-bold mb-4">User Profile</h2>
                    <div className="bg-white/50 p-4 rounded-lg space-y-3">
                        <div className="flex flex-col"><label className={labelClasses}>Name</label><input type="text" name="name" value={editData.name} onChange={handleProfileChange} className={formInputClasses}/></div>
                        <div className="flex flex-col"><label className={labelClasses}>Pronouns</label><input type="text" name="pronouns" value={editData.pronouns} onChange={handleProfileChange} className={formInputClasses}/></div>
                        <div className="flex flex-col"><label className={labelClasses}>Date of Birth</label><input type="date" name="dob" value={editData.dob} onChange={handleProfileChange} className={formInputClasses}/></div>
                        <div className="flex flex-col"><label className={labelClasses}>Gender</label><input type="text" name="gender" value={editData.gender} onChange={handleProfileChange} className={formInputClasses}/></div>
                        <div className="flex flex-col"><label className={labelClasses}>Location</label><input type="text" name="location" value={editData.location} onChange={handleProfileChange} className={formInputClasses}/></div>
                    </div>
                </section>
                
                <section>
                    <h2 className="text-xl font-bold mb-4">Friend Persona</h2>
                     <div className="bg-white/50 p-4 rounded-lg space-y-3">
                        <div className="flex flex-col"><label className={labelClasses}>Friend's Name</label><input type="text" name="friendName" value={editData.friendName} onChange={handleProfileChange} className={formInputClasses}/></div>
                        <div className="flex flex-col"><label className={labelClasses}>Your Relationship</label><input type="text" name="friendRelationship" value={editData.friendRelationship} onChange={handleProfileChange} className={formInputClasses}/></div>
                        <div className="flex flex-col"><label className={labelClasses}>Tone & Personality</label><textarea name="friendTone" value={editData.friendTone} onChange={handleProfileChange} className={`${formInputClasses} h-24`}/></div>
                        <div className="flex flex-col"><label className={labelClasses}>Nickname for You</label><input type="text" name="friendPetName" value={editData.friendPetName} onChange={handleProfileChange} className={formInputClasses}/></div>
                        <div className="flex flex-col"><label className={labelClasses}>Shared Memories</label><textarea name="friendMemories" value={editData.friendMemories} onChange={handleProfileChange} className={`${formInputClasses} h-24`}/></div>
                        <div className="flex flex-col"><label className={labelClasses}>Inside Jokes / Common Phrases</label><textarea name="friendInsideJokes" value={editData.friendInsideJokes} onChange={handleProfileChange} className={`${formInputClasses} h-24`}/></div>
                        <div className="flex flex-col"><label className={labelClasses}>Comforting Phrases</label><textarea name="friendComfortPhrases" value={editData.friendComfortPhrases} onChange={handleProfileChange} className={`${formInputClasses} h-24`}/></div>
                        <div className="flex flex-col"><label className={labelClasses}>Voice Style Description</label><input type="text" name="friendVoiceStyle" value={editData.friendVoiceStyle} onChange={handleProfileChange} className={formInputClasses}/></div>
                    </div>
                </section>

                <section>
                    <h2 className="text-xl font-bold mb-4">Appearance & Voice</h2>
                    <div className="bg-white/50 p-4 rounded-lg space-y-4">
                        <div>
                            <label className={labelClasses}>Avatar</label>
                            <div className="grid grid-cols-4 gap-4">
                                {Object.keys(AVATARS).filter(key => key !== AvatarId.Custom).map(key => (
                                    <button key={key} onClick={() => setAvatar(key as AvatarId)} className={`relative rounded-full transition-all ${avatar.id === key ? 'ring-4 ring-offset-2 ring-theme-lavender-primary' : ''}`}>
                                        <img src={AVATARS[key as AvatarId].path} alt={AVATARS[key as AvatarId].name} className="w-16 h-16 rounded-full object-cover" />
                                    </button>
                                ))}
                                <button onClick={() => avatarInputRef.current?.click()} className={`relative rounded-full transition-all w-16 h-16 bg-gray-200 flex items-center justify-center ${avatar.id === AvatarId.Custom ? 'ring-4 ring-offset-2 ring-theme-lavender-primary' : ''}`}>
                                    {userProfile?.customAvatarUrl ? <img src={userProfile.customAvatarUrl} alt="Custom Avatar" className="w-full h-full rounded-full object-cover"/> : <span className="text-2xl">➕</span>}
                                </button>
                                <input type="file" ref={avatarInputRef} onChange={handleAvatarUpload} accept="image/*" className="hidden" />
                            </div>
                        </div>
                        <div>
                           <label className={labelClasses}>Voice Language</label>
                            <select name="voiceLanguage" value={editData.voiceLanguage} onChange={handleProfileChange} className={formInputClasses}>
                                <option value="en-US">English (US)</option>
                                <option value="en-GB">English (UK)</option>
                                <option value="en-IN">English (India)</option>
                                <option value="hi-IN">Hindi</option>
                                <option value="te-IN">Telugu</option>
                            </select>
                        </div>
                        <div>
                            <label className={labelClasses}>Friend Voice</label>
                            <select value={selectedVoice} onChange={handleVoiceChange} className={formInputClasses} disabled={voices.length === 0}>
                                <option value="">Browser Default</option>
                                {voices.map(voice => (
                                    <option key={voice.voiceURI} value={voice.voiceURI}>{voice.name} ({voice.lang})</option>
                                ))}
                            </select>
                            {voices.length === 0 && <p className="text-xs mt-1 opacity-70">No voices available for selected language. Try changing the language or use the default.</p>}
                        </div>
                    </div>
                </section>

                <section>
                    <h2 className="text-xl font-bold mb-4">App Settings</h2>
                    <div className="bg-white/50 p-4 rounded-lg space-y-4">
                        <div>
                            <label className={labelClasses}>Theme</label>
                            <div className="grid grid-cols-4 gap-2">
                                {Object.values(Theme).map(t => (
                                    <button key={t} onClick={() => setTheme(t)} className={`p-3 rounded-lg capitalize font-semibold transition-all ${theme === t ? 'ring-2 ring-offset-2 ring-current' : ''} ${t === 'pink' ? 'bg-theme-pink-primary text-white' : t === 'blue' ? 'bg-theme-blue-primary text-white' : t === 'lavender' ? 'bg-theme-lavender-primary text-white' : 'bg-theme-mint-primary text-white'}`}>{t}</button>
                                ))}
                            </div>
                        </div>
                        <div className="flex items-center justify-between">
                            <label className={labelClasses}>Enable Bedtime Mode</label>
                            <input type="checkbox" checked={editData.bedtimeSettings?.enabled} onChange={(e) => handleNestedChange('bedtimeSettings', 'enabled', e.target.checked)} className="h-6 w-6 rounded"/>
                        </div>
                        {editData.bedtimeSettings?.enabled && (
                             <div className="flex flex-col"><label className={labelClasses}>Bedtime</label><input type="time" value={editData.bedtimeSettings.time} onChange={(e) => handleNestedChange('bedtimeSettings', 'time', e.target.value)} className={formInputClasses}/></div>
                        )}
                         <div className="flex items-center justify-between">
                            <label className={labelClasses}>Enable Mood Check-ins</label>
                            <input type="checkbox" checked={editData.moodCheckinSettings?.enabled} onChange={(e) => handleNestedChange('moodCheckinSettings', 'enabled', e.target.checked)} className="h-6 w-6 rounded"/>
                        </div>
                         {editData.moodCheckinSettings?.enabled && (
                             <div className="flex flex-col"><label className={labelClasses}>Check-in Frequency</label><select value={editData.moodCheckinSettings.interval} onChange={(e) => handleNestedChange('moodCheckinSettings', 'interval', parseInt(e.target.value))} className={formInputClasses}>
                                <option value={3}>Every 3 Hours</option>
                                <option value={6}>Every 6 Hours</option>
                                <option value={12}>Every 12 Hours</option>
                            </select></div>
                        )}
                    </div>
                </section>
                
                 <section>
                    <h2 className="text-xl font-bold mb-4">Chat Settings</h2>
                    <div className="bg-white/50 p-4 rounded-lg space-y-3">
                         <div className="flex flex-col"><label className={labelClasses}>Set Manual Friend Emotion</label><select name="manualEmotion" value={editData.manualEmotion} onChange={handleProfileChange} className={formInputClasses}>
                            {Object.values(ManualEmotion).map(e => <option key={e} value={e}>{e}</option>)}
                        </select></div>
                         <div className="flex flex-col"><label className={labelClasses}>Set Manual Voice Tone</label><select name="voiceTone" value={editData.voiceTone} onChange={handleProfileChange} className={formInputClasses}>
                            {Object.values(VoiceTone).map(t => <option key={t} value={t}>{t}</option>)}
                        </select></div>
                    </div>
                </section>

                <section ref={peerSupportRef}>
                    <h2 className="text-xl font-bold mb-4">Peer Support Circle</h2>
                    <div className="bg-white/50 p-4 rounded-lg space-y-4">
                        <p className="text-sm opacity-70">Add trusted contacts who can be shown as a resource in a crisis. This information is stored only on your device.</p>
                        {userProfile?.trustedContacts.map(contact => (
                            <div key={contact.id} className="flex justify-between items-center bg-white/50 p-2 rounded-md">
                                <span>{contact.name} ({contact.nickname})</span>
                                <button onClick={() => removeTrustedContact(contact.id)}><TrashIcon className="w-5 h-5 text-red-500"/></button>
                            </div>
                        ))}
                        <div className="flex gap-2">
                             <input type="text" placeholder="Name" value={newContact.name} onChange={e => setNewContact({...newContact, name: e.target.value})} className={formInputClasses}/>
                             <input type="text" placeholder="Nickname" value={newContact.nickname} onChange={e => setNewContact({...newContact, nickname: e.target.value})} className={formInputClasses}/>
                        </div>
                        <button onClick={handleAddContact} className="w-full p-2 rounded-lg bg-theme-lavender-accent font-semibold">Add Contact</button>
                    </div>
                </section>

                <section>
                    <h2 className="text-xl font-bold mb-4">Security</h2>
                    <div className="bg-white/50 p-4 rounded-lg space-y-3">
                        <div className="flex flex-col"><label className={labelClasses}>Current Password</label><input type="password" name="current" value={passwordData.current} onChange={handlePasswordInputChange} className={formInputClasses}/></div>
                        <div className="flex flex-col"><label className={labelClasses}>New Password</label><input type="password" name="newPass" value={passwordData.newPass} onChange={handlePasswordInputChange} className={formInputClasses}/></div>
                        <div className="flex flex-col"><label className={labelClasses}>Confirm New Password</label><input type="password" name="confirmPass" value={passwordData.confirmPass} onChange={handlePasswordInputChange} className={formInputClasses}/></div>
                        <button onClick={handlePasswordUpdate} className="w-full p-2 rounded-lg bg-theme-lavender-accent font-semibold">Update Password</button>
                    </div>
                </section>

                <button onClick={handleProfileSave} className="w-full p-4 rounded-lg bg-green-500 text-white font-bold text-lg mt-8">
                    Save All Changes
                </button>

                <div className="mt-8 pt-8 border-t-2 border-red-500/20 text-center space-y-4">
                    <button onClick={handleLogout} className="w-full p-3 rounded-lg bg-red-500/20 text-red-700 font-semibold">
                        Log Out
                    </button>
                     <button onClick={handleAccountDelete} className="w-full p-3 rounded-lg bg-red-600 text-white font-semibold">
                        Delete Account
                    </button>
                    <p className="text-xs opacity-60">Logging out or deleting your account will remove all data from this device. This action cannot be undone.</p>
                </div>
            </main>
        </div>
    );
};

export default SettingsView;

