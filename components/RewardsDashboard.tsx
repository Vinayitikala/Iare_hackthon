import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../hooks/useAppContext';
import { REWARD_CONFIG } from '../constants';
import StarIcon from './icons/StarIcon';

const RewardsDashboard: React.FC = () => {
    const { userProfile, rewardHistory } = useAppContext();
    const navigate = useNavigate();

    return (
        <div className="flex flex-col h-full animate-fade-in">
            <header className="flex items-center mb-6">
                <button onClick={() => navigate(-1)} className="mr-4 p-2 rounded-full hover:bg-black/10">&larr;</button>
                <h1 className="text-2xl font-bold">Rewards</h1>
            </header>

            <main className="flex-1 overflow-y-auto space-y-8 pr-2">
                <section className="text-center p-6 rounded-2xl bg-theme-lavender-accent">
                    <StarIcon className="w-12 h-12 mx-auto text-yellow-500 mb-2" />
                    <p className="text-lg opacity-80">You have</p>
                    <p className="text-5xl font-bold my-1">{userProfile?.selfCarePoints || 0}</p>
                    <p className="text-lg">Self-Care Points</p>
                </section>

                <section>
                    <h2 className="text-xl font-bold mb-4">How to Earn Points</h2>
                    <div className="space-y-3">
                        {Object.values(REWARD_CONFIG).map(reward => (
                             <div key={reward.activity} className="bg-white/50 p-4 rounded-lg flex justify-between items-center">
                                <span className="font-semibold">{reward.activity}</span>
                                <span className="font-bold text-theme-lavender-primary">+{reward.points} pts</span>
                            </div>
                        ))}
                    </div>
                </section>

                <section>
                    <h2 className="text-xl font-bold mb-4">Your Points History</h2>
                     <div className="space-y-3">
                        {rewardHistory.length > 0 ? rewardHistory.map(event => (
                            <div key={event.id} className="bg-white/50 p-4 rounded-lg flex justify-between items-center animate-slide-in-up">
                                <div>
                                    <p className="font-semibold">{event.activity}</p>
                                    <p className="text-sm opacity-70">{new Date(event.date).toLocaleString()}</p>
                                </div>
                                <span className="font-bold text-green-600">+{event.points}</span>
                            </div>
                        )) : (
                            <p className="text-center opacity-70 py-8">Your history is empty. Go complete an activity!</p>
                        )}
                    </div>
                </section>
            </main>
        </div>
    );
};

export default RewardsDashboard;