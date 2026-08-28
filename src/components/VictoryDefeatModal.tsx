import { useEffect } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import {
  Trophy,
  RotateCcw,
  Sparkles,
  Flame,
  Award,
  Zap,
  Clock,
  Heart,
  ChevronRight,
  Home,
  ShieldAlert,
} from 'lucide-react';
import { BattleResults } from '../types/game';
import { soundEngine } from '../services/soundEngine';

interface VictoryDefeatModalProps {
  results: BattleResults;
  reviveTokens: number;
  onReviveContinue: () => void;
  onPlayAgain: () => void;
  onGoToLeaderboard: () => void;
  onReturnToMainMenu: () => void;
}

export function VictoryDefeatModal({
  results,
  reviveTokens,
  onReviveContinue,
  onPlayAgain,
  onGoToLeaderboard,
  onReturnToMainMenu,
}: VictoryDefeatModalProps) {
  const isVictory = results.isVictory;

  useEffect(() => {
    if (isVictory) {
      soundEngine.playVictory();
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#ef4444', '#f59e0b', '#10b981', '#06b6d4', '#a855f7'],
      });
    } else {
      soundEngine.playDefeat();
    }
  }, [isVictory]);

  return (
    <div id="victory-defeat-screen" className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 select-none overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.85, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="relative w-full max-w-xl bg-neutral-900 border-2 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden my-auto"
        style={{
          borderColor: isVictory ? '#eab308' : '#ef4444',
          boxShadow: isVictory ? '0 0 50px rgba(234,179,8,0.3)' : '0 0 50px rgba(239,68,68,0.3)',
        }}
      >
        {/* Background glow banner */}
        <div
          className={`absolute inset-0 bg-gradient-to-b ${
            isVictory ? 'from-yellow-950/40' : 'from-red-950/40'
          } to-transparent pointer-events-none`}
        />

        {/* Header Title */}
        <div className="relative z-10 text-center mb-6">
          {/* Flow Step Badge */}
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-neutral-950 border border-neutral-800 text-xs font-tech font-bold uppercase mb-3">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>FLOW STEP: {isVictory ? 'VICTORY / SCORE BREAKDOWN' : 'DEFEAT / CONTINUE BATTLE'}</span>
          </div>

          <div className="flex justify-center mb-3">
            <div
              className={`w-20 h-20 rounded-3xl flex items-center justify-center text-4xl shadow-xl border ${
                isVictory
                  ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50'
                  : 'bg-red-500/20 text-red-400 border-red-500/50'
              }`}
            >
              {isVictory ? <Trophy className="w-10 h-10" /> : <ShieldAlert className="w-10 h-10" />}
            </div>
          </div>

          <h1 className="font-heading font-black text-3xl sm:text-4xl text-white uppercase tracking-wide">
            {isVictory ? 'VICTORY ACHIEVED!' : 'WARRIOR FALLEN!'}
          </h1>
          <p className="font-tech text-xs sm:text-sm text-neutral-400 mt-1">
            {isVictory
              ? 'Outstanding performance in the arena. Score submitted to champions leaderboard.'
              : 'You were bested by arena adversaries. Revive or inspect the leaderboards.'}
          </p>
        </div>

        {/* Score & Combat Analytics Bento */}
        <div className="relative z-10 space-y-3 mb-6">
          {/* Main Score Banner */}
          <div className="p-4 rounded-2xl bg-neutral-950/80 border border-neutral-800 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Award className="w-6 h-6 text-amber-400" />
              <div>
                <div className="font-tech text-xs text-neutral-400 uppercase">TOTAL MATCH SCORE</div>
                <div className="font-heading font-black text-2xl text-amber-300">
                  {results.score.toLocaleString()} PTS
                </div>
              </div>
            </div>

            {results.isNewHighScore && (
              <span className="px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 font-tech font-bold text-xs animate-pulse">
                NEW RECORD!
              </span>
            )}
          </div>

          {/* Combat Statistics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="p-2.5 rounded-xl bg-neutral-950/60 border border-neutral-800/80 text-center">
              <div className="flex items-center justify-center space-x-1 text-neutral-400 text-[10px] font-tech mb-0.5">
                <Clock className="w-3 h-3 text-cyan-400" />
                <span>SURVIVED</span>
              </div>
              <div className="font-heading font-bold text-sm text-white">{results.timeElapsed}s</div>
            </div>

            <div className="p-2.5 rounded-xl bg-neutral-950/60 border border-neutral-800/80 text-center">
              <div className="flex items-center justify-center space-x-1 text-neutral-400 text-[10px] font-tech mb-0.5">
                <Flame className="w-3 h-3 text-red-400" />
                <span>MAX COMBO</span>
              </div>
              <div className="font-heading font-bold text-sm text-white">{results.highestCombo}x</div>
            </div>

            <div className="p-2.5 rounded-xl bg-neutral-950/60 border border-neutral-800/80 text-center">
              <div className="flex items-center justify-center space-x-1 text-neutral-400 text-[10px] font-tech mb-0.5">
                <Zap className="w-3 h-3 text-yellow-400" />
                <span>POWER-UPS</span>
              </div>
              <div className="font-heading font-bold text-sm text-white">{results.powerupsCollected}</div>
            </div>

            <div className="p-2.5 rounded-xl bg-neutral-950/60 border border-neutral-800/80 text-center">
              <div className="flex items-center justify-center space-x-1 text-neutral-400 text-[10px] font-tech mb-0.5">
                <Heart className="w-3 h-3 text-emerald-400" />
                <span>REWARDS</span>
              </div>
              <div className="font-heading font-bold text-xs text-amber-400">+{results.goldEarned}G</div>
            </div>
          </div>
        </div>

        {/* Continue Battle Revive Option (If Defeated and tokens available) */}
        {!isVictory && reviveTokens > 0 && (
          <div className="relative z-10 mb-4 p-3 rounded-2xl bg-red-950/40 border border-red-500/40 flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <Sparkles className="w-5 h-5 text-amber-400" />
              <div>
                <div className="font-heading font-bold text-xs text-white">CONTINUE BATTLE?</div>
                <div className="font-tech text-[10px] text-neutral-400">
                  Revive with 50% HP ({reviveTokens} Tokens remaining)
                </div>
              </div>
            </div>

            <button
              id="continue-battle-revive-btn"
              onClick={() => {
                soundEngine.playButtonClick();
                onReviveContinue();
              }}
              className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-heading font-bold text-xs tracking-wider uppercase transition-all shadow-md cursor-pointer"
            >
              CONTINUE BATTLE
            </button>
          </div>
        )}

        {/* Play Again? Flow Choices */}
        <div className="relative z-10 space-y-3 pt-2 border-t border-neutral-800">
          <div className="flex items-center justify-between">
            <span className="font-tech text-xs font-bold text-neutral-400 uppercase">
              FLOW DECISION: PLAY AGAIN?
            </span>
            <button
              id="view-leaderboard-btn"
              onClick={() => {
                soundEngine.playButtonClick();
                onGoToLeaderboard();
              }}
              className="text-xs font-tech font-bold text-yellow-400 hover:text-yellow-300 flex items-center space-x-1"
            >
              <Trophy className="w-3.5 h-3.5" />
              <span>LEADERBOARD →</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Play Again: YES */}
            <button
              id="play-again-yes-btn"
              onClick={() => {
                soundEngine.playButtonClick();
                onPlayAgain();
              }}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-red-600 via-red-500 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-heading font-black text-xs tracking-wider uppercase shadow-lg shadow-red-600/30 flex items-center justify-center space-x-2 transition-all cursor-pointer hover:scale-[1.02]"
            >
              <RotateCcw className="w-4 h-4" />
              <span>YES, PLAY AGAIN</span>
            </button>

            {/* Play Again: NO (Return to Main Menu) */}
            <button
              id="play-again-no-btn"
              onClick={() => {
                soundEngine.playButtonClick();
                onReturnToMainMenu();
              }}
              className="w-full py-3.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 border border-neutral-700/80 text-neutral-300 hover:text-white font-tech font-bold text-xs tracking-wider uppercase transition-all flex items-center justify-center space-x-2 cursor-pointer"
            >
              <Home className="w-4 h-4" />
              <span>NO, RETURN TO MAIN MENU</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
