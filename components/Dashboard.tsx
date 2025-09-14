
// import React from 'react';
// import { Link, useNavigate } from 'react-router-dom';
// import { useAppContext } from '../hooks/useAppContext';
// import BotIcon from './icons/BotIcon';
// import BookIcon from './icons/BookIcon';
// import WindIcon from './icons/WindIcon';
// import GameIcon from './icons/GameIcon';
// import SettingsIcon from './icons/SettingsIcon';
// import MoonIcon from './icons/MoonIcon';
// import StarIcon from './icons/StarIcon';

// const Dashboard: React.FC = () => {
//     const { userProfile, avatar, theme } = useAppContext();
//     const navigate = useNavigate();

//     const greetings = [
//         "What's on your mind today?",
//         "Ready for a new adventure?",
//         "Hope you're having a wonderful day!",
//         "Let's make today a great day.",
//     ];
//     const greeting = greetings[Math.floor(Math.random() * greetings.length)];

//     const themeClasses: { [key: string]: string } = {
//         pink: 'bg-theme-pink-primary/80 hover:bg-theme-pink-primary',
//         blue: 'bg-theme-blue-primary/80 hover:bg-theme-blue-primary',
//         lavender: 'bg-theme-lavender-primary/80 hover:bg-theme-lavender-primary',
//         mint: 'bg-theme-mint-primary/80 hover:bg-theme-mint-primary',
//     };
//     const accentThemeClass = {
//         pink: 'bg-theme-pink-accent',
//         blue: 'bg-theme-blue-accent',
//         lavender: 'bg-theme-lavender-accent',
//         mint: 'bg-theme-mint-accent',
//     };

//     const themeClass = themeClasses[theme] || themeClasses.lavender;
//     const accentClass = accentThemeClass[theme] || accentThemeClass.lavender;

//     const Tile: React.FC<{ to: string; title: string; subtitle: string; icon: React.ReactNode; className?: string }> = ({ to, title, subtitle, icon, className }) => (
//         <Link to={to} className={`p-4 rounded-2xl flex flex-col justify-between text-white transition-transform hover:scale-105 shadow-lg ${className}`}>
//             <div>
//                 <div className="mb-2">{icon}</div>
//                 <h3 className="font-bold text-lg">{title}</h3>
//                 <p className="text-sm opacity-80">{subtitle}</p>
//             </div>
//         </Link>
//     );

//     return (
//         <div className="flex flex-col h-full animate-fade-in">
//             <header className="flex items-center mb-6">
//                 <img src={avatar.path} alt="Avatar" className="w-14 h-14 rounded-full mr-4 object-cover" />
//                 <div>
//                     <h1 className="text-2xl font-bold">Hello, {userProfile?.name}!</h1>
//                     <p className="opacity-70">{greeting}</p>
//                 </div>
//             </header>

//             <main className="flex-1 grid grid-cols-2 grid-rows-4 gap-4">
//                 <Tile 
//                     to="/chat"
//                     title={`Chat with ${userProfile?.friendName || 'your friend'}`}
//                     subtitle="Talk about anything"
//                     icon={<BotIcon className="w-8 h-8"/>}
//                     className={`${themeClass} col-span-2 row-span-2`}
//                 />
//                  <Tile 
//                     to="/diary"
//                     title="Digital Diary"
//                     subtitle="Reflect on your day"
//                     icon={<BookIcon className="w-7 h-7"/>}
//                     className={`${accentClass} text-black/70`}
//                 />
//                 <Tile 
//                     to="/peace"
//                     title="Peacefulness"
//                     subtitle="Breathe & relax"
//                     icon={<WindIcon className="w-7 h-7"/>}
//                     className={`${accentClass} text-black/70`}
//                 />
//                 <Tile 
//                     to="/games"
//                     title="Game Zone"
//                     subtitle="Fun & relief"
//                     icon={<GameIcon className="w-7 h-7"/>}
//                     className={`${accentClass} text-black/70`}
//                 />
//                 <Tile 
//                     to="/bedtime"
//                     title="Bedtime Mode"
//                     subtitle="Wind down for sleep"
//                     icon={<MoonIcon className="w-7 h-7"/>}
//                     className={`${accentClass} text-black/70`}
//                 />
//                 <Link to="/rewards" className={`p-4 rounded-2xl transition-transform hover:scale-105 shadow-lg ${accentClass} text-black/70 col-span-2 grid grid-cols-2 items-center`}>
//                     <div>
//                         <h3 className="font-bold text-lg">Rewards</h3>
//                         <p className="text-sm opacity-80">Check your points</p>
//                     </div>
//                     <div className="flex items-center justify-end font-bold text-xl gap-2">
//                         <StarIcon className="w-7 h-7 text-yellow-500"/>
//                         <span>{userProfile?.selfCarePoints || 0}</span>
//                     </div>
//                 </Link>
//                  <Tile 
//                     to="/settings"
//                     title="Settings"
//                     subtitle="Customize your app"
//                     icon={<SettingsIcon className="w-7 h-7"/>}
//                     className={`${accentClass} text-black/70 col-span-2`}
//                 />
//             </main>
//         </div>
//     );
// };

// export default Dashboard;
























































