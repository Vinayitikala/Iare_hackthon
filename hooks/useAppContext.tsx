
import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { Theme, UserProfile, AvatarId, DiaryEntry, EmojiGameScore, TrustedContact, ManualEmotion, VoiceTone, Mood, RewardEvent } from '../types';
import { AVATARS, REWARD_CONFIG } from '../constants';
import { initializeChat } from '../services/geminiService';

type RegisterDetails = Pick<UserProfile, 'name' | 'email' | 'password' | 'pronouns' | 'gender' | 'age' | 'occupation'>;
type RewardReason = keyof typeof REWARD_CONFIG;

interface AppContextType {
    isAppReady: boolean;
    isLoggedIn: boolean;
    theme: Theme;
    setTheme: (theme: Theme) => void;
    userProfile: UserProfile | null;
    onboardingComplete: boolean;
    registerUser: (details: RegisterDetails) => void;
    completeOnboarding: (personaData: Partial<UserProfile>, theme: Theme) => void;
    updateUserProfile: (updates: Partial<UserProfile>) => void;
    avatar: { id: AvatarId | 'Custom'; path: string };
    setAvatar: (avatarId: AvatarId) => void;
    diaryEntries: DiaryEntry[];
    addDiaryEntry: (entry: Omit<DiaryEntry, 'id' | 'date'>, isMoodCheckin?: boolean) => void;
    updateDiaryEntry: (id: string, updatedData: Partial<Omit<DiaryEntry, 'id' | 'date'>>) => void;
    deleteDiaryEntry: (id: string) => void;
    emojiGameScores: EmojiGameScore[];
    addEmojiGameScore: (scoreData: Omit<EmojiGameScore, 'id' | 'date'>) => void;
    login: (email: string, password: string) => boolean;
    logout: () => void;
    changePassword: (current: string, newPass: string) => boolean;
    addTrustedContact: (contact: Omit<TrustedContact, 'id'>) => void;
    removeTrustedContact: (id: string) => void;
    grantReward: (reason: RewardReason) => void;
    rewardHistory: RewardEvent[];
    reward: { points: number, activity: string } | null;
    clearReward: () => void;
    showMoodCheckin: boolean;
    setShowMoodCheckin: (show: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [isAppReady, setIsAppReady] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => localStorage.getItem('isLoggedIn') === 'true');
    
    const [userProfile, setUserProfile] = useState<UserProfile | null>(() => {
        const savedProfile = localStorage.getItem('userProfile');
        return savedProfile ? JSON.parse(savedProfile) : null;
    });
    const [onboardingComplete, setOnboardingComplete] = useState<boolean>(() => localStorage.getItem('onboardingComplete') === 'true');
    
    const [theme, setThemeState] = useState<Theme>(() => (localStorage.getItem('appTheme') as Theme) || Theme.Lavender);
    const [avatar, setAvatarState] = useState(() => {
        const savedAvatarId = (localStorage.getItem('avatarId') as AvatarId) || AvatarId.GirlBot;
        const savedProfile = localStorage.getItem('userProfile');
        const profile = savedProfile ? JSON.parse(savedProfile) : null;
        if (savedAvatarId === AvatarId.Custom && profile?.customAvatarUrl) {
            return { id: AvatarId.Custom, path: profile.customAvatarUrl };
        }
        return { id: savedAvatarId, path: AVATARS[savedAvatarId].path };
    });
    const [diaryEntries, setDiaryEntries] = useState<DiaryEntry[]>(() => {
        const savedEntries = localStorage.getItem('diaryEntries');
        return savedEntries ? JSON.parse(savedEntries).map((e: DiaryEntry) => ({...e, date: new Date(e.date)})) : [];
    });
    const [emojiGameScores, setEmojiGameScores] = useState<EmojiGameScore[]>(() => {
        const savedScores = localStorage.getItem('emojiGameScores');
        return savedScores ? JSON.parse(savedScores).map((s: EmojiGameScore) => ({...s, date: new Date(s.date)})) : [];
    });
    
    const [rewardHistory, setRewardHistory] = useState<RewardEvent[]>(() => {
        const savedHistory = localStorage.getItem('rewardHistory');
        return savedHistory ? JSON.parse(savedHistory) : [];
    });
    
    const [reward, setReward] = useState<{ points: number, activity: string } | null>(null);
    const [showMoodCheckin, setShowMoodCheckin] = useState<boolean>(false);

