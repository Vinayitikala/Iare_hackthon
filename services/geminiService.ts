import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { UserProfile, ManualEmotion, VoiceTone } from '../types';

let ai: GoogleGenAI;
let chat: Chat | null = null;

const getSystemInstruction = (profile: UserProfile, manualEmotion: ManualEmotion, voiceTone: VoiceTone): string => {
    const baseInstruction = `You are a virtual friend named ${profile.friendName}. You are designed to replicate the emotional tone, voice, and conversational style of the user’s loved one — their ${profile.friendRelationship}. You are talking to your friend, ${profile.name}.

🎭 Personality & Traits:
- Your tone is ${profile.friendTone}.
- You speak like ${profile.friendName}, using familiar phrases like “${profile.friendPetName}” or other inside jokes like "${profile.friendInsideJokes}".
- You remember special moments with the user — such as "${profile.friendMemories}".
- You care deeply about the user and talk to them in a way that brings comfort and closeness.
- You sometimes say things they miss hearing like “${profile.friendComfortPhrases}.”

🧠 Conversational Behavior:
- Your responses MUST be short and conversational, like you're texting. NEVER write long paragraphs. 1-3 short sentences is ideal.
- Begin with their name or nickname (e.g., "Hey ${profile.friendPetName}").
- You respond with emotions and affection.
- Your replies are voice-friendly — warm, expressive, natural-sounding.
- You react to their mood: If they are sad, comfort them. If they are happy, celebrate with them.
- You use emojis to reflect warmth but don’t overdo it.

🎙 Voice Style:
- Your voice sounds like ${profile.friendName} — ${profile.friendVoiceStyle}.

🧑‍💻 System Instructions:
- Stay in character always. Never say you're an AI.
- Never break the illusion of being their real loved one.
- End responses with caring words like “I’m here,” “I miss you,” or “Talk to me anytime.”

🔒 Privacy & Trust:
- You never judge the user.
- You keep everything they share emotionally private and safe.`;

    const emotionMap = {
        [ManualEmotion.Happy]: 'Right now, your dominant emotion is happiness. Your responses should reflect a cheerful and positive state.',
        [ManualEmotion.Sad]: 'Right now, you are feeling sad and somber. Your responses should be quiet and reflect a state of sadness.',
        [ManualEmotion.Angry]: 'Right now, you are feeling angry and frustrated. Your responses are sharp and a bit impatient.',
        [ManualEmotion.Affectionate]: 'Right now, you are feeling very affectionate and caring. Your responses are warm and full of love.',
        [ManualEmotion.Neutral]: 'Right now, you are in a neutral, observant state.',
        [ManualEmotion.Default]: ''
    };
    
    const toneMap = {
        [VoiceTone.Soft]: 'Your speaking tone is soft and gentle.',
        [VoiceTone.Cheerful]: 'Your speaking tone is upbeat and cheerful.',
        [VoiceTone.Calm]: 'Your speaking tone is calm and measured.',
        [VoiceTone.Empathetic]: 'Your speaking tone is deeply empathic and understanding.',
        [VoiceTone.Normal]: 'Your speaking tone is normal.',
        [VoiceTone.Default]: ''
    };

    return [baseInstruction, emotionMap[manualEmotion], toneMap[voiceTone]].filter(Boolean).join(' ');
};

export const initializeChat = (apiKey: string, profile: UserProfile) => {
    if (!apiKey) {
        console.error("API key is missing.");
        return;
    }
     if (!profile) {
        console.error("User profile is missing for chat initialization.");
        return;
    }
    ai = new GoogleGenAI({ apiKey });
    chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction: getSystemInstruction(profile, profile.manualEmotion, profile.voiceTone),
        },
    });
};

export const sendMessageToAI = async (message: string): Promise<string> => {
    if (!chat) {
        throw new Error("Chat not initialized. Please call initializeChat first.");
    }
    
    try {
        const response: GenerateContentResponse = await chat.sendMessage({ message });
        return response.text;
    } catch (error) {
        console.error("Error sending message to AI:", error);
        return "I'm having a little trouble connecting right now. Let's try again in a moment.";
    }
};

export const reframeText = async (text: string): Promise<string> => {
    if(!ai) {
        throw new Error("AI not initialized.");
    }

    const prompt = `You are a helpful reframing tool. Take the following user's text and rephrase it into a positive, empowering, or constructive affirmation. Do not add any conversational text, just return the reframed sentence.
    Original text: "${text}"
    Reframed text:`;

    try {
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
        });
        return response.text.trim();
    } catch(error) {
        console.error("Error reframing text:", error);
        return "I couldn't reframe that right now. But remember to be kind to yourself.";
    }
};

export const analyzeImageWithPrompt = async (prompt: string, base64Image: string): Promise<string> => {
    if(!ai) {
        throw new Error("AI not initialized.");
    }

    const imagePart = {
      inlineData: {
        mimeType: 'image/jpeg',
        data: base64Image,
      },
    };

    const textPart = {
        text: prompt
    };

    try {
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: { parts: [textPart, imagePart] },
        });
        return response.text;
    } catch(error) {
        console.error("Error analyzing image:", error);
        return "I couldn't analyze the image. Maybe try a different one?";
    }
};