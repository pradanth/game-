import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Shield,
  Zap,
  Flame,
  ArrowLeft,
  ChevronRight,
  Sparkles,
  Heart,
  Gauge,
  Swords,
  Target,
  Crown,
} from 'lucide-react';
import { Warrior, GameMode } from '../types/game';
import { WARRIORS } from '../data/warriors';
import { soundEngine } from '../services/soundEngine';

interface SelectWarriorProps {
  gameMode: GameMode;
  onWarriorsSelected: (p1Warrior: Warrior, p2Warrior?: Warrior) => void;
  onBackToSelectMode: () => void;
}

export function SelectWarrior({
  gameMode,
  onWarriorsSelected,
  onBackToSelectMode,
}: SelectWarriorProps) {
  const is2Player = gameMode === 'MULTI_LOCAL';

  const [p1WarriorId, setP1WarriorId] = useState<string>(WARRIORS[0].id);
  const [p2WarriorId, setP2WarriorId] = useState<string>(WARRIORS[1].id);
  const [activeSelectingPlayer, setActiveSelectingPlayer] = useState<1 | 2>(1);

  const selectedP1 = WARRIORS.find((w) => w.id === p1WarriorId) || WARRIORS[0];
  const selectedP2 = WARRIORS.find((w) => w.id === p2WarriorId) || WARRIORS[1];
  const activeWarrior = activeSelectingPlayer === 1 ? selectedP1 : selectedP2;

  const handleSelectWarrior = (warrior: Warrior) => {
    soundEngine.playSlash();
    if (activeSelectingPlayer === 1) {
      setP1WarriorId(warrior.id);
      if (is2Player) {
        // Auto toggle or let user choose P2
      }
    } else {
      setP2WarriorId(warrior.id);
    }
  };

  const handleConfirm = () => {
    soundEngine.playMenuTransition();
    onWarriorsSelected(selectedP1, is2Player ? selectedP2 : undefined);
  };

  return (
    <div id="select-warrior-screen" className="relative min-h-screen w-full flex flex-col items-center justify-between bg-neutral-950 px-4 py-6 select-none overflow-x-hidden">
      {/* Background Atmosphere */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-red-950/20 via-neutral-950 to-neutral-950 pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f293710_1px,transparent_1px),linear-gradient(to_bottom,#1f293710_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 w-full max-w-6xl flex items-center justify-between">
        <button
          id="back-to-mode-btn"
          onClick={() => {
            soundEngine.playButtonClick();
            onBackToSelectMode();
          }}
          className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-neutral-900/80 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 hover:text-white font-tech font-bold text-xs transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>BACK TO MODE SELECT</span>
        </button>

        <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-red-950/60 border border-red-500/40 text-red-300 text-xs font-tech font-bold uppercase shadow-inner">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>FLOW STEP: SELECT WARRIOR</span>
        </div>
      </header>

      {/* Main Selection Area */}
      <main className="relative z-10 my-auto w-full max-w-6xl py-4">
        {/* 2-Player Tab switch if local 2P */}
        {is2Player && (
          <div className="flex justify-center mb-4">
            <div className="flex rounded-2xl bg-neutral-900 p-1.5 border border-neutral-800 shadow-xl">
              <button
                id="select-tab-p1"
                onClick={() => {
                  soundEngine.playButtonClick();
                  setActiveSelectingPlayer(1);
                }}
                className={`flex items-center space-x-2 px-6 py-2 rounded-xl font-heading font-black text-xs tracking-wider uppercase transition-all ${
                  activeSelectingPlayer === 1
                    ? 'bg-red-600 text-white shadow-lg shadow-red-600/30'
                    : 'text-neutral-400 hover:text-neutral-200'
                }`}
              >
                <span>PLAYER 1: {selectedP1.name.split(' ')[0]}</span>
              </button>

              <button
                id="select-tab-p2"
                onClick={() => {
                  soundEngine.playButtonClick();
                  setActiveSelectingPlayer(2);
                }}
                className={`flex items-center space-x-2 px-6 py-2 rounded-xl font-heading font-black text-xs tracking-wider uppercase transition-all ${
                  activeSelectingPlayer === 2
                    ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-600/30'
                    : 'text-neutral-400 hover:text-neutral-200'
                }`}
              >
                <span>PLAYER 2: {selectedP2.name.split(' ')[0]}</span>
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Warrior Grid Selection */}
          <div className="lg:col-span-5 flex flex-col space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading font-black text-lg text-white uppercase tracking-wide">
                {is2Player ? `SELECTING FOR PLAYER ${activeSelectingPlayer}` : 'CHOOSE YOUR CHAMPION'}
              </h2>
              <span className="text-xs font-tech text-neutral-400">{WARRIORS.length} WARRIORS AVAILABLE</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {WARRIORS.map((w) => {
                const isSelectedForP1 = p1WarriorId === w.id;
                const isSelectedForP2 = is2Player && p2WarriorId === w.id;
                const isActive = (activeSelectingPlayer === 1 && isSelectedForP1) || (activeSelectingPlayer === 2 && isSelectedForP2);

                return (
                  <button
                    key={w.id}
                    id={`warrior-card-${w.id}`}
                    onClick={() => handleSelectWarrior(w)}
                    className={`relative p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer overflow-hidden ${
                      isActive
                        ? activeSelectingPlayer === 1
                          ? 'bg-red-950/50 border-red-500 shadow-lg shadow-red-500/20 scale-[1.03]'
                          : 'bg-cyan-950/50 border-cyan-500 shadow-lg shadow-cyan-500/20 scale-[1.03]'
                        : 'bg-neutral-900/80 border-neutral-800 hover:border-neutral-700 hover:bg-neutral-800/80'
                    }`}
                  >
                    {/* Corner Tag */}
                    {isSelectedForP1 && (
                      <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-red-600 text-white font-tech font-bold text-[9px]">
                        P1
                      </span>
                    )}
                    {isSelectedForP2 && (
                      <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-cyan-600 text-white font-tech font-bold text-[9px]">
                        P2
                      </span>
                    )}

                    <div className="text-3xl mb-2">{w.avatar}</div>
                    <div className="font-heading font-black text-sm text-white truncate">{w.name.split(' ')[0]}</div>
                    <div className="font-tech text-[11px] text-neutral-400">{w.role}</div>

                    <div className="mt-2 flex items-center justify-between text-[10px] font-tech text-neutral-500 pt-1 border-t border-neutral-800">
                      <span>HP: {w.hp}</span>
                      <span className={w.accentColor}>DMG: {w.attackPower}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Ready Confirmation */}
            <div className="pt-2">
              <button
                id="enter-arena-proceed-btn"
                onClick={handleConfirm}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-red-600 via-red-500 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-heading font-black text-base tracking-wider uppercase shadow-xl shadow-red-600/30 flex items-center justify-center space-x-3 transition-all cursor-pointer hover:scale-[1.02]"
              >
                <span>ENTER BATTLE ARENA</span>
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Right Column: Selected Warrior Detailed Dossier */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeWarrior.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="p-6 sm:p-8 rounded-3xl bg-neutral-900/90 border border-neutral-800 shadow-2xl backdrop-blur-xl"
              >
                {/* Warrior Title Header */}
                <div className="flex items-start justify-between gap-4 pb-6 border-b border-neutral-800">
                  <div className="flex items-center space-x-4">
                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${activeWarrior.color} flex items-center justify-center text-4xl shadow-xl shadow-red-500/20 border border-white/20`}>
                      {activeWarrior.avatar}
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-tech text-xs font-bold text-amber-400 uppercase tracking-widest">
                          {activeWarrior.title}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-neutral-800 text-[10px] font-tech text-neutral-300">
                          {activeWarrior.difficulty} Difficulty
                        </span>
                      </div>
                      <h1 className="font-heading font-black text-2xl sm:text-3xl text-white tracking-wide uppercase">
                        {activeWarrior.name}
                      </h1>
                      <div className="font-tech text-xs text-neutral-400 mt-0.5">
                        Class Role: <strong className="text-neutral-200">{activeWarrior.role}</strong> • Weapon: <strong className="text-neutral-200">{activeWarrior.attackType}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="hidden sm:flex flex-col items-end">
                    <span className="font-tech text-[10px] text-neutral-500 uppercase tracking-wider">COMBAT RATING</span>
                    <div className="flex items-center space-x-1 text-amber-400">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Crown key={i} className="w-4 h-4 fill-amber-400" />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Lore Quote */}
                <p className="mt-4 font-tech text-xs sm:text-sm text-neutral-300 italic bg-neutral-950/60 p-3 rounded-xl border border-neutral-800/80">
                  "{activeWarrior.lore}"
                </p>

                {/* Core Stats Bar Section */}
                <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {/* Health */}
                  <div className="p-3 rounded-xl bg-neutral-950/80 border border-neutral-800">
                    <div className="flex items-center justify-between text-xs font-tech text-neutral-400 mb-1">
                      <span className="flex items-center space-x-1">
                        <Heart className="w-3.5 h-3.5 text-red-500" />
                        <span>HEALTH</span>
                      </span>
                      <strong className="text-white">{activeWarrior.hp}</strong>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-neutral-800 overflow-hidden">
                      <div className="h-full bg-red-500" style={{ width: `${(activeWarrior.hp / 160) * 100}%` }} />
                    </div>
                  </div>

                  {/* Attack */}
                  <div className="p-3 rounded-xl bg-neutral-950/80 border border-neutral-800">
                    <div className="flex items-center justify-between text-xs font-tech text-neutral-400 mb-1">
                      <span className="flex items-center space-x-1">
                        <Swords className="w-3.5 h-3.5 text-amber-500" />
                        <span>ATTACK</span>
                      </span>
                      <strong className="text-white">{activeWarrior.attackPower}</strong>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-neutral-800 overflow-hidden">
                      <div className="h-full bg-amber-500" style={{ width: `${(activeWarrior.attackPower / 50) * 100}%` }} />
                    </div>
                  </div>

                  {/* Speed */}
                  <div className="p-3 rounded-xl bg-neutral-950/80 border border-neutral-800">
                    <div className="flex items-center justify-between text-xs font-tech text-neutral-400 mb-1">
                      <span className="flex items-center space-x-1">
                        <Gauge className="w-3.5 h-3.5 text-cyan-500" />
                        <span>SPEED</span>
                      </span>
                      <strong className="text-white">{activeWarrior.speed}</strong>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-neutral-800 overflow-hidden">
                      <div className="h-full bg-cyan-500" style={{ width: `${(activeWarrior.speed / 8) * 100}%` }} />
                    </div>
                  </div>

                  {/* Defense */}
                  <div className="p-3 rounded-xl bg-neutral-950/80 border border-neutral-800">
                    <div className="flex items-center justify-between text-xs font-tech text-neutral-400 mb-1">
                      <span className="flex items-center space-x-1">
                        <Shield className="w-3.5 h-3.5 text-purple-500" />
                        <span>ARMOR</span>
                      </span>
                      <strong className="text-white">{activeWarrior.defense}</strong>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-neutral-800 overflow-hidden">
                      <div className="h-full bg-purple-500" style={{ width: `${(activeWarrior.defense / 45) * 100}%` }} />
                    </div>
                  </div>
                </div>

                {/* Abilities Breakdown */}
                <div className="mt-6 space-y-3">
                  <h3 className="font-heading font-bold text-xs text-neutral-400 uppercase tracking-wider">
                    COMBAT ABILITIES & KEYBINDS
                  </h3>

                  {/* Primary */}
                  <div className="p-3 rounded-xl bg-neutral-950/60 border border-neutral-800 flex items-start space-x-3">
                    <div className="w-8 h-8 rounded-lg bg-neutral-800 flex items-center justify-center text-xs font-tech font-bold text-neutral-300 shrink-0">
                      J / L-CLK
                    </div>
                    <div>
                      <div className="font-heading font-bold text-xs text-white">
                        {activeWarrior.primaryAttack.name} (Basic Attack)
                      </div>
                      <div className="font-tech text-xs text-neutral-400 mt-0.5">
                        {activeWarrior.primaryAttack.description} • <strong>{activeWarrior.primaryAttack.damage} Base DMG</strong>
                      </div>
                    </div>
                  </div>

                  {/* Special Skill */}
                  <div className="p-3 rounded-xl bg-neutral-950/60 border border-neutral-800 flex items-start space-x-3">
                    <div className="w-8 h-8 rounded-lg bg-amber-950/60 border border-amber-500/40 flex items-center justify-center text-xs font-tech font-bold text-amber-400 shrink-0">
                      <Zap className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-heading font-bold text-xs text-amber-300 flex items-center space-x-2">
                        <span>{activeWarrior.specialSkill.name}</span>
                        <span className="px-1.5 py-0.2 rounded bg-neutral-800 text-[10px] text-neutral-300 font-tech">
                          {activeWarrior.specialSkill.key} • {activeWarrior.specialSkill.cooldown}s CD
                        </span>
                      </div>
                      <div className="font-tech text-xs text-neutral-400 mt-0.5">
                        {activeWarrior.specialSkill.description} • <strong>{activeWarrior.specialSkill.damage} Burst DMG</strong>
                      </div>
                    </div>
                  </div>

                  {/* Ultimate */}
                  <div className="p-3 rounded-xl bg-red-950/30 border border-red-500/40 flex items-start space-x-3">
                    <div className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center text-xs font-tech font-bold text-white shrink-0 shadow-lg shadow-red-600/40">
                      <Flame className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-heading font-bold text-xs text-red-300 flex items-center space-x-2">
                        <span>ULTIMATE: {activeWarrior.ultimateSkill.name}</span>
                        <span className="px-1.5 py-0.2 rounded bg-red-900/80 text-[10px] text-red-200 font-tech">
                          {activeWarrior.ultimateSkill.key} • 100% Rage
                        </span>
                      </div>
                      <div className="font-tech text-xs text-neutral-300 mt-0.5">
                        {activeWarrior.ultimateSkill.description} • <strong className="text-red-400">{activeWarrior.ultimateSkill.damage} Cataclysmic DMG</strong>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full max-w-6xl text-center text-xs font-tech text-neutral-500 border-t border-neutral-800/80 pt-4">
        {is2Player
          ? `P1: ${selectedP1.name} VS P2: ${selectedP2.name}`
          : `SELECTED: ${selectedP1.name} (${selectedP1.role})`}
      </footer>
    </div>
  );
}
