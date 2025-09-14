
import React from 'react';
import SparklesIcon from './icons/SparklesIcon';

const Splash: React.FC = () => {
    return (
        <div className="fixed inset-0 bg-theme-lavender-bg flex flex-col items-center justify-center text-theme-lavender-text animate-fade-in">
            <div className="relative flex items-center justify-center">
                <div className="absolute w-48 h-48 bg-theme-lavender-accent rounded-full animate-breath"></div>
                <div className="absolute w-64 h-64 bg-theme-lavender-accent rounded-full animate-breath" style={{animationDelay: '2s'}}></div>
                 <SparklesIcon className="relative w-24 h-24 text-theme-lavender-primary" />
            </div>
            <h1 className="text-4xl font-bold mt-8 animate-slide-in-up" style={{animationDelay: '0.5s'}}>Digital Companion+</h1>
            <p className="mt-2 animate-slide-in-up" style={{animationDelay: '0.8s'}}>Your safe space to connect.</p>
        </div>
    );
};

export default Splash;