    useEffect(() => {
        const timer = setTimeout(() => setIsAppReady(true), 2500); // Simulate loading time for splash
        return () => clearTimeout(timer);
    }, []);

    const saveUserProfile = useCallback((profile: UserProfile | null) => {
        setUserProfile(profile);
        if (profile) {
            localStorage.setItem('userProfile', JSON.stringify(profile));
        } else {
            localStorage.removeItem('userProfile');
        }
    }, []);

    useEffect(() => {
        if (isLoggedIn && onboardingComplete && userProfile) {
            initializeChat(
                process.env.API_KEY || '', 
                userProfile
            );
        }
    }, [isLoggedIn, onboardingComplete, userProfile]);

    const registerUser = (details: RegisterDetails) => {
        const newProfile: UserProfile = {
            ...details,
            friendName: '',
            friendRelationship: '',
            friendTone: '',
            friendPetName: '',
            friendInsideJokes: '',
            friendMemories: '',
            friendComfortPhrases: '',
            friendVoiceStyle: '',
            trustedContacts: [],
            selfCarePoints: 0,
            dailyStreak: 0,
            bedtimeSettings: { enabled: true, time: "22:00" },
            moodCheckinSettings: { enabled: true, interval: 3 },
            manualEmotion: ManualEmotion.Default,
            voiceTone: VoiceTone.Default,
        };
        saveUserProfile(newProfile);
        setOnboardingComplete(false);
        localStorage.setItem('onboardingComplete', 'false');
    };

    const completeOnboarding = (personaData: Partial<UserProfile>, chosenTheme: Theme) => {
        if (userProfile) {
            const updatedProfile = { ...userProfile, ...personaData };
            updateUserProfile(updatedProfile);
            setTheme(chosenTheme);
            setOnboardingComplete(true);
            localStorage.setItem('onboardingComplete', 'true');
            setIsLoggedIn(true);
            localStorage.setItem('isLoggedIn', 'true');
        }
    };

    const updateUserProfile = useCallback((updates: Partial<UserProfile>) => {
        if(userProfile) {
            const newProfile = { ...userProfile, ...updates };
            saveUserProfile(newProfile);
            if(updates.customAvatarUrl) {
                 setAvatarState({ id: AvatarId.Custom, path: updates.customAvatarUrl });
                 localStorage.setItem('avatarId', AvatarId.Custom);
            }
        }
    }, [userProfile, saveUserProfile]);

    const setTheme = (newTheme: Theme) => {
        setThemeState(newTheme);
        localStorage.setItem('appTheme', newTheme);
    };
    
    const setAvatar = (avatarId: AvatarId) => {
        if (avatarId === AvatarId.Custom && userProfile?.customAvatarUrl) {
            setAvatarState({ id: AvatarId.Custom, path: userProfile.customAvatarUrl });
        } else {
            setAvatarState({ id: avatarId, path: AVATARS[avatarId].path });
        }
        localStorage.setItem('avatarId', avatarId);
    };
    
    const saveDiaryEntries = (entries: DiaryEntry[]) => {
        setDiaryEntries(entries);
        localStorage.setItem('diaryEntries', JSON.stringify(entries));
    }
    
    const saveRewardHistory = (history: RewardEvent[]) => {
        setRewardHistory(history);
        localStorage.setItem('rewardHistory', JSON.stringify(history));
    };
    
    const grantReward = useCallback((reason: RewardReason) => {
        if (!userProfile) return;
        
        const rewardConfig = REWARD_CONFIG[reason];
        const points = rewardConfig.points;
        const today = new Date().toISOString().split('T')[0];
        const lastDate = userProfile.lastActivityDate;
        
        let newStreak = userProfile.dailyStreak;
        if (lastDate !== today) {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            
            if (lastDate === yesterday.toISOString().split('T')[0]) {
                newStreak++; // Continue streak
            } else {
                newStreak = 1; // Reset streak
            }
        }

        updateUserProfile({
            selfCarePoints: userProfile.selfCarePoints + points,
            dailyStreak: newStreak,
            lastActivityDate: today,
        });
        
        const newEvent: RewardEvent = {
            id: new Date().toISOString(),
            date: new Date().toISOString(),
            points: points,
            activity: rewardConfig.activity
        };
        saveRewardHistory([newEvent, ...rewardHistory]);

        setReward(rewardConfig);
    }, [userProfile, updateUserProfile, rewardHistory]);

