import { useState } from 'react';
import { motion } from 'motion/react';
import {
  Trophy,
  Medal,
  Crown,
  Sparkles,
  ArrowLeft,
  RotateCcw,
  Home,
  Flame,
  Swords,
  Calendar,
  Filter,
} from 'lucide-react';
import { LeaderboardEntry } from '../types/game';
import { soundEngine } from '../services/soundEngine';

interface LeaderboardScreenProps {
  entries: LeaderboardEntry[];
  currentUsername: string;
  onPlayAgain: () => void;
  onReturnToMainMenu: () => void;
}

export function LeaderboardScreen({
  entries,
  currentUsername,
  onPlayAgain,
  onReturnToMainMenu,
}: LeaderboardScreenProps) {
  const [filterMode, setFilterMode] = useState<string>('ALL');

  const filtered = entries.filter((e) => {
    if (filterMode === 'ALL') return true;
    return e.gameMode.toLowerCase().includes(filterMode.toLowerCase());
  });

  return (
    <div id="leaderboard-screen" className="relative min-h-screen w-full flex flex-col items-center justify-between bg-neutral-950 px-4 py-6 select-none overflow-x-hidden">
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-950/20 via-neutral-950 to-neutral-950 pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f293710_1px,transparent_1px),linear-gradient(to_bottom,#1f293710_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 w-full max-w-5xl flex items-center justify-between">
        <button
          id="lb-back-menu-btn"
          onClick={() => {
            soundEngine.playButtonClick();
            onReturnToMainMenu();
          }}
          className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-neutral-900/80 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 hover:text-white font-tech font-bold text-xs transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>MAIN MENU</span>
        </button>

        <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-amber-950/60 border border-amber-500/40 text-amber-300 text-xs font-tech font-bold uppercase shadow-inner">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>FLOW STEP: LEADERBOARD</span>
        </div>
      </header>

      {/* Main Leaderboard Table */}
      <main className="relative z-10 my-auto w-full max-w-5xl py-6 flex flex-col items-center">
        {/* Title */}
        <div className="text-center mb-6">
          <div className="flex justify-center mb-2">
            <div className="w-14 h-14 rounded-2xl bg-yellow-500/20 border border-yellow-500/40 flex items-center justify-center text-yellow-400">
              <Trophy className="w-8 h-8" />
            </div>
          </div>
          <h1 className="font-heading font-black text-3xl sm:text-4xl text-white uppercase tracking-wide">
            HALL OF CHAMPIONS
          </h1>
          <p className="font-tech text-xs sm:text-sm text-neutral-400 mt-1">
            Global ranking of highest recorded arena scores and combat masteries.
          </p>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
          {['ALL', 'CAMPAIGN', 'SURVIVAL', 'DUEL'].map((mode) => (
            <button
              key={mode}
              id={`lb-filter-${mode.toLowerCase()}`}
              onClick={() => {
                soundEngine.playButtonClick();
                setFilterMode(mode);
              }}
              className={`px-4 py-1.5 rounded-xl font-tech font-bold text-xs uppercase transition-all ${
                filterMode === mode
                  ? 'bg-amber-500 text-neutral-950 shadow-md shadow-amber-500/30'
                  : 'bg-neutral-900 text-neutral-400 hover:text-neutral-200 border border-neutral-800'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>

        {/* Top 3 Podium (if available) */}
        {filtered.length >= 3 && (
          <div className="grid grid-cols-3 gap-3 w-full max-w-2xl mb-6 items-end">
            {/* Rank 2 */}
            <div className="p-4 rounded-2xl bg-neutral-900/80 border border-slate-700/60 flex flex-col items-center text-center shadow-lg order-1">
              <span className="text-2xl mb-1">{filtered[1].avatar}</span>
              <div className="w-6 h-6 rounded-full bg-slate-400 text-neutral-950 font-heading font-black text-xs flex items-center justify-center mb-1">
                2
              </div>
              <div className="font-heading font-bold text-xs text-white truncate max-w-full">{filtered[1].playerName}</div>
              <div className="font-tech font-bold text-xs text-amber-400 mt-0.5">{filtered[1].score.toLocaleString()} PTS</div>
            </div>

            {/* Rank 1 */}
            <div className="p-5 rounded-2xl bg-amber-950/40 border-2 border-yellow-500/60 flex flex-col items-center text-center shadow-xl shadow-yellow-500/20 order-2 scale-105">
              <Crown className="w-6 h-6 text-yellow-400 mb-1" />
              <span className="text-3xl mb-1">{filtered[0].avatar}</span>
              <div className="w-7 h-7 rounded-full bg-yellow-400 text-neutral-950 font-heading font-black text-sm flex items-center justify-center mb-1 shadow-md">
                1
              </div>
              <div className="font-heading font-black text-sm text-yellow-300 truncate max-w-full">{filtered[0].playerName}</div>
              <div className="font-tech font-black text-sm text-amber-400 mt-0.5">{filtered[0].score.toLocaleString()} PTS</div>
            </div>

            {/* Rank 3 */}
            <div className="p-4 rounded-2xl bg-neutral-900/80 border border-amber-800/60 flex flex-col items-center text-center shadow-lg order-3">
              <span className="text-2xl mb-1">{filtered[2].avatar}</span>
              <div className="w-6 h-6 rounded-full bg-amber-600 text-neutral-950 font-heading font-black text-xs flex items-center justify-center mb-1">
                3
              </div>
              <div className="font-heading font-bold text-xs text-white truncate max-w-full">{filtered[2].playerName}</div>
              <div className="font-tech font-bold text-xs text-amber-400 mt-0.5">{filtered[2].score.toLocaleString()} PTS</div>
            </div>
          </div>
        )}

        {/* Scrollable Leaderboard List */}
        <div className="w-full bg-neutral-900/90 border border-neutral-800 rounded-3xl overflow-hidden shadow-2xl backdrop-blur-xl">
          <div className="p-4 bg-neutral-950/80 border-b border-neutral-800 flex items-center justify-between text-xs font-tech text-neutral-400 font-bold uppercase tracking-wider">
            <span className="w-12 text-center">RANK</span>
            <span className="flex-1 ml-3">WARRIOR & TITLE</span>
            <span className="w-32 hidden sm:block">GAME MODE</span>
            <span className="w-28 text-right">SCORE</span>
          </div>

          <div className="divide-y divide-neutral-800/60 max-h-[340px] overflow-y-auto">
            {filtered.map((entry, idx) => {
              const rankNum = idx + 1;
              const isCurrentUser = entry.playerName.toLowerCase() === currentUsername.toLowerCase() || entry.isUser;

              return (
                <div
                  key={entry.id}
                  className={`p-3.5 flex items-center justify-between text-xs font-tech transition-colors ${
                    isCurrentUser ? 'bg-amber-500/15 border-l-4 border-amber-500' : 'hover:bg-neutral-800/50'
                  }`}
                >
                  {/* Rank */}
                  <div className="w-12 flex justify-center font-heading font-black text-sm">
                    {rankNum === 1 ? (
                      <Crown className="w-5 h-5 text-yellow-400" />
                    ) : rankNum === 2 ? (
                      <Medal className="w-5 h-5 text-slate-400" />
                    ) : rankNum === 3 ? (
                      <Medal className="w-5 h-5 text-amber-600" />
                    ) : (
                      <span className="text-neutral-400">#{rankNum}</span>
                    )}
                  </div>

                  {/* Player info */}
                  <div className="flex-1 ml-3 flex items-center space-x-3 truncate">
                    <span className="text-xl">{entry.avatar}</span>
                    <div className="truncate">
                      <div className="font-heading font-bold text-xs text-white truncate flex items-center space-x-2">
                        <span>{entry.playerName}</span>
                        {isCurrentUser && (
                          <span className="px-1.5 py-0.2 rounded bg-amber-500/30 text-amber-300 text-[9px] font-bold">
                            YOU
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-neutral-400 truncate">
                        {entry.warriorName} • {entry.playerTitle}
                      </div>
                    </div>
                  </div>

                  {/* Mode */}
                  <div className="w-32 hidden sm:block text-neutral-400 text-xs">
                    {entry.gameMode}
                  </div>

                  {/* Score */}
                  <div className="w-28 text-right">
                    <div className="font-heading font-black text-sm text-amber-400">
                      {entry.score.toLocaleString()}
                    </div>
                    <div className="text-[9px] text-neutral-500">{entry.kills} Kills</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Play Again? Flow Decision Controls at Bottom */}
        <div className="w-full mt-6 pt-4 border-t border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2 text-xs font-tech text-neutral-400">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>FLOW DECISION: READY FOR NEXT BATTLE?</span>
          </div>

          <div className="flex items-center space-x-3 w-full sm:w-auto">
            <button
              id="lb-play-again-btn"
              onClick={() => {
                soundEngine.playButtonClick();
                onPlayAgain();
              }}
              className="flex-1 sm:flex-none px-6 py-3 rounded-xl bg-gradient-to-r from-red-600 via-red-500 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-heading font-bold text-xs tracking-wider uppercase shadow-lg shadow-red-600/30 flex items-center justify-center space-x-2 transition-all cursor-pointer hover:scale-105"
            >
              <RotateCcw className="w-4 h-4" />
              <span>YES: PLAY AGAIN</span>
            </button>

            <button
              id="lb-main-menu-btn"
              onClick={() => {
                soundEngine.playButtonClick();
                onReturnToMainMenu();
              }}
              className="flex-1 sm:flex-none px-6 py-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-300 hover:text-white font-tech font-bold text-xs tracking-wider uppercase transition-all flex items-center justify-center space-x-2 cursor-pointer"
            >
              <Home className="w-4 h-4" />
              <span>NO: MAIN MENU</span>
            </button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full max-w-5xl text-center text-xs font-tech text-neutral-500 border-t border-neutral-800/80 pt-4">
        RECORDS SAVED LOCALLY • ALL HIGHSCORES RECORDED IN THE ARCHIVES
      </footer>
    </div>
  );
}
