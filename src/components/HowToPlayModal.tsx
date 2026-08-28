import { motion } from 'motion/react';
import {
  BookOpen,
  X,
  Swords,
  Zap,
  Flame,
  Shield,
  Heart,
  Users,
  Compass,
  Smartphone,
} from 'lucide-react';
import { soundEngine } from '../services/soundEngine';

interface HowToPlayModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function HowToPlayModal({ isOpen, onClose }: HowToPlayModalProps) {
  if (!isOpen) return null;

  return (
    <div id="how-to-play-modal" className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 select-none overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="relative w-full max-w-2xl bg-neutral-900 border border-neutral-800 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden my-auto max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-neutral-800 mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-heading font-black text-xl text-white uppercase">
                COMBAT MANUAL & CONTROLS
              </h2>
              <p className="font-tech text-xs text-neutral-400">Everything you need to master the arena</p>
            </div>
          </div>

          <button
            id="close-guide-btn"
            onClick={() => {
              soundEngine.playButtonClick();
              onClose();
            }}
            className="p-2 rounded-xl bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-neutral-400 hover:text-white transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Modules */}
        <div className="space-y-6">
          {/* Module 0: Mobile Touch Controls */}
          <div>
            <h3 className="font-heading font-bold text-sm text-cyan-400 uppercase tracking-wide mb-3 flex items-center space-x-2">
              <Smartphone className="w-4 h-4" />
              <span>MOBILE TOUCH CONTROLS (போன் & டச் ஸ்கிரீன்)</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="p-3.5 rounded-2xl bg-cyan-950/20 border border-cyan-500/30">
                <span className="font-heading font-bold text-xs text-cyan-300 block mb-1">
                  🕹️ Virtual Joystick (இடது பக்கம்)
                </span>
                <p className="font-tech text-xs text-neutral-300 leading-relaxed">
                  Touch & drag on the left joystick circle to move and aim your warrior smoothly in 360 degrees.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-red-950/20 border border-red-500/30">
                <span className="font-heading font-bold text-xs text-red-300 block mb-1">
                  ⚔️ Action Buttons (வலது பக்கம்)
                </span>
                <p className="font-tech text-xs text-neutral-300 leading-relaxed">
                  <strong>ATK:</strong> Basic Strike • <strong>SKILL:</strong> Special Move • <strong>ULT:</strong> Fury Blast (100% Energy) • <strong>DASH:</strong> Dodge
                </p>
              </div>
            </div>
          </div>

          {/* Module 1: Single Player Keyboard Controls */}
          <div>
            <h3 className="font-heading font-bold text-sm text-amber-400 uppercase tracking-wide mb-3 flex items-center space-x-2">
              <Compass className="w-4 h-4" />
              <span>DESKTOP / KEYBOARD CONTROLS</span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800">
                <span className="block font-heading font-bold text-xs text-white">WASD / ARROWS</span>
                <span className="font-tech text-xs text-neutral-400">Move Warrior</span>
              </div>

              <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800">
                <span className="block font-heading font-bold text-xs text-red-400">J / SPACE / L-CLK</span>
                <span className="font-tech text-xs text-neutral-400">Basic Attack</span>
              </div>

              <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800">
                <span className="block font-heading font-bold text-xs text-amber-400">K / E</span>
                <span className="font-tech text-xs text-neutral-400">Special Skill</span>
              </div>

              <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800">
                <span className="block font-heading font-bold text-xs text-yellow-400">U / Q</span>
                <span className="font-tech text-xs text-neutral-400">Ultimate Cataclysm</span>
              </div>
            </div>
          </div>

          {/* Module 2: Local 2-Player Split Controls */}
          <div>
            <h3 className="font-heading font-bold text-sm text-purple-400 uppercase tracking-wide mb-3 flex items-center space-x-2">
              <Users className="w-4 h-4" />
              <span>LOCAL 2-PLAYER DUEL CONTROLS</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-2xl bg-red-950/20 border border-red-500/30">
                <span className="font-heading font-bold text-xs text-red-300 block mb-1">PLAYER 1 (LEFT)</span>
                <p className="font-tech text-xs text-neutral-300">
                  <strong>Move:</strong> W, A, S, D<br />
                  <strong>Attack:</strong> J / Space<br />
                  <strong>Skill:</strong> K • <strong>Ultimate:</strong> U / Q • <strong>Dash:</strong> L
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-cyan-950/20 border border-cyan-500/30">
                <span className="font-heading font-bold text-xs text-cyan-300 block mb-1">PLAYER 2 (RIGHT)</span>
                <p className="font-tech text-xs text-neutral-300">
                  <strong>Move:</strong> Arrow Keys / I, J, K, L<br />
                  <strong>Attack:</strong> Numpad 1 / O<br />
                  <strong>Skill:</strong> Numpad 2 / P • <strong>Ultimate:</strong> Numpad 0
                </p>
              </div>
            </div>
          </div>

          {/* Module 3: Dynamic Power-ups Guide */}
          <div>
            <h3 className="font-heading font-bold text-sm text-emerald-400 uppercase tracking-wide mb-3 flex items-center space-x-2">
              <Zap className="w-4 h-4" />
              <span>ARENA POWER-UP BEACONS</span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <div className="p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 flex items-center space-x-2.5">
                <span className="text-xl">💚</span>
                <div>
                  <div className="font-heading font-bold text-xs text-emerald-400">Health Elixir</div>
                  <div className="font-tech text-[10px] text-neutral-400">+40% Max HP Heal</div>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 flex items-center space-x-2.5">
                <span className="text-xl">⚡</span>
                <div>
                  <div className="font-heading font-bold text-xs text-cyan-400">Hyper Speed</div>
                  <div className="font-tech text-[10px] text-neutral-400">+60% Speed (8s)</div>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 flex items-center space-x-2.5">
                <span className="text-xl">💥</span>
                <div>
                  <div className="font-heading font-bold text-xs text-orange-400">Quad Damage</div>
                  <div className="font-tech text-[10px] text-neutral-400">2.5x Damage (7s)</div>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 flex items-center space-x-2.5">
                <span className="text-xl">🛡️</span>
                <div>
                  <div className="font-heading font-bold text-xs text-purple-400">Aegis Shield</div>
                  <div className="font-tech text-[10px] text-neutral-400">Blocks next 3 Hits</div>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 flex items-center space-x-2.5">
                <span className="text-xl">⚡</span>
                <div>
                  <div className="font-heading font-bold text-xs text-yellow-400">Thunder Surge</div>
                  <div className="font-tech text-[10px] text-neutral-400">Auto Zaps Nearby Foes</div>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 flex items-center space-x-2.5">
                <span className="text-xl">💣</span>
                <div>
                  <div className="font-heading font-bold text-xs text-red-400">Tactical Nuke</div>
                  <div className="font-tech text-[10px] text-neutral-400">150 AOE Wipeout</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-neutral-800 flex justify-end">
          <button
            onClick={() => {
              soundEngine.playButtonClick();
              onClose();
            }}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-amber-600 text-white font-heading font-bold text-xs uppercase tracking-wider shadow-lg shadow-red-600/30 cursor-pointer"
          >
            GOT IT, LET'S FIGHT!
          </button>
        </div>
      </motion.div>
    </div>
  );
}
