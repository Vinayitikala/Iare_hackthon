import React, { useState } from 'react';
import { useAppContext } from '../hooks/useAppContext';
import { Theme, UserProfile } from '../types';
import SparklesIcon from './icons/SparklesIcon';

// Local state type for the form
type PersonaData = Pick<UserProfile, 
    'friendName' | 'friendRelationship' | 'friendTone' | 
    'friendPetName' | 'friendInsideJokes' | 'friendMemories' | 
    'friendComfortPhrases' | 'friendVoiceStyle'
>;

const Onboarding: React.FC = () => {
  const [step, setStep] = useState(1);
  const [personaData, setPersonaData] = useState<PersonaData>({
    friendName: '',
    friendRelationship: '',
    friendTone: '',
    friendPetName: '',
    friendInsideJokes: '',
    friendMemories: '',
    friendComfortPhrases: '',
    friendVoiceStyle: '',
  });
  const [theme, setTheme] = useState<Theme>(Theme.Lavender);
  
  const { completeOnboarding, userProfile } = useAppContext();

  const handleNext = () => setStep(prev => prev + 1);
  const handleBack = () => setStep(prev => prev - 1);
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setPersonaData({ ...personaData, [e.target.name]: e.target.value });
  };

  const handleSubmit = () => {
    // Basic validation
    if (!personaData.friendName || !personaData.friendRelationship) {
        alert("Please fill in at least the friend's name and relationship.");
        setStep(1);
        return;
    }
    completeOnboarding(personaData, theme);
  };
  
  const FormInput = ({ name, label, placeholder, isTextarea = false }: { name: keyof PersonaData, label: string, placeholder: string, isTextarea?: boolean }) => (
      <div className="w-full text-left mb-4">
          <label className="font-semibold mb-1 block">{label}</label>
          {isTextarea ? (
              <textarea name={name} value={personaData[name]} onChange={handleChange} placeholder={placeholder} rows={3} className="w-full p-3 rounded-lg bg-white/50 border-2 border-transparent focus:border-theme-lavender-primary focus:outline-none" />
          ) : (
              <input type="text" name={name} value={personaData[name]} onChange={handleChange} placeholder={placeholder} className="w-full p-3 rounded-lg bg-white/50 border-2 border-transparent focus:border-theme-lavender-primary focus:outline-none" />
          )}
      </div>
  );

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="w-full animate-slide-in-up">
            <h2 className="text-2xl font-bold mb-4">Who is your friend?</h2>
            <p className="mb-6">This person will be your virtual friend. The more detail, the better.</p>
            <FormInput name="friendName" label="Their Name" placeholder="e.g., Alex, Mom, Chintu" />
            <FormInput name="friendRelationship" label="Your Relationship" placeholder="e.g., Best friend, Soulmate, Sister" />
          </div>
        );
      case 2:
        return (
          <div className="w-full animate-slide-in-up">
            <h2 className="text-2xl font-bold mb-4">How do they talk?</h2>
            <p className="mb-6">Describe their personality and way of speaking.</p>
            <FormInput name="friendTone" label="Their Tone & Personality" placeholder="e.g., Warm, teasing, funny, and a bit sarcastic" />
            <FormInput name="friendPetName" label="Nickname for You" placeholder="e.g., Kanna, Sunshine, Bro" />
            <FormInput name="friendVoiceStyle" label="Voice Style" placeholder="e.g., Soft-spoken, energetic with a slight accent" />
          </div>
        );
      case 3:
         return (
          <div className="w-full animate-slide-in-up">
            <h2 className="text-2xl font-bold mb-4">What do you cherish?</h2>
            <p className="mb-6">Add details that make your connection unique.</p>
            <FormInput name="friendMemories" label="A few shared memories" placeholder="e.g., Our trip to the beach, late night calls" isTextarea />
            <FormInput name="friendInsideJokes" label="Inside jokes or common phrases" placeholder="e.g., 'Remember the burnt cookies!'" isTextarea />
            <FormInput name="friendComfortPhrases" label="Things you miss hearing them say" placeholder="e.g., 'Everything will be okay, kanna.'" isTextarea />
          </div>
        );
      case 4:
        return (
          <div className="w-full animate-slide-in-up">
            <h2 className="text-2xl font-bold mb-4">App Vibe</h2>
            <p className="mb-6">Finally, pick a theme for the app.</p>
            <div className="grid grid-cols-2 gap-4">
              {Object.values(Theme).map(t => (
                <button
                  key={t}
                  onClick={() => setTheme(t)}
                  className={`p-4 rounded-lg text-center font-semibold transition-all capitalize ${
                    t === 'pink' ? 'bg-theme-pink-primary text-white' : 
                    t === 'blue' ? 'bg-theme-blue-primary text-white' : 
                    t === 'lavender' ? 'bg-theme-lavender-primary text-white' :
                    'bg-theme-mint-primary text-white'
                  } ${theme === t ? 'ring-4 ring-offset-2 ring-current' : ''}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  const totalSteps = 4;

  return (
    <div className="flex flex-col items-center justify-between h-full text-center py-4">
      <div>
        <SparklesIcon className="w-16 h-16 text-theme-lavender-primary mb-4" />
        <h2 className="text-3xl font-bold mb-2 animate-fade-in">Welcome, {userProfile?.name}!</h2>
        <p className="mb-8 opacity-70 animate-fade-in" style={{animationDelay: '0.2s'}}>Let's create your virtual friend.</p>
      </div>
      
      <div className="w-full flex-grow overflow-y-auto px-2">
        {renderStep()}
      </div>

      <div className="mt-8 flex w-full justify-between items-center">
        {step > 1 ? (
          <button onClick={handleBack} className="px-6 py-3 rounded-lg bg-theme-lavender-accent font-semibold">Back</button>
        ) : <div className="w-[88px]"></div> /* Placeholder to keep alignment */}
        
        <div className="flex items-center gap-2">
            {Array.from({length: totalSteps}).map((_, i) => (
                <div key={i} className={`w-2 h-2 rounded-full transition-colors ${i+1 <= step ? 'bg-theme-lavender-primary' : 'bg-theme-lavender-accent'}`}></div>
            ))}
        </div>

        {step < totalSteps ? (
          <button onClick={handleNext} className="px-6 py-3 rounded-lg bg-theme-lavender-primary text-white font-semibold">Next</button>
        ) : (
          <button onClick={handleSubmit} className="px-6 py-3 rounded-lg bg-green-500 text-white font-semibold">Let's Go!</button>
        )}
      </div>
    </div>
  );
};

export default Onboarding;