import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Shield,
  Zap,
  Flame,
  ArrowLeft,
  Crown,
  Heart,
  Gauge,
  Swords,
  Sparkles,
} from 'lucide-react';
import { Warrior, WarriorRole } from '../types/game';
import { WARRIORS } from '../data/warriors';
import { soundEngine } from '../services/soundEngine';

interface WarriorRosterScreenProps {
  onBackToMainMenu: () => void;
  onSelectAndPlay: (warrior: Warrior) => void;
}

export function WarriorRosterScreen({
  onBackToMainMenu,
  onSelectAndPlay,
}: WarriorRosterScreenProps) {
  const [selectedWarriorId, setSelectedWarriorId] = useState<string>(WARRIORS[0].id);
  const [filterRole, setFilterRole] = useState<string>('ALL');

  const activeWarrior = WARRIORS.find((w) => w.id === selectedWarriorId) || WARRIORS[0];

  const roles: string[] = ['ALL', 'Tank', 'Assassin', 'Mage', 'Vanguard', 'Ronin', 'Warlock'];

  const filtered = WARRIORS.filter((w) => {
    if (filterRole === 'ALL') return true;
    return w.role === filterRole;
  });

  return (
    <div id="warrior-roster-screen" className="relative min-h-screen w-full flex flex-col items-center justify-between bg-neutral-950 px-4 py-6 select-none overflow-x-hidden">
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-950/20 via-neutral-950 to-neutral-950 pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f293710_1px,transparent_1px),linear-gradient(to_bottom,#1f293710_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 w-full max-w-6xl flex items-center justify-between">
        <button
          id="roster-back-menu-btn"
          onClick={() => {
            soundEngine.playButtonClick();
            onBackToMainMenu();
          }}
          className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-neutral-900/80 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 hover:text-white font-tech font-bold text-xs transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>BACK TO MAIN MENU</span>
        </button>

        <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-purple-950/60 border border-purple-500/40 text-purple-300 text-xs font-tech font-bold uppercase shadow-inner">
          <Sparkles className="w-3.5 h-3.5 text-purple-400" />
          <span>ARMOURY & WARRIOR ROSTER</span>
        </div>
      </header>

      {/* Main Roster Stage */}
      <main className="relative z-10 my-auto w-full max-w-6xl py-4">
        {/* Role Filters */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
          {roles.map((role) => (
            <button
              key={role}
              id={`roster-role-${role.toLowerCase()}`}
              onClick={() => {
                soundEngine.playButtonClick();
                setFilterRole(role);
              }}
              className={`px-4 py-1.5 rounded-xl font-tech font-bold text-xs uppercase transition-all ${
                filterRole === role
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                  : 'bg-neutral-900 text-neutral-400 hover:text-neutral-200 border border-neutral-800'
              }`}
            >
              {role}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Warrior Cards List */}
          <div className="lg:col-span-5 grid grid-cols-2 sm:grid-cols-3 gap-3">
            {filtered.map((w) => {
              const isSelected = w.id === selectedWarriorId;
              return (
                <button
                  key={w.id}
                  id={`roster-card-${w.id}`}
                  onClick={() => {
                    soundEngine.playSlash();
                    setSelectedWarriorId(w.id);
                  }}
                  className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer relative overflow-hidden ${
                    isSelected
                      ? 'bg-purple-950/40 border-purple-500 shadow-xl shadow-purple-500/20 scale-[1.03]'
                      : 'bg-neutral-900/80 border-neutral-800 hover:border-neutral-700 opacity-80 hover:opacity-100'
                  }`}
                >
                  <div className="text-3xl mb-1.5">{w.avatar}</div>
                  <div className="font-heading font-black text-sm text-white truncate">{w.name.split(' ')[0]}</div>
                  <div className="font-tech text-xs text-purple-400">{w.role}</div>

                  <div className="mt-2 pt-1 border-t border-neutral-800 flex items-center justify-between text-[10px] font-tech text-neutral-500">
                    <span>HP {w.hp}</span>
                    <span className="text-amber-400">DMG {w.attackPower}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Detailed Inspector Panel */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeWarrior.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="p-6 sm:p-8 rounded-3xl bg-neutral-900/90 border border-neutral-800 shadow-2xl backdrop-blur-xl"
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-4 pb-6 border-b border-neutral-800">
                  <div className="flex items-center space-x-4">
                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${activeWarrior.color} flex items-center justify-center text-4xl shadow-xl shadow-purple-500/20 border border-white/20`}>
                      {activeWarrior.avatar}
                    </div>
                    <div>
                      <span className="font-tech text-xs font-bold text-amber-400 uppercase tracking-widest">
                        {activeWarrior.title}
                      </span>
                      <h1 className="font-heading font-black text-2xl sm:text-3xl text-white tracking-wide uppercase">
                        {activeWarrior.name}
                      </h1>
                      <div className="font-tech text-xs text-neutral-400 mt-0.5">
                        Archetype: <strong className="text-neutral-200">{activeWarrior.role}</strong> • Attack Type: <strong className="text-neutral-200">{activeWarrior.attackType}</strong>
                      </div>
                    </div>
                  </div>

                  <button
                    id="roster-deploy-btn"
                    onClick={() => {
                      soundEngine.playMenuTransition();
                      onSelectAndPlay(activeWarrior);
                    }}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-heading font-bold text-xs uppercase tracking-wider shadow-lg shadow-red-600/30 transition-all cursor-pointer"
                  >
                    DEPLOY THIS WARRIOR
                  </button>
                </div>

                {/* Lore */}
                <p className="mt-4 font-tech text-xs sm:text-sm text-neutral-300 italic bg-neutral-950/60 p-3.5 rounded-xl border border-neutral-800">
                  "{activeWarrior.lore}"
                </p>

                {/* Stats */}
                <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800">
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

                  <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800">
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

                  <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800">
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

                  <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800">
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

                {/* Abilities */}
                <div className="mt-6 space-y-3">
                  <h3 className="font-heading font-bold text-xs text-neutral-400 uppercase tracking-wider">
                    COMBAT ARSENAL
                  </h3>

                  <div className="p-3 rounded-xl bg-neutral-950/60 border border-neutral-800 flex items-start space-x-3">
                    <div className="w-8 h-8 rounded-lg bg-neutral-800 flex items-center justify-center text-xs font-tech font-bold text-neutral-300 shrink-0">
                      J / L-CLK
                    </div>
                    <div>
                      <div className="font-heading font-bold text-xs text-white">
                        {activeWarrior.primaryAttack.name} (Primary Attack)
                      </div>
                      <div className="font-tech text-xs text-neutral-400 mt-0.5">
                        {activeWarrior.primaryAttack.description} • <strong>{activeWarrior.primaryAttack.damage} Base DMG</strong>
                      </div>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-neutral-950/60 border border-neutral-800 flex items-start space-x-3">
                    <div className="w-8 h-8 rounded-lg bg-amber-950/60 border border-amber-500/40 flex items-center justify-center text-xs font-tech font-bold text-amber-400 shrink-0">
                      <Zap className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-heading font-bold text-xs text-amber-300">
                        {activeWarrior.specialSkill.name} ({activeWarrior.specialSkill.key})
                      </div>
                      <div className="font-tech text-xs text-neutral-400 mt-0.5">
                        {activeWarrior.specialSkill.description} • <strong>{activeWarrior.specialSkill.damage} Burst DMG</strong>
                      </div>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-red-950/30 border border-red-500/40 flex items-start space-x-3">
                    <div className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center text-xs font-tech font-bold text-white shrink-0 shadow-lg shadow-red-600/40">
                      <Flame className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-heading font-bold text-xs text-red-300">
                        ULTIMATE: {activeWarrior.ultimateSkill.name} ({activeWarrior.ultimateSkill.key})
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
        6/6 CHAMPIONS UNLOCKED • MASTER EVERY ROLE TO DOMINATE THE ARENA
      </footer>
    </div>
  );
}
