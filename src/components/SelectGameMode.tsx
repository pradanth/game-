import { useState } from 'react';
import { motion } from 'motion/react';
import {
  User,
  Users,
  Sparkles,
  Flame,
  ShieldAlert,
  Zap,
  Swords,
  ChevronRight,
  ArrowLeft,
  Bot,
  Skull,
} from 'lucide-react';
import { GameMode, Difficulty } from '../types/game';
import { soundEngine } from '../services/soundEngine';

interface SelectGameModeProps {
  onSelectMode: (mode: GameMode, difficulty: Difficulty) => void;
  onBackToMainMenu: () => void;
}

export function SelectGameMode({ onSelectMode, onBackToMainMenu }: SelectGameModeProps) {
  const [selectedCategory, setSelectedCategory] = useState<'SINGLE' | 'MULTI'>('SINGLE');
  const [selectedMode, setSelectedMode] = useState<GameMode>('SINGLE_CAMPAIGN');
  const [difficulty, setDifficulty] = useState<Difficulty>('MEDIUM');

  const handleContinue = () => {
    soundEngine.playMenuTransition();
    onSelectMode(selectedMode, difficulty);
  };

  return (
    <div id="select-mode-screen" className="relative min-h-screen w-full flex flex-col items-center justify-between bg-neutral-950 px-4 py-6 select-none overflow-x-hidden">
      {/* Background Atmosphere */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-red-950/30 via-neutral-950 to-neutral-950 pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f293710_1px,transparent_1px),linear-gradient(to_bottom,#1f293710_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 w-full max-w-6xl flex items-center justify-between">
        <button
          id="back-to-menu-btn"
          onClick={() => {
            soundEngine.playButtonClick();
            onBackToMainMenu();
          }}
          className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-neutral-900/80 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 hover:text-white font-tech font-bold text-xs transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>BACK TO MAIN MENU</span>
        </button>

        <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-red-950/60 border border-red-500/40 text-red-300 text-xs font-tech font-bold uppercase shadow-inner">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>FLOW STEP: SELECT GAME MODE</span>
        </div>
      </header>

      {/* Main Container */}
      <main className="relative z-10 my-auto w-full max-w-5xl py-6 flex flex-col items-center">
        {/* Category Tabs: Single Player vs Multiplayer */}
        <div className="flex rounded-2xl bg-neutral-900 p-1.5 border border-neutral-800 shadow-2xl mb-8">
          <button
            id="tab-single-player"
            onClick={() => {
              soundEngine.playButtonClick();
              setSelectedCategory('SINGLE');
              setSelectedMode('SINGLE_CAMPAIGN');
            }}
            className={`flex items-center space-x-2.5 px-6 sm:px-8 py-3 rounded-xl font-heading font-black text-sm tracking-wider uppercase transition-all cursor-pointer ${
              selectedCategory === 'SINGLE'
                ? 'bg-gradient-to-r from-red-600 to-amber-600 text-white shadow-lg shadow-red-600/30'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <User className="w-4 h-4" />
            <span>SINGLE PLAYER</span>
          </button>

          <button
            id="tab-multiplayer"
            onClick={() => {
              soundEngine.playButtonClick();
              setSelectedCategory('MULTI');
              setSelectedMode('MULTI_LOCAL');
            }}
            className={`flex items-center space-x-2.5 px-6 sm:px-8 py-3 rounded-xl font-heading font-black text-sm tracking-wider uppercase transition-all cursor-pointer ${
              selectedCategory === 'MULTI'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-600/30'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>MULTIPLAYER</span>
          </button>
        </div>

        {/* Modes Grid */}
        {selectedCategory === 'SINGLE' ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 w-full">
            {/* Campaign Mode */}
            <div
              id="mode-card-campaign"
              onClick={() => {
                soundEngine.playButtonClick();
                setSelectedMode('SINGLE_CAMPAIGN');
              }}
              className={`relative p-6 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between ${
                selectedMode === 'SINGLE_CAMPAIGN'
                  ? 'bg-red-950/40 border-red-500 shadow-xl shadow-red-500/20 scale-[1.02]'
                  : 'bg-neutral-900/70 border-neutral-800 hover:border-neutral-700'
              }`}
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-red-600/20 border border-red-500/40 flex items-center justify-center text-red-400 mb-4">
                  <Swords className="w-6 h-6" />
                </div>
                <h3 className="font-heading font-black text-xl text-white uppercase tracking-wide">
                  ARENA CAMPAIGN
                </h3>
                <p className="font-tech text-xs text-neutral-400 mt-2 leading-relaxed">
                  Fight through 5 escalating enemy waves with specialized modifiers and defeat the Apex Colossus boss.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-neutral-800 flex items-center justify-between text-xs font-tech">
                <span className="text-amber-400 font-bold">5 Waves + Boss</span>
                <span className="text-neutral-500">Gold & XP +300%</span>
              </div>
            </div>

            {/* Survival Mode */}
            <div
              id="mode-card-survival"
              onClick={() => {
                soundEngine.playButtonClick();
                setSelectedMode('SINGLE_SURVIVAL');
              }}
              className={`relative p-6 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between ${
                selectedMode === 'SINGLE_SURVIVAL'
                  ? 'bg-amber-950/40 border-amber-500 shadow-xl shadow-amber-500/20 scale-[1.02]'
                  : 'bg-neutral-900/70 border-neutral-800 hover:border-neutral-700'
              }`}
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-amber-600/20 border border-amber-500/40 flex items-center justify-center text-amber-400 mb-4">
                  <Flame className="w-6 h-6" />
                </div>
                <h3 className="font-heading font-black text-xl text-white uppercase tracking-wide">
                  ENDLESS SURVIVAL
                </h3>
                <p className="font-tech text-xs text-neutral-400 mt-2 leading-relaxed">
                  Survive endless mob waves. Dynamic power-ups spawn continuously. Score multiplies with every second!
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-neutral-800 flex items-center justify-between text-xs font-tech">
                <span className="text-amber-400 font-bold">Infinite Horde</span>
                <span className="text-neutral-500">High Score Rush</span>
              </div>
            </div>

            {/* Quick Duel Mode */}
            <div
              id="mode-card-duel"
              onClick={() => {
                soundEngine.playButtonClick();
                setSelectedMode('SINGLE_DUEL');
              }}
              className={`relative p-6 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between ${
                selectedMode === 'SINGLE_DUEL'
                  ? 'bg-cyan-950/40 border-cyan-500 shadow-xl shadow-cyan-500/20 scale-[1.02]'
                  : 'bg-neutral-900/70 border-neutral-800 hover:border-neutral-700'
              }`}
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-cyan-600/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400 mb-4">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <h3 className="font-heading font-black text-xl text-white uppercase tracking-wide">
                  QUICK 1V1 DUEL
                </h3>
                <p className="font-tech text-xs text-neutral-400 mt-2 leading-relaxed">
                  A pure tactical 1v1 confrontation against high-intelligence AI opponent. Best of 3 rounds.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-neutral-800 flex items-center justify-between text-xs font-tech">
                <span className="text-cyan-400 font-bold">1v1 Showdown</span>
                <span className="text-neutral-500">Instant Action</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-3xl">
            {/* Local 2-Player */}
            <div
              id="mode-card-local-2p"
              onClick={() => {
                soundEngine.playButtonClick();
                setSelectedMode('MULTI_LOCAL');
              }}
              className={`relative p-6 sm:p-8 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between ${
                selectedMode === 'MULTI_LOCAL'
                  ? 'bg-purple-950/40 border-purple-500 shadow-xl shadow-purple-500/20 scale-[1.02]'
                  : 'bg-neutral-900/70 border-neutral-800 hover:border-neutral-700'
              }`}
            >
              <div>
                <div className="w-14 h-14 rounded-2xl bg-purple-600/20 border border-purple-500/40 flex items-center justify-center text-purple-400 mb-4">
                  <Users className="w-7 h-7" />
                </div>
                <h3 className="font-heading font-black text-2xl text-white uppercase tracking-wide">
                  LOCAL 2-PLAYER DUEL
                </h3>
                <p className="font-tech text-sm text-neutral-400 mt-2 leading-relaxed">
                  Battle a friend on the same device! Player 1 uses WASD + J/K/L/Space, Player 2 uses Arrow Keys + Num/P/O/I.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-neutral-800 flex items-center justify-between text-xs font-tech">
                <span className="text-purple-400 font-bold">Same Screen / Keyboard</span>
                <span className="text-emerald-400">Split HUDs</span>
              </div>
            </div>

            {/* Ranked AI Bots */}
            <div
              id="mode-card-ranked-bots"
              onClick={() => {
                soundEngine.playButtonClick();
                setSelectedMode('MULTI_RANKED_BOTS');
              }}
              className={`relative p-6 sm:p-8 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between ${
                selectedMode === 'MULTI_RANKED_BOTS'
                  ? 'bg-indigo-950/40 border-indigo-500 shadow-xl shadow-indigo-500/20 scale-[1.02]'
                  : 'bg-neutral-900/70 border-neutral-800 hover:border-neutral-700'
              }`}
            >
              <div>
                <div className="w-14 h-14 rounded-2xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 mb-4">
                  <Bot className="w-7 h-7" />
                </div>
                <h3 className="font-heading font-black text-2xl text-white uppercase tracking-wide">
                  RANKED BOT MATCHMAKING
                </h3>
                <p className="font-tech text-sm text-neutral-400 mt-2 leading-relaxed">
                  Simulated online matchmaking against tiered bots that learn and adapt. Climb from Bronze to Grandmaster!
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-neutral-800 flex items-center justify-between text-xs font-tech">
                <span className="text-indigo-400 font-bold">Simulated ELO</span>
                <span className="text-yellow-400">Rank Points at Stake</span>
              </div>
            </div>
          </div>
        )}

        {/* Difficulty Selection */}
        {selectedCategory === 'SINGLE' && (
          <div className="mt-8 w-full max-w-2xl bg-neutral-900/80 p-4 rounded-2xl border border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center space-x-2 text-xs font-tech font-bold text-neutral-300 uppercase">
              <Skull className="w-4 h-4 text-red-400" />
              <span>DIFFICULTY LEVEL:</span>
            </div>

            <div className="flex rounded-xl bg-neutral-950 p-1 border border-neutral-800 text-xs font-tech font-bold">
              {(['EASY', 'MEDIUM', 'HARD', 'NIGHTMARE'] as Difficulty[]).map((d) => (
                <button
                  key={d}
                  id={`diff-btn-${d.toLowerCase()}`}
                  onClick={() => {
                    soundEngine.playButtonClick();
                    setDifficulty(d);
                  }}
                  className={`px-3 py-1.5 rounded-lg transition-all ${
                    difficulty === d
                      ? d === 'NIGHTMARE'
                        ? 'bg-red-700 text-white shadow-md'
                        : d === 'HARD'
                        ? 'bg-orange-600 text-white shadow-md'
                        : 'bg-neutral-700 text-white shadow-md'
                      : 'text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Next Step CTA */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 flex items-center space-x-4"
        >
          <button
            id="proceed-to-warrior-btn"
            onClick={handleContinue}
            className="px-10 py-4 rounded-xl bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-heading font-black text-sm tracking-wider uppercase shadow-lg shadow-red-600/30 flex items-center space-x-3 transition-all cursor-pointer hover:scale-105"
          >
            <span>NEXT: SELECT WARRIOR</span>
            <ChevronRight className="w-5 h-5" />
          </button>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full max-w-6xl text-center text-xs font-tech text-neutral-500 border-t border-neutral-800/80 pt-4">
        MODE SELECTED: <strong className="text-white">{selectedMode}</strong> • DIFFICULTY: <strong className="text-amber-400">{difficulty}</strong>
      </footer>
    </div>
  );
}
