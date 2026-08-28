import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Swords, Play, Sparkles, Volume2, VolumeX, Shield, Trophy, Users, Zap } from 'lucide-react';
import { soundEngine } from '../services/soundEngine';

interface OpenGameScreenProps {
  onOpenGame: () => void;
  onPlayAsGuest: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  guestId?: string;
}

export function OpenGameScreen({
  onOpenGame,
  onPlayAsGuest,
  soundEnabled,
  onToggleSound,
  guestId = 'Guest_Hero',
}: OpenGameScreenProps) {
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number; size: number; duration: number; delay: number }>>([]);

  useEffect(() => {
    const generated = Array.from({ length: 32 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 4 + 2,
      duration: Math.random() * 6 + 4,
      delay: Math.random() * 3,
    }));
    setParticles(generated);
  }, []);

  const handleGuestPlay = () => {
    soundEngine.playMenuTransition();
    onPlayAsGuest();
  };

  const handleStart = () => {
    soundEngine.playMenuTransition();
    onOpenGame();
  };

  return (
    <div id="open-game-screen" className="relative min-h-screen w-full flex flex-col items-center justify-between overflow-hidden bg-neutral-950 px-4 py-8 select-none">
      {/* Background Ambience & Grid */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-red-950/40 via-neutral-950 to-neutral-950 pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f293715_1px,transparent_1px),linear-gradient(to_bottom,#1f293715_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" />
      
      {/* Floating Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {particles.map((p) => (
          <motion.div
            key={p.id}
            initial={{ opacity: 0.2, y: '100vh', x: `${p.x}vw` }}
            animate={{ opacity: [0.2, 0.8, 0], y: '-10vh' }}
            transition={{
              duration: p.duration,
              repeat: Infinity,
              delay: p.delay,
              ease: 'linear',
            }}
            className="absolute rounded-full bg-red-500/60 blur-[1px]"
            style={{ width: p.size, height: p.size }}
          />
        ))}
      </div>

      {/* Top Header Controls */}
      <header className="relative z-10 w-full max-w-6xl flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-amber-600 flex items-center justify-center shadow-lg shadow-red-500/30 border border-red-400/40">
            <Swords className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-heading font-black text-sm tracking-wider text-neutral-200">WARRIOR REALMS</span>
            <span className="block text-[10px] font-tech font-bold text-red-400 tracking-widest uppercase">BATTLE ARENA v2.5</span>
          </div>
        </div>

        <button
          id="toggle-sound-btn"
          onClick={() => {
            soundEngine.playButtonClick();
            onToggleSound();
          }}
          className="flex items-center space-x-2 px-3 py-2 rounded-xl bg-neutral-900/80 hover:bg-neutral-800 border border-neutral-700/60 text-neutral-300 transition-all text-xs font-tech font-bold"
        >
          {soundEnabled ? (
            <>
              <Volume2 className="w-4 h-4 text-emerald-400" />
              <span>AUDIO ON</span>
            </>
          ) : (
            <>
              <VolumeX className="w-4 h-4 text-neutral-500" />
              <span>AUDIO MUTED</span>
            </>
          )}
        </button>
      </header>

      {/* Center Stage: Title & Press Start */}
      <main className="relative z-10 my-auto flex flex-col items-center text-center max-w-4xl px-4">
        {/* Flowchart step indicator */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-red-950/60 border border-red-500/40 text-red-300 text-xs font-tech font-bold tracking-widest uppercase mb-6 shadow-inner"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin" style={{ animationDuration: '4s' }} />
          <span>STAGE 1 • ARCADE INITIALIZATION</span>
        </motion.div>

        <motion.h1
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="font-heading font-black text-4xl sm:text-6xl md:text-7xl lg:text-8xl tracking-tight text-white uppercase drop-shadow-[0_10px_20px_rgba(0,0,0,0.8)]"
        >
          WARRIOR <span className="bg-gradient-to-r from-red-500 via-amber-400 to-red-500 bg-clip-text text-transparent">REALMS</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="mt-4 font-tech text-base sm:text-xl text-neutral-400 font-semibold max-w-2xl"
        >
          Master legendary warriors, duel in dynamic hazard arenas, unleash devastating ultimate abilities, and climb the champions leaderboard.
        </motion.p>

        {/* Big Start Button */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.35, type: 'spring', stiffness: 200 }}
          className="mt-8 flex flex-col items-center gap-3 w-full max-w-md"
        >
          {/* Active Guest ID Badge */}
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-neutral-900 border border-neutral-800 text-xs font-tech text-neutral-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>GUEST PASS: <strong className="text-amber-400">{guestId}</strong> (NO LOGIN REQUIRED)</span>
          </div>

          <button
            id="play-as-guest-btn"
            onClick={handleGuestPlay}
            className="w-full group relative px-8 sm:px-12 py-5 rounded-2xl bg-gradient-to-r from-red-600 via-red-500 to-amber-600 text-white font-heading font-black text-lg sm:text-2xl tracking-widest uppercase shadow-[0_0_40px_rgba(239,68,68,0.6)] hover:shadow-[0_0_60px_rgba(239,68,68,0.9)] hover:scale-105 active:scale-95 transition-all duration-200 border-2 border-red-300/40 cursor-pointer overflow-hidden flex items-center justify-center space-x-3"
          >
            {/* Shimmer effect */}
            <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-12" />
            
            <Play className="w-7 h-7 fill-white text-white drop-shadow" />
            <span>PLAY AS GUEST</span>
            <Sparkles className="w-5 h-5 text-amber-200" />
          </button>

          <button
            id="customize-guest-btn"
            onClick={handleStart}
            className="px-5 py-2.5 rounded-xl bg-neutral-900/80 hover:bg-neutral-800 border border-neutral-700/60 text-neutral-300 hover:text-white font-tech font-bold text-xs tracking-wider uppercase transition-all cursor-pointer flex items-center space-x-2"
          >
            <span>EDIT GUEST CALLSIGN / AVATAR</span>
            <span className="text-neutral-500">→</span>
          </button>
        </motion.div>

        {/* Feature Highlights Bento */}
        <div className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-3 w-full max-w-3xl">
          <div className="p-3 rounded-xl bg-neutral-900/60 border border-neutral-800 flex items-center space-x-2.5 text-left">
            <Shield className="w-5 h-5 text-amber-400 shrink-0" />
            <div>
              <div className="font-heading font-bold text-xs text-neutral-200">6 Warriors</div>
              <div className="font-tech text-[10px] text-neutral-400">Unique ultimate skills</div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-neutral-900/60 border border-neutral-800 flex items-center space-x-2.5 text-left">
            <Users className="w-5 h-5 text-purple-400 shrink-0" />
            <div>
              <div className="font-heading font-bold text-xs text-neutral-200">1P & 2P Dual</div>
              <div className="font-tech text-[10px] text-neutral-400">Single & Local Co-Op</div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-neutral-900/60 border border-neutral-800 flex items-center space-x-2.5 text-left">
            <Zap className="w-5 h-5 text-cyan-400 shrink-0" />
            <div>
              <div className="font-heading font-bold text-xs text-neutral-200">Power-Ups</div>
              <div className="font-tech text-[10px] text-neutral-400">Quad dmg, shields, heals</div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-neutral-900/60 border border-neutral-800 flex items-center space-x-2.5 text-left">
            <Trophy className="w-5 h-5 text-yellow-400 shrink-0" />
            <div>
              <div className="font-heading font-bold text-xs text-neutral-200">Leaderboard</div>
              <div className="font-tech text-[10px] text-neutral-400">Global rank tracking</div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full max-w-4xl flex items-center justify-between text-[11px] font-tech text-neutral-500 border-t border-neutral-800/80 pt-4">
        <span>WARRIOR REALMS • FLOWCHART ARCHITECTURE COMPLIANT</span>
        <div className="flex items-center space-x-4">
          <span className="text-neutral-400">Controls: WASD / Arrows + J, K, L, Space / Touch UI</span>
        </div>
      </footer>
    </div>
  );
}
