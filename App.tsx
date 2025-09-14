
import React, { useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useAppContext } from './hooks/useAppContext';
import Onboarding from './components/Onboarding';
import Dashboard from './components/Dashboard';
import ChatView from './components/ChatView';
import DiaryView from './components/DiaryView';
import PeacefulnessView from './components/PeacefulnessView';
import SettingsView from './components/SettingsView';
import GameZone from './components/GameZone';
import Splash from './components/Splash';
import Register from './components/Register';
import Auth from './components/Auth';
import BedtimeMode from './components/BedtimeMode';
import MoodCheckinModal from './components/MoodCheckinModal';
import RewardToast from './components/RewardToast';
import RewardsDashboard from './components/RewardsDashboard';
import RewardsStore from './components/RewardsStore';

const App: React.FC = () => (
  <AppProvider>
    <HashRouter>
      <AppContent />
    </HashRouter>
  </AppProvider>
);

const AppContent: React.FC = () => {
    const { 
        isAppReady, 
        theme, 
        isLoggedIn, 
        onboardingComplete,
        userProfile,
        showMoodCheckin,
        setShowMoodCheckin,
        reward,
        clearReward
    } = useAppContext();

    useEffect(() => {
        if (!isLoggedIn || !onboardingComplete || !userProfile?.moodCheckinSettings.enabled) {
          return;
        }
    
        const intervalHours = userProfile.moodCheckinSettings.interval;
        const timer = setInterval(() => {
            setShowMoodCheckin(true);
        }, intervalHours * 60 * 60 * 1000); // hours to ms
    
        return () => clearInterval(timer);
    }, [isLoggedIn, onboardingComplete, userProfile, setShowMoodCheckin]);

    const themeClasses: { [key: string]: string } = {
        pink: 'bg-theme-pink-bg text-theme-pink-text',
        blue: 'bg-theme-blue-bg text-theme-blue-text',
        lavender: 'bg-theme-lavender-bg text-theme-lavender-text',
        mint: 'bg-theme-mint-bg text-theme-mint-text',
    };

    if (!isAppReady) {
        return <Splash />;
    }
    
    const AppRoutes: React.FC = () => {
        if (!isLoggedIn) {
            return (
                <Routes>
                    <Route path="/register" element={<Register />} />
                    <Route path="/auth" element={<Auth />} />
                    <Route path="*" element={<Navigate to="/auth" replace />} />
                </Routes>
            );
        }

        if (!userProfile) {
            return <Navigate to="/auth" replace />;
        }
        
        if (!onboardingComplete) {
            return (
                <Routes>
                    <Route path="*" element={<Onboarding />} />
                </Routes>
            );
        }

        return (
            <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/chat" element={<ChatView />} />
                <Route path="/diary" element={<DiaryView />} />
                <Route path="/peace" element={<PeacefulnessView />} />
                <Route path="/settings" element={<SettingsView />} />
                <Route path="/games" element={<GameZone />} />
                <Route path="/bedtime" element={<BedtimeMode />} />
                <Route path="/rewards" element={<RewardsDashboard />} />
                <Route path="/store" element={<RewardsStore />} />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        );
    };

    return (
        <div className={`min-h-screen w-full font-sans transition-colors duration-500 ${themeClasses[theme] || 'bg-theme-lavender-bg text-theme-lavender-text'}`}>
            <div className="container mx-auto max-w-lg h-screen flex flex-col p-4 relative">
                <AppRoutes />
                <MoodCheckinModal isOpen={showMoodCheckin} onClose={() => setShowMoodCheckin(false)} />
                {reward && <RewardToast points={reward.points} activity={reward.activity} onDismiss={clearReward} />}
            </div>
        </div>
    );
};

export default App;