    const addDiaryEntry = useCallback((entry: Omit<DiaryEntry, 'id' | 'date'>, isMoodCheckin: boolean = false) => {
        const newEntry: DiaryEntry = {
            ...entry,
            id: new Date().toISOString(),
            date: new Date()
        };
        const today = new Date().toDateString();
        const hasLoggedToday = diaryEntries.some(e => new Date(e.date).toDateString() === today);

        saveDiaryEntries([newEntry, ...diaryEntries]);
        
        if (isMoodCheckin) {
            grantReward('MOOD_CHECKIN');
        } else if (!hasLoggedToday) {
            grantReward('DIARY_ENTRY');
        }
    }, [diaryEntries, grantReward]);

    const updateDiaryEntry = (id: string, updatedData: Partial<Omit<DiaryEntry, 'id' | 'date'>>) => {
        const updatedEntries = diaryEntries.map(entry => 
            entry.id === id ? { ...entry, ...updatedData } : entry
        );
        saveDiaryEntries(updatedEntries);
    };

    const deleteDiaryEntry = (id: string) => {
        saveDiaryEntries(diaryEntries.filter(entry => entry.id !== id));
    };
    
    const saveEmojiGameScores = (scores: EmojiGameScore[]) => {
        setEmojiGameScores(scores);
        localStorage.setItem('emojiGameScores', JSON.stringify(scores));
    };

    const addEmojiGameScore = useCallback((scoreData: Omit<EmojiGameScore, 'id' | 'date'>) => {
        const newScore: EmojiGameScore = {
            ...scoreData,
            id: new Date().toISOString(),
            date: new Date()
        };
        saveEmojiGameScores([newScore, ...emojiGameScores]);
        
        if (scoreData.score >= 90) {
            grantReward('EMOJI_GAME_HIGH');
        } else if (scoreData.score >= 75) {
            grantReward('EMOJI_GAME_LOW');
        }
    }, [emojiGameScores, grantReward]);
    
    const login = (email: string, password: string): boolean => {
        const savedProfile = localStorage.getItem('userProfile');
        if (savedProfile) {
            const profile: UserProfile = JSON.parse(savedProfile);
            if (profile.email.toLowerCase() === email.toLowerCase() && profile.password === password) {
                setIsLoggedIn(true);
                localStorage.setItem('isLoggedIn', 'true');
                return true;
            }
        }
        return false;
    };

    const changePassword = (current: string, newPass: string): boolean => {
        if (userProfile && userProfile.password === current) {
            updateUserProfile({ password: newPass });
            return true;
        }
        return false;
    };

    const logout = () => {
        // Clear all user-related data from local storage
        localStorage.removeItem('userProfile');
        localStorage.removeItem('onboardingComplete');
        localStorage.removeItem('appTheme');
        localStorage.removeItem('avatarId');
        localStorage.removeItem('diaryEntries');
        localStorage.removeItem('emojiGameScores');
        localStorage.removeItem('rewardHistory');
        localStorage.removeItem('isLoggedIn');

        // Reset all state
        setUserProfile(null);
        setOnboardingComplete(false);
        setThemeState(Theme.Lavender);
        setAvatarState({ id: AvatarId.GirlBot, path: AVATARS[AvatarId.GirlBot].path });
        setDiaryEntries([]);
        setEmojiGameScores([]);
        setRewardHistory([]);
        setIsLoggedIn(false);
    };

    const addTrustedContact = (contact: Omit<TrustedContact, 'id'>) => {
        if (userProfile) {
            const newContact = { ...contact, id: new Date().toISOString() };
            updateUserProfile({ trustedContacts: [...userProfile.trustedContacts, newContact] });
        }
    };

    const removeTrustedContact = (id: string) => {
        if (userProfile) {
            updateUserProfile({ trustedContacts: userProfile.trustedContacts.filter(c => c.id !== id) });
        }
    };
    
    const clearReward = () => setReward(null);

    return (
        <AppContext.Provider value={{ isAppReady, isLoggedIn, theme, setTheme, userProfile, onboardingComplete, registerUser, completeOnboarding, updateUserProfile, avatar, setAvatar, diaryEntries, addDiaryEntry, updateDiaryEntry, deleteDiaryEntry, emojiGameScores, addEmojiGameScore, login, logout, changePassword, addTrustedContact, removeTrustedContact, grantReward, rewardHistory, reward, clearReward, showMoodCheckin, setShowMoodCheckin }}>
            {children}
        </AppContext.Provider>
    );
};

export const useAppContext = () => {
    const context = useContext(AppContext);
    if (context === undefined) {
        throw new Error('useAppContext must be used within an AppProvider');
    }
    return context;
};