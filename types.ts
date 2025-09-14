export enum Theme {
    Pink = 'pink',
    Blue = 'blue',
    Lavender = 'lavender',
    Mint = 'mint',
}

export enum AvatarId {
    GirlBot = 'GirlBot',
    BoyBot = 'BoyBot',
    NonBinaryBot = 'NonBinaryBot',
    AnimalBot = 'AnimalBot',
    FantasyBot = 'FantasyBot',
    Custom = 'Custom',
}

export enum ManualEmotion {
    Default = 'Default',
    Happy = 'Happy',
    Neutral = 'Neutral',
    Sad = 'Sad',
    Angry = 'Angry',
    Affectionate = 'Affectionate',
}

export enum VoiceTone {
    Default = 'Default',
    Soft = 'Soft',
    Normal = 'Normal',
    Cheerful = 'Cheerful',
    Calm = 'Calm',
    Empathetic = 'Empathetic',
}

export interface TrustedContact {
    id: string;
    name: string;
    nickname: string;
}

export interface RewardEvent {
    id: string;
    date: string; // ISO string
    points: number;
    activity: string;
}

export interface UserProfile {
    // Auth & Base Info
    name: string;
    email: string;
    password?: string;
    pronouns: string;

    // From Register
    gender: string;
    age: string;
    occupation: string;
    
    // NEW Friend Persona fields
    friendName: string;
    friendRelationship: string;
    friendTone: string;
    friendPetName: string;
    friendInsideJokes: string;
    friendMemories: string;
    friendComfortPhrases: string;
    friendVoiceStyle: string;

    // Editable in Settings
    dob?: string;
    location?: string;
    chatLanguage?: string;
    voiceLanguage?: string;

    // Friend appearance
    customAvatarUrl?: string;
    customVoiceURI?: string;

    // Peer Support
    trustedContacts: TrustedContact[];
    
    // Rewards System
    selfCarePoints: number;
    lastActivityDate?: string; // ISO date string
    dailyStreak: number;
    
    // Feature Settings
    bedtimeSettings: {
        enabled: boolean;
        time: string; // e.g., "22:00"
    };
    moodCheckinSettings: {
        enabled: boolean;
        interval: 3 | 6 | 12; // hours
    };
    manualEmotion: ManualEmotion;
    voiceTone: VoiceTone;
}


export interface ChatMessage {
    id: string;
    text: string;
    sender: 'user' | 'ai';
    timestamp: Date;
    voiceTone?: VoiceTone;
}

export enum Mood {
    Happy = 'Happy',
    Sad = 'Sad',
    Anxious = 'Anxious',
    Calm = 'Calm',
    Angry = 'Angry',
    Excited = 'Excited',
}

export interface DiaryEntry {
    id: string;
    date: Date;
    text: string;
    mood: Mood;
    imageUrl?: string; // base64 string
    audioUrl?: string; // base64 string
}

export interface CopingCard {
    title: string;
    description: string;
    icon: string;
}

export interface EmojiGameScore {
    id: string;
    date: Date;
    emoji: string;
    score: number;
}