import { AvatarId, Mood, CopingCard } from './types';

export const AVATARS: { [key in AvatarId]: { name: string; path: string } } = {
    [AvatarId.GirlBot]: { name: 'Girl Bot', path: 'https://picsum.photos/seed/girlbot/400' },
    [AvatarId.BoyBot]: { name: 'Boy Bot', path: 'https://picsum.photos/seed/boybot/400' },
    [AvatarId.NonBinaryBot]: { name: 'Non-binary Bot', path: 'https://picsum.photos/seed/nbbot/400' },
    [AvatarId.AnimalBot]: { name: 'Animal Bot', path: 'https://picsum.photos/seed/animalbot/400' },
    [AvatarId.FantasyBot]: { name: 'Fantasy Bot', path: 'https://picsum.photos/seed/fantasybot/400' },
    [AvatarId.Custom]: { name: 'Custom', path: 'https://picsum.photos/seed/custom/400' },
};

export const MOOD_COLORS: { [key in Mood]: string } = {
    [Mood.Happy]: 'bg-yellow-300 text-yellow-800',
    [Mood.Sad]: 'bg-blue-300 text-blue-800',
    [Mood.Anxious]: 'bg-purple-300 text-purple-800',
    [Mood.Calm]: 'bg-green-300 text-green-800',
    [Mood.Angry]: 'bg-red-300 text-red-800',
    [Mood.Excited]: 'bg-orange-300 text-orange-800',
};

export const CRISIS_KEYWORDS = ['i want to die', 'kill myself', 'worthless', 'no reason to live', 'end it all', 'i feel empty', 'no one cares'];

export const COPING_CARDS: CopingCard[] = [
  { title: "5-4-3-2-1 Grounding", description: "Name 5 things you see, 4 you feel, 3 you hear, 2 you smell, and 1 you taste.", icon: "👂" },
  { title: "Box Breathing", description: "Inhale for 4 seconds, hold for 4, exhale for 4, and hold for 4. Repeat 5 times.", icon: "📦" },
  { title: "Positive Affirmation", description: "Say something kind to yourself, like 'I am capable and strong.'", icon: "💖" },
  { title: "Mindful Stretch", description: "Gently stretch your neck, shoulders, and back. Pay attention to how your muscles feel.", icon: "🤸" },
  { title: "Quick Gratitude", description: "Think of three things you are grateful for right now, no matter how small.", icon: "🙏" },
  { title: "Listen to a Song", description: "Put on your favorite calming or uplifting song and just listen.", icon: "🎶" },
  { title: "Describe Your Room", description: "Look around and describe 3 objects in detail, focusing on color, texture, and shape.", icon: "🛋️" },
  { title: "Mindful Sipping", description: "Prepare a warm drink and sip it slowly. Notice the temperature, taste, and smell.", icon: "☕" },
  { title: "Write It Down", description: "Spend 2 minutes writing down everything that's on your mind. Don't censor it.", icon: "✍️" },
  { title: "Clench and Release", description: "Tightly clench your fists for 5 seconds, then release. Repeat with your toes.", icon: "✊" },
];

export interface Song {
    title: string;
    artist: string;
    lang: 'en' | 'hi' | 'te';
}

export const SONGS_BY_MOOD: { [key in Mood]?: Song[] } = {
    [Mood.Calm]: [
        { title: "Weightless", artist: "Marconi Union", lang: 'en' },
        { title: "Clair de Lune", artist: "Claude Debussy", lang: 'en' },
        { title: "Oosupodu", artist: "Hemachandra", lang: 'te' },
        { title: "Kabira (Encore)", artist: "Arijit Singh, Harshdeep Kaur", lang: 'hi' },
    ],
    [Mood.Happy]: [
        { title: "Happy", artist: "Pharrell Williams", lang: 'en' },
        { title: "Good as Hell", artist: "Lizzo", lang: 'en' },
        { title: "Samajavaragamana", artist: "Sid Sriram", lang: 'te' },
        { title: "Gallan Goodiyaan", artist: "Shankar Mahadevan & others", lang: 'hi' },
    ],
    [Mood.Sad]: [
        { title: "Someone Like You", artist: "Adele", lang: 'en' },
        { title: "Fix You", artist: "Coldplay", lang: 'en' },
        { title: "Nuvvante Na Navvu", artist: "Haricharan, Sinduri", lang: 'te' },
        { title: "Channa Mereya", artist: "Arijit Singh", lang: 'hi' },
    ],
    [Mood.Anxious]: [
        { title: "Three Little Birds", artist: "Bob Marley", lang: 'en' },
        { title: "Here Comes The Sun", artist: "The Beatles", lang: 'en' },
        { title: "Ninnila", artist: "Armaan Malik", lang: 'te' },
        { title: "Love You Zindagi", artist: "Amit Trivedi, Jasleen Royal", lang: 'hi' },
    ],
    [Mood.Angry]: [
        { title: "Killing in the Name", artist: "Rage Against The Machine", lang: 'en' },
        { title: "Break Stuff", artist: "Limp Bizkit", lang: 'en' },
        { title: "Sadda Haq", artist: "A.R. Rahman, Mohit Chauhan", lang: 'hi' },
        { title: "Saaho Bang Bang", artist: "Shankar Mahadevan & others", lang: 'te' },
    ],
    [Mood.Excited]: [
        { title: "Don't Stop Me Now", artist: "Queen", lang: 'en' },
        { title: "Walking on Sunshine", artist: "Katrina & The Waves", lang: 'en' },
        { title: "ButtaBomma", artist: "Armaan Malik", lang: 'te' },
        { title: "Kar Gayi Chull", artist: "Badshah, Neha Kakkar & others", lang: 'hi' },
    ],
};

export const EMOJIS_FOR_GAME = ["😀", "😂", "😍", "😢", "😠", "😮", "🤔", "🥳"];

export const BEDTIME_STORIES = [
    { title: "The Whispering Woods", url: "https://www.youtube.com/results?search_query=calm+sleep+story+whispering+woods" },
    { title: "A Trip to the Moon", url: "https://www.youtube.com/results?search_query=calm+sleep+story+trip+to+moon" },
    { title: "The Underwater City", url: "https://www.youtube.com/results?search_query=calm+sleep+story+underwater+city" },
];

export const AMBIENT_MUSIC = [
    { title: "Gentle Rain", url: "https://www.youtube.com/results?search_query=gentle+rain+sounds+for+sleeping" },
    { title: "Forest at Night", url: "https://www.youtube.com/results?search_query=forest+at+night+sounds+for+sleeping" },
    { title: "Ocean Waves", url: "https://www.youtube.com/results?search_query=ocean+waves+for+sleeping" },
];

export const NIGHTLY_QUOTES = [
    "You are enough just as you are.",
    "Today is done. You did your best.",
    "Rest is not a reward, it's a necessity.",
    "Let go of what's gone, be grateful for what remains.",
    "The stars are shining for you.",
    "Dream big, sleep well.",
    "Every day is a new beginning. Sleep tight."
];

export const REWARD_CONFIG = {
    DIARY_ENTRY: { points: 5, activity: "Wrote in your diary" },
    MOOD_CHECKIN: { points: 2, activity: "Completed a mood check-in" },
    EMOJI_GAME_HIGH: { points: 3, activity: "Scored high in Emoji Mimic" },
    EMOJI_GAME_LOW: { points: 1, activity: "Played Emoji Mimic" },
    VOICE_CALL: { points: 5, activity: "Had a 2-min voice call" },
};
