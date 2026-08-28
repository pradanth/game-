import { motion } from 'motion/react';
import {
  Settings,
  X,
  Volume2,
  VolumeX,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { GameSettings } from '../types/game';
import { soundEngine } from '../services/soundEngine';

interface SettingsModalProps {
  isOpen: boolean;
  settings: GameSettings;
  onUpdateSettings: (settings: GameSettings) => void;
  onClose: () => void;
}

export function SettingsModal({
  isOpen,
  settings,
  onUpdateSettings,
  onClose,
}: SettingsModalProps) {
  if (!isOpen) return null;

  const toggleSound = () => {
    const updated = { ...settings, soundEnabled: !settings.soundEnabled };
    soundEngine.setMuted(!updated.soundEnabled);
    onUpdateSettings(updated);
  };

  const toggleBgm = () => {
    const updated = { ...settings, bgmEnabled: !settings.bgmEnabled };
    soundEngine.setBgmMuted(!updated.bgmEnabled);
    onUpdateSettings(updated);
  };

  const toggleShake = () => {
    onUpdateSettings({ ...settings, screenShake: !settings.screenShake });
  };

  const toggleDamageNumbers = () => {
    onUpdateSettings({ ...settings, showDamageNumbers: !settings.showDamageNumbers });
  };

  return (
    <div id="settings-modal" className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 select-none">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="relative w-full max-w-lg bg-neutral-900 border border-neutral-800 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-neutral-800 mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-neutral-800 border border-neutral-700 flex items-center justify-center text-neutral-300">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-heading font-black text-xl text-white uppercase">
                ARENA SETTINGS
              </h2>
              <p className="font-tech text-xs text-neutral-400">Configure sound, visuals & controls</p>
            </div>
          </div>

          <button
            id="close-settings-btn"
            onClick={() => {
              soundEngine.playButtonClick();
              onClose();
            }}
            className="p-2 rounded-xl bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-neutral-400 hover:text-white transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Settings Options */}
        <div className="space-y-4">
          {/* Sound FX Toggle */}
          <div className="p-3.5 rounded-2xl bg-neutral-950 border border-neutral-800 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {settings.soundEnabled ? (
                <Volume2 className="w-5 h-5 text-emerald-400" />
              ) : (
                <VolumeX className="w-5 h-5 text-neutral-500" />
              )}
              <div>
                <div className="font-heading font-bold text-xs text-white">SOUND EFFECTS (SFX)</div>
                <div className="font-tech text-[10px] text-neutral-400">Synthesized combat hits, slashes, powerups</div>
              </div>
            </div>

            <button
              onClick={toggleSound}
              className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${
                settings.soundEnabled ? 'bg-red-600' : 'bg-neutral-800'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform transform ${
                  settings.soundEnabled ? 'translate-x-7' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* BGM Toggle */}
          <div className="p-3.5 rounded-2xl bg-neutral-950 border border-neutral-800 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Sparkles className="w-5 h-5 text-amber-400" />
              <div>
                <div className="font-heading font-bold text-xs text-white">BATTLE SYNTH BGM</div>
                <div className="font-tech text-[10px] text-neutral-400">Procedural 136 BPM dynamic combat pulse</div>
              </div>
            </div>

            <button
              onClick={toggleBgm}
              className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${
                settings.bgmEnabled ? 'bg-amber-600' : 'bg-neutral-800'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform transform ${
                  settings.bgmEnabled ? 'translate-x-7' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Screen Shake Toggle */}
          <div className="p-3.5 rounded-2xl bg-neutral-950 border border-neutral-800 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Smartphone className="w-5 h-5 text-cyan-400" />
              <div>
                <div className="font-heading font-bold text-xs text-white">COMBAT SCREEN SHAKE</div>
                <div className="font-tech text-[10px] text-neutral-400">Impact recoil and explosive camera shake</div>
              </div>
            </div>

            <button
              onClick={toggleShake}
              className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${
                settings.screenShake ? 'bg-cyan-600' : 'bg-neutral-800'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform transform ${
                  settings.screenShake ? 'translate-x-7' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Floating Damage Numbers */}
          <div className="p-3.5 rounded-2xl bg-neutral-950 border border-neutral-800 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Sparkles className="w-5 h-5 text-purple-400" />
              <div>
                <div className="font-heading font-bold text-xs text-white">FLOATING COMBAT TEXT</div>
                <div className="font-tech text-[10px] text-neutral-400">Damage numbers, critical strikes and heals</div>
              </div>
            </div>

            <button
              onClick={toggleDamageNumbers}
              className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${
                settings.showDamageNumbers ? 'bg-purple-600' : 'bg-neutral-800'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform transform ${
                  settings.showDamageNumbers ? 'translate-x-7' : 'translate-x-1'
                }`}
              />
            </button>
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
            SAVE PREFERENCES
          </button>
        </div>
      </motion.div>
    </div>
  );
}
