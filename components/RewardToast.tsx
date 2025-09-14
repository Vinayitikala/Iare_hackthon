import React, { useEffect } from 'react';
import GiftIcon from './icons/GiftIcon';

interface RewardToastProps {
    points: number;
    activity: string;
    onDismiss: () => void;
}

const RewardToast: React.FC<RewardToastProps> = ({ points, activity, onDismiss }) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            onDismiss();
        }, 3000);

        return () => clearTimeout(timer);
    }, [onDismiss]);

    return (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 bg-green-500 text-white p-3 rounded-full shadow-lg flex items-center gap-3 animate-toast-in z-50">
            <GiftIcon className="w-6 h-6" />
            <span className="font-bold">+{points} Points!</span>
            <span className="opacity-80 text-sm hidden sm:inline">{activity}</span>
        </div>
    );
};

export default RewardToast;