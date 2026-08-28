import React, { useRef, useState, useCallback, useEffect } from 'react';
import { Swords, Zap, Flame, Wind } from 'lucide-react';

interface TouchControlsProps {
  onMove: (vector: { x: number; y: number; active: boolean }) => void;
  onAttack: () => void;
  onSpecial: () => void;
  onUltimate: () => void;
  onDash: () => void;
  energy: number;
  specialCooldownPercent: number; // 0 to 100
  dashCooldownPercent: number; // 0 to 100
  specialName?: string;
  ultimateName?: string;
  disabled?: boolean;
}

export function TouchControls({
  onMove,
  onAttack,
  onSpecial,
  onUltimate,
  onDash,
  energy,
  specialCooldownPercent,
  dashCooldownPercent,
  specialName = 'SKILL',
  ultimateName = 'ULTIMATE',
  disabled = false,
}: TouchControlsProps) {
  const joystickBaseRef = useRef<HTMLDivElement | null>(null);
  const joystickTouchIdRef = useRef<number | null>(null);
  const [stickPosition, setStickPosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isJoystickActive, setIsJoystickActive] = useState<boolean>(false);

  const maxRadius = 45; // pixels max radius for knob

  const handleJoystickStart = useCallback(
    (e: React.TouchEvent) => {
      if (disabled) return;
      const touch = e.changedTouches[0];
      joystickTouchIdRef.current = touch.identifier;
      setIsJoystickActive(true);

      if (!joystickBaseRef.current) return;
      const rect = joystickBaseRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const deltaX = touch.clientX - centerX;
      const deltaY = touch.clientY - centerY;
      const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
      const angle = Math.atan2(deltaY, deltaX);

      const clampedDistance = Math.min(distance, maxRadius);
      const posX = Math.cos(angle) * clampedDistance;
      const posY = Math.sin(angle) * clampedDistance;

      setStickPosition({ x: posX, y: posY });
      const normalizedMagnitude = clampedDistance / maxRadius;
      onMove({
        x: Math.cos(angle) * normalizedMagnitude,
        y: Math.sin(angle) * normalizedMagnitude,
        active: true,
      });
    },
    [disabled, onMove]
  );

  const handleJoystickMove = useCallback(
    (e: React.TouchEvent) => {
      if (disabled || joystickTouchIdRef.current === null) return;
      let targetTouch: React.Touch | null = null;
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === joystickTouchIdRef.current) {
          targetTouch = e.changedTouches[i];
          break;
        }
      }
      if (!targetTouch || !joystickBaseRef.current) return;

      const rect = joystickBaseRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const deltaX = targetTouch.clientX - centerX;
      const deltaY = targetTouch.clientY - centerY;
      const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
      const angle = Math.atan2(deltaY, deltaX);

      const clampedDistance = Math.min(distance, maxRadius);
      const posX = Math.cos(angle) * clampedDistance;
      const posY = Math.sin(angle) * clampedDistance;

      setStickPosition({ x: posX, y: posY });
      const normalizedMagnitude = clampedDistance / maxRadius;
      onMove({
        x: Math.cos(angle) * normalizedMagnitude,
        y: Math.sin(angle) * normalizedMagnitude,
        active: true,
      });
    },
    [disabled, onMove]
  );

  const handleJoystickEnd = useCallback(
    (e: React.TouchEvent) => {
      if (joystickTouchIdRef.current === null) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === joystickTouchIdRef.current) {
          joystickTouchIdRef.current = null;
          setIsJoystickActive(false);
          setStickPosition({ x: 0, y: 0 });
          onMove({ x: 0, y: 0, active: false });
          break;
        }
      }
    },
    [onMove]
  );

  // Clean up if unmounted while touch active
  useEffect(() => {
    return () => {
      onMove({ x: 0, y: 0, active: false });
    };
  }, [onMove]);

  return (
    <div
      id="mobile-touch-controls"
      className="absolute inset-0 pointer-events-none z-30 flex justify-between items-end p-4 sm:p-6 select-none touch-none"
    >
      {/* Left: Virtual Analog Joystick */}
      <div className="relative pointer-events-auto mb-2 ml-1">
        <div
          ref={joystickBaseRef}
          onTouchStart={handleJoystickStart}
          onTouchMove={handleJoystickMove}
          onTouchEnd={handleJoystickEnd}
          onTouchCancel={handleJoystickEnd}
          className={`w-32 h-32 rounded-full border-2 flex items-center justify-center backdrop-blur-md transition-colors relative cursor-pointer shadow-2xl ${
            isJoystickActive
              ? 'bg-red-950/40 border-red-500/70 shadow-red-500/30'
              : 'bg-neutral-900/50 border-neutral-700/60'
          }`}
          style={{ touchAction: 'none' }}
        >
          {/* Inner Guide Cross */}
          <div className="absolute w-12 h-0.5 bg-neutral-600/40" />
          <div className="absolute h-12 w-0.5 bg-neutral-600/40" />

          {/* Movable Joystick Knob */}
          <div
            className={`w-14 h-14 rounded-full border-2 flex items-center justify-center shadow-xl transition-transform ${
              isJoystickActive
                ? 'bg-gradient-to-br from-red-500 to-amber-600 border-white scale-110 shadow-red-500/60'
                : 'bg-gradient-to-br from-neutral-800 to-neutral-900 border-neutral-500'
            }`}
            style={{
              transform: `translate(${stickPosition.x}px, ${stickPosition.y}px)`,
              touchAction: 'none',
            }}
          >
            <div className="w-4 h-4 rounded-full bg-white/40 shadow-inner" />
          </div>
        </div>
        <div className="text-center mt-1 font-tech font-bold text-[10px] text-neutral-400 uppercase tracking-wider pointer-events-none">
          MOVE WARRIOR
        </div>
      </div>

      {/* Right: Combat Buttons Matrix */}
      <div className="relative pointer-events-auto flex flex-col items-end mb-2 mr-1">
        {/* Diamond Arrangement of Action Buttons */}
        <div className="relative w-44 h-44">
          {/* 1. Ultimate Button (Top) */}
          <div className="absolute top-0 right-14 flex flex-col items-center">
            <button
              id="touch-btn-ultimate"
              onTouchStart={(e) => {
                e.preventDefault();
                onUltimate();
              }}
              onClick={onUltimate}
              disabled={energy < 100}
              className={`w-14 h-14 rounded-2xl border-2 flex flex-col items-center justify-center shadow-xl transition-all active:scale-90 ${
                energy >= 100
                  ? 'bg-gradient-to-br from-purple-600 via-pink-600 to-amber-500 border-yellow-300 text-white shadow-purple-500/60 animate-pulse scale-105'
                  : 'bg-neutral-900/70 border-neutral-800 text-neutral-500 opacity-60'
              }`}
              style={{ touchAction: 'none' }}
            >
              <Flame className={`w-5 h-5 ${energy >= 100 ? 'text-yellow-300' : 'text-neutral-500'}`} />
              <span className="font-heading font-black text-[9px] tracking-tight">
                {energy >= 100 ? 'ULT 100%' : `${energy}%`}
              </span>
            </button>
            <span className="font-tech text-[9px] text-neutral-400 font-bold mt-0.5 truncate max-w-[70px]">
              {ultimateName}
            </span>
          </div>

          {/* 2. Special Skill Button (Left) */}
          <div className="absolute top-12 left-0 flex flex-col items-center">
            <button
              id="touch-btn-special"
              onTouchStart={(e) => {
                e.preventDefault();
                onSpecial();
              }}
              onClick={onSpecial}
              disabled={specialCooldownPercent > 0}
              className={`w-13 h-13 rounded-2xl border-2 flex flex-col items-center justify-center shadow-xl transition-all relative overflow-hidden active:scale-90 ${
                specialCooldownPercent > 0
                  ? 'bg-neutral-900/70 border-neutral-800 text-neutral-500'
                  : 'bg-gradient-to-br from-amber-600 to-yellow-600 border-amber-400 text-white shadow-amber-500/40'
              }`}
              style={{ touchAction: 'none' }}
            >
              {/* Cooldown Mask */}
              {specialCooldownPercent > 0 && (
                <div
                  className="absolute inset-0 bg-black/60 pointer-events-none transition-all"
                  style={{ height: `${specialCooldownPercent}%` }}
                />
              )}
              <Zap className="w-5 h-5 text-yellow-200" />
              <span className="font-heading font-bold text-[9px]">SKILL</span>
            </button>
            <span className="font-tech text-[9px] text-neutral-400 font-bold mt-0.5 truncate max-w-[60px]">
              {specialName}
            </span>
          </div>

          {/* 3. Dash / Dodge Button (Bottom-Left) */}
          <div className="absolute bottom-0 left-8 flex flex-col items-center">
            <button
              id="touch-btn-dash"
              onTouchStart={(e) => {
                e.preventDefault();
                onDash();
              }}
              onClick={onDash}
              disabled={dashCooldownPercent > 0}
              className={`w-12 h-12 rounded-2xl border-2 flex flex-col items-center justify-center shadow-xl transition-all relative overflow-hidden active:scale-90 ${
                dashCooldownPercent > 0
                  ? 'bg-neutral-900/70 border-neutral-800 text-neutral-500'
                  : 'bg-gradient-to-br from-cyan-600 to-blue-700 border-cyan-400 text-white shadow-cyan-500/40'
              }`}
              style={{ touchAction: 'none' }}
            >
              {dashCooldownPercent > 0 && (
                <div
                  className="absolute inset-0 bg-black/60 pointer-events-none transition-all"
                  style={{ height: `${dashCooldownPercent}%` }}
                />
              )}
              <Wind className="w-4 h-4 text-cyan-200" />
              <span className="font-heading font-bold text-[8px]">DASH</span>
            </button>
          </div>

          {/* 4. Primary Attack Button (Center / Right - Largest) */}
          <div className="absolute bottom-1 right-0 flex flex-col items-center">
            <button
              id="touch-btn-attack"
              onTouchStart={(e) => {
                e.preventDefault();
                onAttack();
              }}
              onClick={onAttack}
              className="w-18 h-18 rounded-3xl bg-gradient-to-br from-red-600 via-red-500 to-amber-600 border-2 border-red-300 text-white flex flex-col items-center justify-center shadow-2xl shadow-red-600/60 active:scale-90 transition-all cursor-pointer"
              style={{ touchAction: 'none' }}
            >
              <Swords className="w-7 h-7 text-white drop-shadow" />
              <span className="font-heading font-black text-xs tracking-wider">ATTACK</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
