import { motion } from 'motion/react';
import {
  Swords,
  Trophy,
  Users,
  Shield,
  BookOpen,
  Settings,
  Flame,
  Coins,
  ChevronRight,
  LogOut,
  Sparkles,
  Zap,
} from 'lucide-react';
import { PlayerProfile } from '../types/game';
import { soundEngine } from '../services/soundEngine';

interface MainMenuProps {
  profile: PlayerProfile;
  onNavigateToSelectMode: () => void;
  onNavigateToLeaderboard: () => void;
  onNavigateToRoster: () => void;
  onNavigateToHowToPlay: () => void;
  onOpenSettings: () => void;
  onLogout: () => void;
}

export function MainMenu({
  profile,
  onNavigateToSelectMode,
  onNavigateToLeaderboard,
  onNavigateToRoster,
  onNavigateToHowToPlay,
  onOpenSettings,
  onLogout,
}: MainMenuProps) {
  const xpPercent = Math.min(100, Math.round((profile.xp / (profile.nextLevelXp || 500)) * 100));

  return (
    <div id="main-menu-screen" className="relative min-h-screen w-full flex flex-col items-center justify-between bg-neutral-950 px-4 py-6 select-none overflow-x-hidden">
      {/* Background Atmosphere */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-red-950/30 via-neutral-950 to-neutral-950 pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f293710_1px,transparent_1px),linear-gradient(to_bottom,#1f293710_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />

      {/* Top Profile & Resource Bar */}
      <header className="relative z-10 w-full max-w-6xl flex flex-wrap items-center justify-between gap-4 bg-neutral-900/80 border border-neutral-800 rounded-2xl p-4 backdrop-blur-md shadow-xl">
        {/* User Card */}
        <div className="flex items-center space-x-3.5">
          <div className="relative">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-600 to-amber-600 flex items-center justify-center text-2xl border border-red-400/40 shadow-lg shadow-red-600/30">
              {profile.avatar}
            </div>
            <span className="absolute -bottom-1 -right-1 px-1.5 py-0.2 bg-red-600 border border-neutral-900 rounded-md font-heading font-black text-[10px] text-white">
              LV.{profile.level}
            </span>
          </div>

          <div>
            <div className="flex items-center space-x-2">
              <span className="font-heading font-bold text-base text-white tracking-wide">{profile.username}</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-tech font-bold text-[10px] uppercase">
                GUEST
              </span>
              <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 font-tech font-bold text-[10px] uppercase">
                {profile.rank}
              </span>
            </div>
            <div className="text-xs font-tech text-neutral-400">{profile.title}</div>
          </div>
        </div>

        {/* XP Progress Bar */}
        <div className="hidden md:flex flex-col w-48">
          <div className="flex justify-between text-[10px] font-tech text-neutral-400 mb-1">
            <span>XP PROGRESS</span>
            <span>{profile.xp} / {profile.nextLevelXp} ({xpPercent}%)</span>
          </div>
          <div className="w-full h-2 rounded-full bg-neutral-950 overflow-hidden border border-neutral-800">
            <div
              className="h-full bg-gradient-to-r from-red-500 to-amber-400 transition-all duration-500"
              style={{ width: `${xpPercent}%` }}
            />
          </div>
        </div>

        {/* Currency & Streak Stats */}
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-neutral-950 border border-neutral-800">
            <Coins className="w-4 h-4 text-amber-400" />
            <span className="font-tech font-bold text-xs text-amber-300">{profile.gold.toLocaleString()} G</span>
          </div>

          <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-neutral-950 border border-neutral-800">
            <Flame className="w-4 h-4 text-red-400" />
            <span className="font-tech font-bold text-xs text-red-300">{profile.winStreak} Streak</span>
          </div>

          {/* Quick Settings & Logout */}
          <button
            id="main-menu-settings-btn"
            onClick={() => {
              soundEngine.playButtonClick();
              onOpenSettings();
            }}
            className="p-2 rounded-xl bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-neutral-400 hover:text-white transition-all cursor-pointer"
            title="Settings"
          >
            <Settings className="w-4 h-4" />
          </button>

          <button
            id="main-menu-logout-btn"
            onClick={() => {
              soundEngine.playButtonClick();
              onLogout();
            }}
            className="p-2 rounded-xl bg-neutral-950 hover:bg-red-950/40 border border-neutral-800 text-neutral-400 hover:text-red-400 transition-all cursor-pointer"
            title="Switch User / Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Center Main Menu Grid */}
      <main className="relative z-10 my-auto w-full max-w-6xl py-8">
        {/* Flow Step indicator */}
        <div className="flex items-center justify-center mb-6">
          <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-red-950/60 border border-red-500/40 text-red-300 text-xs font-tech font-bold uppercase shadow-inner">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>FLOW STEP: MAIN MENU</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Primary CTA: START COMBAT / SELECT GAME MODE */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-7 flex flex-col"
          >
            <button
              id="menu-enter-arena-btn"
              onClick={() => {
                soundEngine.playMenuTransition();
                onNavigateToSelectMode();
              }}
              className="group relative flex-1 min-h-[280px] sm:min-h-[340px] rounded-3xl bg-gradient-to-br from-red-950 via-neutral-900 to-amber-950/40 border-2 border-red-500/50 hover:border-red-400 p-8 sm:p-10 flex flex-col justify-between text-left shadow-[0_0_40px_rgba(239,68,68,0.25)] hover:shadow-[0_0_60px_rgba(239,68,68,0.5)] transition-all duration-300 cursor-pointer overflow-hidden"
            >
              {/* Energy scanning lines */}
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-red-600/20 via-transparent to-transparent pointer-events-none" />
              <div className="absolute right-0 bottom-0 opacity-10 group-hover:opacity-20 transition-opacity duration-300 pointer-events-none">
                <Swords className="w-80 h-80 -mr-16 -mb-16 text-red-400" />
              </div>

              <div>
                <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-lg bg-red-600/30 border border-red-500/40 text-red-300 font-tech font-bold text-xs uppercase mb-3">
                  <Zap className="w-3.5 h-3.5 text-amber-300" />
                  <span>PRIMARY ACTION</span>
                </div>
                <h2 className="font-heading font-black text-3xl sm:text-5xl text-white tracking-wide uppercase">
                  ENTER BATTLE <br />
                  <span className="bg-gradient-to-r from-red-500 via-amber-400 to-red-400 bg-clip-text text-transparent">ARENA</span>
                </h2>
                <p className="font-tech text-sm sm:text-base text-neutral-300 mt-3 max-w-md">
                  Choose Single Player (Campaign / Survival / Duel) or Multiplayer (Local 2P / Ranked Bots).
                </p>
              </div>

              <div className="flex items-center justify-between pt-6 border-t border-red-500/20">
                <div className="flex items-center space-x-3 text-xs font-tech font-bold text-amber-300">
                  <span className="flex items-center space-x-1">
                    <Shield className="w-4 h-4 text-red-400" />
                    <span>6 Warriors Ready</span>
                  </span>
                  <span>•</span>
                  <span>4 Hazard Arenas</span>
                </div>

                <div className="flex items-center space-x-2 px-5 py-3 rounded-xl bg-gradient-to-r from-red-600 to-amber-600 text-white font-heading font-bold text-xs tracking-wider uppercase group-hover:scale-105 transition-transform shadow-lg shadow-red-600/40">
                  <span>SELECT GAME MODE</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </button>
          </motion.div>

          {/* Secondary Hub Cards */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4"
          >
            {/* Leaderboard Card */}
            <button
              id="menu-leaderboard-btn"
              onClick={() => {
                soundEngine.playMenuTransition();
                onNavigateToLeaderboard();
              }}
              className="group p-5 rounded-2xl bg-neutral-900/90 hover:bg-neutral-800/90 border border-neutral-800 hover:border-yellow-500/50 flex items-center justify-between text-left transition-all duration-200 cursor-pointer shadow-lg"
            >
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-xl bg-yellow-500/20 border border-yellow-500/40 flex items-center justify-center text-yellow-400 group-hover:scale-110 transition-transform">
                  <Trophy className="w-6 h-6" />
                </div>
                <div>
                  <div className="font-heading font-bold text-sm sm:text-base text-white group-hover:text-yellow-300 transition-colors">
                    HALL OF CHAMPIONS
                  </div>
                  <div className="font-tech text-xs text-neutral-400">
                    Leaderboard & High Scores ({profile.highestScore} PTS Best)
                  </div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-neutral-500 group-hover:text-yellow-400 group-hover:translate-x-1 transition-all" />
            </button>

            {/* Warrior Roster Card */}
            <button
              id="menu-roster-btn"
              onClick={() => {
                soundEngine.playMenuTransition();
                onNavigateToRoster();
              }}
              className="group p-5 rounded-2xl bg-neutral-900/90 hover:bg-neutral-800/90 border border-neutral-800 hover:border-purple-500/50 flex items-center justify-between text-left transition-all duration-200 cursor-pointer shadow-lg"
            >
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-400 group-hover:scale-110 transition-transform">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <div className="font-heading font-bold text-sm sm:text-base text-white group-hover:text-purple-300 transition-colors">
                    WARRIOR ROSTER
                  </div>
                  <div className="font-tech text-xs text-neutral-400">
                    Inspect stats, weapons, lore & ultimate abilities
                  </div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-neutral-500 group-hover:text-purple-400 group-hover:translate-x-1 transition-all" />
            </button>

            {/* How to Play & Training Card */}
            <button
              id="menu-guide-btn"
              onClick={() => {
                soundEngine.playButtonClick();
                onNavigateToHowToPlay();
              }}
              className="group p-5 rounded-2xl bg-neutral-900/90 hover:bg-neutral-800/90 border border-neutral-800 hover:border-cyan-500/50 flex items-center justify-between text-left transition-all duration-200 cursor-pointer shadow-lg"
            >
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform">
                  <BookOpen className="w-6 h-6" />
                </div>
                <div>
                  <div className="font-heading font-bold text-sm sm:text-base text-white group-hover:text-cyan-300 transition-colors">
                    CONTROLS & POWER-UPS
                  </div>
                  <div className="font-tech text-xs text-neutral-400">
                    WASD/Arrow combos, dash dodge & item drops
                  </div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-neutral-500 group-hover:text-cyan-400 group-hover:translate-x-1 transition-all" />
            </button>
          </motion.div>
        </div>
      </main>

      {/* Footer Navigation Bar */}
      <footer className="relative z-10 w-full max-w-6xl flex flex-wrap items-center justify-between gap-4 text-xs font-tech text-neutral-400 border-t border-neutral-800/80 pt-4">
        <div className="flex items-center space-x-4">
          <span>MATCHES: <strong className="text-white">{profile.matchesPlayed}</strong></span>
          <span>•</span>
          <span>VICTORIES: <strong className="text-emerald-400">{profile.wins}</strong></span>
          <span>•</span>
          <span>DEFEATS: <strong className="text-red-400">{profile.losses}</strong></span>
        </div>

        <div className="flex items-center space-x-3">
          <span className="text-neutral-500">READY FOR COMBAT</span>
        </div>
      </footer>
    </div>
  );
}