import React from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../hooks/useAppContext';
import BotIcon from './icons/BotIcon';
import BookIcon from './icons/BookIcon';
import WindIcon from './icons/WindIcon';
import GameIcon from './icons/GameIcon';
import SettingsIcon from './icons/SettingsIcon';
import MoonIcon from './icons/MoonIcon';
import StarIcon from './icons/StarIcon';

type ThemeKey = 'pink' | 'blue' | 'lavender' | 'mint';

const THEME_CLASSES = {
  pink: 'bg-theme-pink-primary/80 hover:bg-theme-pink-primary',
  blue: 'bg-theme-blue-primary/80 hover:bg-theme-blue-primary',
  lavender: 'bg-theme-lavender-primary/80 hover:bg-theme-lavender-primary',
  mint: 'bg-theme-mint-primary/80 hover:bg-theme-mint-primary',
} as const;

const ACCENT_CLASSES = {
  pink: 'bg-theme-pink-accent',
  blue: 'bg-theme-blue-accent',
  lavender: 'bg-theme-lavender-accent',
  mint: 'bg-theme-mint-accent',
} as const;

type TileProps = {
  to: string;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  className?: string;
  textColorClass?: string;
};

const Tile: React.FC<TileProps> = ({
  to,
  title,
  subtitle,
  icon,
  className = '',
  textColorClass = 'text-white',
}) => (
  <Link
    to={to}
    aria-label={title}
    className={`p-4 rounded-2xl flex flex-col justify-between ${textColorClass} transition-transform hover:scale-105 shadow-lg ${className}`}
  >
    <div>
      <div className="mb-2">{icon}</div>
      <h3 className="font-bold text-lg">{title}</h3>
      <p className="text-sm opacity-80">{subtitle}</p>
    </div>
  </Link>
);

const Dashboard: React.FC = () => {
  const { userProfile, avatar, theme } = useAppContext();

  // Stable greeting per mount
  const greeting = React.useMemo(() => {
    const greetings = [
      "What's on your mind today?",
      'Ready for a new adventure?',
      "Hope you're having a wonderful day!",
      "Let's make today a great day.",
    ];
    return greetings[Math.floor(Math.random() * greetings.length)];
  }, []);

  // Safely coerce theme to the known keys, fallback to 'lavender'
  const themeKey = (theme as ThemeKey) ?? 'lavender';
  const themeClass = THEME_CLASSES[themeKey] ?? THEME_CLASSES.lavender;
  const accentClass = ACCENT_CLASSES[themeKey] ?? ACCENT_CLASSES.lavender;

  // avatar fallback (avoids runtime crash)
  const avatarSrc = avatar?.path ?? '/images/default-avatar.png';

  return (
    <div className="flex flex-col h-full animate-fade-in">
      <header className="flex items-center mb-6">
        <img
          src={avatarSrc}
          alt={userProfile?.name ? `${userProfile.name}'s avatar` : 'User avatar'}
          className="w-14 h-14 rounded-full mr-4 object-cover"
        />
        <div>
          <h1 className="text-2xl font-bold">Hello, {userProfile?.name ?? 'there'}!</h1>
          <p className="opacity-70">{greeting}</p>
        </div>
      </header>

      <main className="flex-1 grid grid-cols-2 grid-rows-4 gap-4">
        <Tile
          to="/chat"
          title={`Chat with ${userProfile?.friendName ?? 'your friend'}`}
          subtitle="Talk about anything"
          icon={<BotIcon className="w-8 h-8" />}
          className={`${themeClass} col-span-2 row-span-2`}
        />
        <Tile
          to="/diary"
          title="Digital Diary"
          subtitle="Reflect on your day"
          icon={<BookIcon className="w-7 h-7" />}
          className={`${accentClass}`}
          textColorClass="text-black/70"
        />
        <Tile
          to="/peace"
          title="Peacefulness"
          subtitle="Breathe & relax"
          icon={<WindIcon className="w-7 h-7" />}
          className={`${accentClass}`}
          textColorClass="text-black/70"
        />
        <Tile
          to="/games"
          title="Game Zone"
          subtitle="Fun & relief"
          icon={<GameIcon className="w-7 h-7" />}
          className={`${accentClass}`}
          textColorClass="text-black/70"
        />
        <Tile
          to="/bedtime"
          title="Bedtime Mode"
          subtitle="Wind down for sleep"
          icon={<MoonIcon className="w-7 h-7" />}
          className={`${accentClass}`}
          textColorClass="text-black/70"
        />

        <Link
          to="/rewards"
          className={`p-4 rounded-2xl transition-transform hover:scale-105 shadow-lg ${accentClass} text-black/70 col-span-2 grid grid-cols-2 items-center`}
          aria-label="Rewards"
        >
          <div>
            <h3 className="font-bold text-lg">Rewards</h3>
            <p className="text-sm opacity-80">Check your points</p>
          </div>
          <div className="flex items-center justify-end font-bold text-xl gap-2">
            <StarIcon className="w-7 h-7 text-yellow-500" />
            <span>{userProfile?.selfCarePoints ?? 0}</span>
          </div>
        </Link>

        <Tile
          to="/settings"
          title="Settings"
          subtitle="Customize your app"
          icon={<SettingsIcon className="w-7 h-7" />}
          className={`${accentClass} col-span-2`}
          textColorClass="text-black/70"
        />
      </main>
    </div>
  );
};

export default Dashboard;
