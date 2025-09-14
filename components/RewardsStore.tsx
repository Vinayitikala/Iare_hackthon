import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../hooks/useAppContext';
import GiftIcon from './icons/GiftIcon';
import StarIcon from './icons/StarIcon';

interface RewardItemProps {
    title: string;
    cost: number;
    currentPoints: number;
    onRedeem: () => void;
}

const RewardItem: React.FC<RewardItemProps> = ({ title, cost, currentPoints, onRedeem }) => {
    const canAfford = currentPoints >= cost;

    return (
        <div className="bg-white/50 p-4 rounded-lg flex items-center justify-between">
            <div>
                <p className="font-semibold text-lg">{title}</p>
                <div className="flex items-center gap-1 text-yellow-600 font-bold">
                    <StarIcon className="w-5 h-5"/>
                    <span>{cost}</span>
                </div>
            </div>
            <button 
                onClick={onRedeem}
                disabled={!canAfford}
                className="px-4 py-2 rounded-lg font-semibold bg-theme-lavender-primary text-white disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
                Redeem
            </button>
        </div>
    );
}


const RewardsStore: React.FC = () => {
    const { userProfile, updateUserProfile } = useAppContext();
    const navigate = useNavigate();

    const handleRedeem = (cost: number) => {
        if (userProfile && userProfile.selfCarePoints >= cost) {
            updateUserProfile({ selfCarePoints: userProfile.selfCarePoints - cost });
            alert("Reward redeemed! Feature unlocked (placeholder).");
        } else {
            alert("You don't have enough points for this item.");
        }
    }

    return (
        <div className="flex flex-col h-full animate-fade-in">
            <header className="flex items-center mb-6">
                <button onClick={() => navigate(-1)} className="mr-4 p-2 rounded-full hover:bg-black/10">&larr;</button>
                <h1 className="text-2xl font-bold">Rewards Store</h1>
            </header>
             <main className="flex-1 overflow-y-auto space-y-8 pr-2">
                <section className="text-center p-6 rounded-2xl bg-theme-lavender-accent">
                    <StarIcon className="w-12 h-12 mx-auto text-yellow-500 mb-2" />
                    <p className="text-lg opacity-80">Your Balance</p>
                    <p className="text-5xl font-bold my-1">{userProfile?.selfCarePoints || 0}</p>
                    <p className="text-lg">Self-Care Points</p>
                </section>

                <section>
                    <h2 className="text-xl font-bold mb-4">Available Rewards</h2>
                    <div className="space-y-4">
                        <RewardItem 
                            title="Unlock New Avatar Expression" 
                            cost={100}
                            currentPoints={userProfile?.selfCarePoints || 0}
                            onRedeem={() => handleRedeem(100)}
                        />
                         <RewardItem 
                            title="Create New Digital Person" 
                            cost={500}
                            currentPoints={userProfile?.selfCarePoints || 0}
                            onRedeem={() => handleRedeem(500)}
                        />
                        <div className="bg-white/30 p-4 rounded-lg text-center text-gray-500">
                            <GiftIcon className="w-8 h-8 mx-auto mb-2"/>
                            <p className="font-semibold">More rewards coming soon!</p>
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
};

export default RewardsStore;