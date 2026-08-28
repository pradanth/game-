import { useState, FormEvent } from 'react';
import { motion } from 'motion/react';
import { User, KeyRound, Shield, Sparkles, ArrowRight, CheckCircle2, UserCheck, Flame, Zap } from 'lucide-react';
import { PlayerProfile } from '../types/game';
import { soundEngine } from '../services/soundEngine';

interface AuthScreenProps {
  currentProfile: PlayerProfile;
  onLoginSuccess: (profile: PlayerProfile) => void;
  onBackToOpen: () => void;
}

const AVATARS = [
  { icon: '⚔️', label: 'Duelist' },
  { icon: '🛡️', label: 'Vanguard' },
  { icon: '🗡️', label: 'Assassin' },
  { icon: '🔥', label: 'Pyromancer' },
  { icon: '⚡', label: 'Cyber Valkyrie' },
  { icon: '👑', label: 'Warlord' },
  { icon: '👁️', label: 'Void Master' },
  { icon: '🐉', label: 'Dragon Knight' },
];

const TITLES = [
  'Novice Duelist',
  'Arena Contender',
  'Shadow Blade',
  'Iron Vanguard',
  'Storm Bringer',
  'Grandmaster Slayer',
];

export function AuthScreen({ currentProfile, onLoginSuccess, onBackToOpen }: AuthScreenProps) {
  const [username, setUsername] = useState<string>(currentProfile.username || 'Guest_Hero');
  const [selectedAvatar, setSelectedAvatar] = useState<string>(currentProfile.avatar || '⚔️');
  const [selectedTitle, setSelectedTitle] = useState<string>(currentProfile.title || 'Arena Contender');

  const handleEnterAsGuest = () => {
    soundEngine.playVictory();
    const updatedProfile: PlayerProfile = {
      ...currentProfile,
      username: username.trim() || `Guest_${Math.floor(1000 + Math.random() * 9000)}`,
      avatar: selectedAvatar,
      title: selectedTitle,
    };
    onLoginSuccess(updatedProfile);
  };

  const handleRandomize = () => {
    soundEngine.playButtonClick();
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const guestNames = [`Guest_${randomNum}`, `Guest_Ninja_${randomNum}`, `Guest_Striker_${randomNum}`, `Guest_Viper_${randomNum}`, `Guest_Titan_${randomNum}`];
    const randomName = guestNames[Math.floor(Math.random() * guestNames.length)];
    const randomAvatar = AVATARS[Math.floor(Math.random() * AVATARS.length)].icon;
    const randomTitle = TITLES[Math.floor(Math.random() * TITLES.length)];
    setUsername(randomName);
    setSelectedAvatar(randomAvatar);
    setSelectedTitle(randomTitle);
  };

  return (
    <div id="auth-screen" className="relative min-h-screen w-full flex flex-col items-center justify-center bg-neutral-950 px-4 py-8 select-none">
      {/* Background radial glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-red-950/30 via-neutral-950 to-neutral-950 pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f293710_1px,transparent_1px),linear-gradient(to_bottom,#1f293710_1px,transparent_1px)] bg-[size:3rem_3rem] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="relative z-10 w-full max-w-xl bg-neutral-900/90 border border-neutral-800 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl"
      >
        {/* Step Badge */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => {
              soundEngine.playButtonClick();
              onBackToOpen();
            }}
            className="text-xs font-tech font-bold text-neutral-400 hover:text-white transition-colors cursor-pointer"
          >
            ← BACK
          </button>

          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 text-xs font-tech font-bold uppercase">
            <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>GUEST PASS • NO PASSWORD REQUIRED</span>
          </span>
        </div>

        {/* Title */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-amber-500/20 border border-emerald-500/40 flex items-center justify-center mx-auto mb-3 text-3xl">
            {selectedAvatar}
          </div>
          <h2 className="font-heading font-black text-2xl sm:text-3xl text-white uppercase tracking-wide">
            GUEST WARRIOR PASS
          </h2>
          <p className="font-tech text-xs sm:text-sm text-neutral-400 mt-1">
            Instant arena authorization without login. Your guest match stats are preserved locally.
          </p>
        </div>

        {/* Guest Setup Form */}
        <div className="space-y-5">
          {/* Avatar Selection */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="font-tech text-xs font-bold text-neutral-300 uppercase tracking-wider">
                CHOOSE GUEST AVATAR
              </label>
              <button
                type="button"
                onClick={handleRandomize}
                className="text-[11px] font-tech text-amber-400 hover:text-amber-300 font-bold flex items-center space-x-1 cursor-pointer"
              >
                <Zap className="w-3 h-3" />
                <span>🎲 Randomize Guest ID</span>
              </button>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
              {AVATARS.map((av) => (
                <button
                  key={av.icon}
                  type="button"
                  onClick={() => {
                    soundEngine.playButtonClick();
                    setSelectedAvatar(av.icon);
                  }}
                  className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-xl transition-all cursor-pointer ${
                    selectedAvatar === av.icon
                      ? 'bg-red-600/30 border-red-500 shadow-md shadow-red-500/20 scale-105'
                      : 'bg-neutral-950/60 border-neutral-800 hover:border-neutral-700 opacity-70 hover:opacity-100'
                  }`}
                >
                  <span>{av.icon}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Username Input */}
          <div>
            <label className="block font-tech text-xs font-bold text-neutral-300 uppercase tracking-wider mb-1.5">
              GUEST WARRIOR CALLSIGN
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-500">
                <User className="w-4 h-4" />
              </div>
              <input
                id="username-input"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                maxLength={20}
                placeholder="e.g. Guest_4920"
                className="w-full pl-10 pr-4 py-3 bg-neutral-950 border border-neutral-700/80 rounded-xl text-white font-tech font-bold text-sm focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all placeholder:text-neutral-600"
              />
            </div>
          </div>

          {/* Title Selector */}
          <div>
            <label className="block font-tech text-xs font-bold text-neutral-300 uppercase tracking-wider mb-1.5">
              COMBAT TITLE
            </label>
            <select
              value={selectedTitle}
              onChange={(e) => setSelectedTitle(e.target.value)}
              className="w-full px-3.5 py-3 bg-neutral-950 border border-neutral-700/80 rounded-xl text-white font-tech font-bold text-sm focus:outline-none focus:border-red-500 cursor-pointer"
            >
              {TITLES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {/* Direct Action Button */}
          <div className="space-y-3 pt-3">
            <button
              id="auth-submit-btn"
              type="button"
              onClick={handleEnterAsGuest}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-red-600 via-red-500 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-heading font-black text-sm tracking-wider uppercase shadow-lg shadow-red-600/30 flex items-center justify-center space-x-2 transition-all cursor-pointer hover:scale-[1.02]"
            >
              <CheckCircle2 className="w-5 h-5 text-emerald-300" />
              <span>ENTER ARENA AS {username.toUpperCase()}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Existing Profile Stats Preview */}
        <div className="mt-6 pt-4 border-t border-neutral-800 flex items-center justify-between text-xs font-tech text-neutral-400">
          <div className="flex items-center space-x-2">
            <Shield className="w-4 h-4 text-amber-400" />
            <span>Rank: <strong className="text-neutral-200">{currentProfile.rank} ({currentProfile.rankPoints} RP)</strong></span>
          </div>
          <div className="flex items-center space-x-2">
            <Flame className="w-4 h-4 text-red-400" />
            <span>Tokens: <strong className="text-neutral-200">{currentProfile.reviveTokens} Revives</strong></span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
