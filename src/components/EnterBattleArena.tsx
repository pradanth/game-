import { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Sparkles,
  Swords,
  AlertTriangle,
  Play,
  Zap,
} from 'lucide-react';
import { Warrior, Arena, GameMode, Difficulty } from '../types/game';
import { ARENAS } from '../data/arenas';
import { soundEngine } from '../services/soundEngine';

interface EnterBattleArenaProps {
  gameMode: GameMode;
  difficulty: Difficulty;
  p1Warrior: Warrior;
  p2Warrior?: Warrior;
  onStartBattle: (arena: Arena) => void;
  onBackToWarriorSelect: () => void;
}

export function EnterBattleArena({
  gameMode,
  difficulty,
  p1Warrior,
  p2Warrior,
  onStartBattle,
  onBackToWarriorSelect,
}: EnterBattleArenaProps) {
  const [selectedArenaId, setSelectedArenaId] = useState<string>(ARENAS[0].id);
  const [isCountingDown, setIsCountingDown] = useState<boolean>(false);
  const [countdownNum, setCountdownNum] = useState<number>(3);

  const selectedArena = ARENAS.find((a) => a.id === selectedArenaId) || ARENAS[0];

  // Derive opponent display
  const is2Player = gameMode === 'MULTI_LOCAL';
  const opponentName = is2Player
    ? p2Warrior?.name || 'Player 2'
    : gameMode === 'SINGLE_CAMPAIGN'
    ? 'Stage 1: Vanguard Guardian'
    : gameMode === 'SINGLE_SURVIVAL'
    ? 'The Endless Swarm'
    : `AI Duelist (${difficulty})`;

  const opponentAvatar = is2Player ? p2Warrior?.avatar || '⚔️' : '👹';
  const opponentTitle = is2Player ? p2Warrior?.title || 'Challenger' : 'Arena Adversary';

  const handleLaunchBattle = () => {
    soundEngine.playUltimate();
    setIsCountingDown(true);
    let count = 3;
    setCountdownNum(3);

    const timer = setInterval(() => {
      count -= 1;
      if (count > 0) {
        setCountdownNum(count);
        soundEngine.playHit();
      } else {
        clearInterval(timer);
        soundEngine.playVictory();
        onStartBattle(selectedArena);
      }
    }, 800);
  };

  return (
    <div id="enter-arena-screen" className="relative min-h-screen w-full flex flex-col items-center justify-between bg-neutral-950 px-4 py-6 select-none overflow-x-hidden">
      {/* Background Atmosphere based on selected Arena */}
      <div className={`absolute inset-0 bg-gradient-to-b ${selectedArena.bgGradient} opacity-60 pointer-events-none transition-all duration-700`} />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-neutral-900/40 via-neutral-950/80 to-neutral-950 pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 w-full max-w-6xl flex items-center justify-between">
        <button
          id="back-to-warrior-btn"
          disabled={isCountingDown}
          onClick={() => {
            soundEngine.playButtonClick();
            onBackToWarriorSelect();
          }}
          className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-neutral-900/80 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 hover:text-white font-tech font-bold text-xs transition-all cursor-pointer disabled:opacity-50"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>BACK TO WARRIOR SELECT</span>
        </button>

        <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-red-950/60 border border-red-500/40 text-red-300 text-xs font-tech font-bold uppercase shadow-inner">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>FLOW STEP: ENTER BATTLE ARENA</span>
        </div>
      </header>

      {/* Center Stage: VS Matchup + Arena Selection */}
      <main className="relative z-10 my-auto w-full max-w-5xl py-4 flex flex-col items-center">
        {/* VS Battle Matchup Card */}
        <div className="w-full grid grid-cols-1 md:grid-cols-11 gap-4 items-center mb-8">
          {/* Player 1 Card */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            className="md:col-span-5 p-5 rounded-3xl bg-neutral-900/90 border-2 border-red-500/60 shadow-xl shadow-red-500/20 flex items-center space-x-4"
          >
            <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${p1Warrior.color} flex items-center justify-center text-3xl shadow-lg border border-white/20`}>
              {p1Warrior.avatar}
            </div>
            <div className="overflow-hidden">
              <span className="px-2 py-0.5 rounded bg-red-600/30 text-red-300 font-tech font-bold text-[10px] uppercase">
                {is2Player ? 'PLAYER 1' : 'PLAYER CHAMPION'}
              </span>
              <h3 className="font-heading font-black text-xl text-white uppercase truncate">{p1Warrior.name}</h3>
              <p className="font-tech text-xs text-neutral-400 truncate">{p1Warrior.title}</p>
            </div>
          </motion.div>

          {/* VS Emblem */}
          <div className="md:col-span-1 flex flex-col items-center justify-center my-2 md:my-0">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-red-600 to-amber-500 flex items-center justify-center font-heading font-black text-white text-sm shadow-lg shadow-red-600/40 border border-amber-300">
              VS
            </div>
          </div>

          {/* Opponent Card */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            className="md:col-span-5 p-5 rounded-3xl bg-neutral-900/90 border-2 border-cyan-500/60 shadow-xl shadow-cyan-500/20 flex items-center space-x-4 justify-end text-right"
          >
            <div className="overflow-hidden">
              <span className="px-2 py-0.5 rounded bg-cyan-600/30 text-cyan-300 font-tech font-bold text-[10px] uppercase">
                {is2Player ? 'PLAYER 2' : 'ARENA OPPONENT'}
              </span>
              <h3 className="font-heading font-black text-xl text-white uppercase truncate">{opponentName}</h3>
              <p className="font-tech text-xs text-neutral-400 truncate">{opponentTitle}</p>
            </div>
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-600 to-blue-900 flex items-center justify-center text-3xl shadow-lg border border-white/20 shrink-0">
              {opponentAvatar}
            </div>
          </motion.div>
        </div>

        {/* Arena Environments Selection Carousel */}
        <div className="w-full">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-heading font-black text-base text-white uppercase tracking-wide">
              SELECT BATTLEGROUND ENVIRONMENT
            </h2>
            <span className="font-tech text-xs text-amber-400">{selectedArena.hazardName} Active</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {ARENAS.map((arena) => {
              const isSelected = arena.id === selectedArenaId;
              return (
                <button
                  key={arena.id}
                  id={`arena-card-${arena.id}`}
                  disabled={isCountingDown}
                  onClick={() => {
                    soundEngine.playButtonClick();
                    setSelectedArenaId(arena.id);
                  }}
                  className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer relative overflow-hidden ${
                    isSelected
                      ? `${arena.borderGlow} bg-neutral-900/90 scale-[1.02]`
                      : 'bg-neutral-950/70 border-neutral-800 hover:border-neutral-700 opacity-80 hover:opacity-100'
                  }`}
                >
                  <div className="font-heading font-black text-sm text-white uppercase tracking-wide truncate">
                    {arena.name}
                  </div>
                  <div className="font-tech text-[11px] text-neutral-400 mt-0.5 truncate">{arena.subtitle}</div>

                  <div className="mt-3 p-2 rounded-xl bg-neutral-950 border border-neutral-800 text-[10px] font-tech">
                    <div className="flex items-center space-x-1 text-red-400 font-bold mb-0.5">
                      <AlertTriangle className="w-3 h-3" />
                      <span>{arena.hazardName}</span>
                    </div>
                    <div className="text-neutral-400 line-clamp-1">{arena.hazardDescription}</div>
                  </div>

                  <div className="mt-2 flex items-center justify-between text-[10px] font-tech text-neutral-500">
                    <span>Power-up Drop:</span>
                    <strong className="text-amber-300 font-bold">{arena.powerupRate}</strong>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Big Action: START BATTLE */}
        <div className="mt-8 flex flex-col items-center">
          {!isCountingDown ? (
            <button
              id="start-battle-btn"
              onClick={handleLaunchBattle}
              className="group relative px-12 py-5 rounded-2xl bg-gradient-to-r from-red-600 via-red-500 to-amber-600 text-white font-heading font-black text-xl tracking-widest uppercase shadow-[0_0_40px_rgba(239,68,68,0.5)] hover:shadow-[0_0_60px_rgba(239,68,68,0.8)] hover:scale-105 active:scale-95 transition-all duration-200 border-2 border-red-300/40 cursor-pointer overflow-hidden"
            >
              <div className="relative flex items-center space-x-3">
                <Play className="w-6 h-6 fill-white text-white" />
                <span>START BATTLE</span>
                <Swords className="w-5 h-5 text-amber-200" />
              </div>
            </button>
          ) : (
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1.2, opacity: 1 }}
              key={countdownNum}
              className="flex flex-col items-center"
            >
              <span className="font-heading font-black text-6xl text-amber-400 drop-shadow-[0_0_30px_rgba(245,158,11,0.8)] animate-ping">
                {countdownNum}
              </span>
              <span className="font-tech text-xs text-neutral-300 tracking-widest uppercase mt-2">
                COMMENCING BATTLE SIMULATION...
              </span>
            </motion.div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full max-w-6xl flex items-center justify-between text-xs font-tech text-neutral-500 border-t border-neutral-800/80 pt-4">
        <div className="flex items-center space-x-2">
          <Zap className="w-4 h-4 text-amber-400" />
          <span>BATTLE ARENA: {selectedArena.name}</span>
        </div>
        <span>PREPARE YOUR COMBAT REACTION SPEED</span>
      </footer>
    </div>
  );
}
