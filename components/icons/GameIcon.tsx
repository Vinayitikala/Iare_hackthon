
import React from 'react';

const GameIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M19 10h-2" />
        <path d="M13 16v-2" />
        <path d="M7.4 7.4a2.5 2.5 0 0 1 0 3.6l-2.8 2.9a2.5 2.5 0 0 1-3.6 0 2.5 2.5 0 0 1 0-3.6l2.9-2.8a2.5 2.5 0 0 1 3.5 0Z" />
        <path d="M16.6 16.6a2.5 2.5 0 0 0 0-3.6l-2.8-2.9a2.5 2.5 0 0 0-3.6 0 2.5 2.5 0 0 0 0 3.6l2.9 2.8a2.5 2.5 0 0 0 3.5 0Z" />
    </svg>
);
export default GameIcon;
