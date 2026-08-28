import { useEffect, useRef, useState, useCallback } from 'react';
import {
  Shield,
  Zap,
  Flame,
  Volume2,
  VolumeX,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Heart,
  Award,
  Smartphone,
} from 'lucide-react';
import {
  Warrior,
  Arena,
  GameMode,
  Difficulty,
  BattleResults,
  PowerUp,
  PowerUpType,
  Projectile,
  Particle,
  FloatingText,
  CombatEntity,
} from '../types/game';
import { soundEngine } from '../services/soundEngine';
import { TouchControls } from './TouchControls';

interface BattleArenaProps {
  gameMode: GameMode;
  difficulty: Difficulty;
  p1Warrior: Warrior;
  p2Warrior?: Warrior;
  arena: Arena;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onBattleEnd: (results: BattleResults) => void;
  onExitToMenu: () => void;
}

export function BattleArena({
  gameMode,
  difficulty,
  p1Warrior,
  p2Warrior,
  arena,
  soundEnabled,
  onToggleSound,
  onBattleEnd,
  onExitToMenu,
}: BattleArenaProps) {
  const is2Player = gameMode === 'MULTI_LOCAL';
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Match State
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [matchTime, setMatchTime] = useState<number>(0);
  const [currentWave, setCurrentWave] = useState<number>(1);
  const [totalWaves] = useState<number>(gameMode === 'SINGLE_CAMPAIGN' ? 5 : 1);
  const [p1HpState, setP1HpState] = useState<number>(p1Warrior.hp);
  const [p1MaxHp] = useState<number>(p1Warrior.hp);
  const [p1EnergyState, setP1EnergyState] = useState<number>(0);
  const [p1ComboState, setP1ComboState] = useState<number>(0);
  const [p1ScoreState, setP1ScoreState] = useState<number>(0);
  const [p1BuffsState, setP1BuffsState] = useState<CombatEntity['activeBuffs']>({
    speedBoost: 0,
    quadDamage: 0,
    shieldCharges: 0,
    thunderSurge: 0,
  });

  const [p2HpState, setP2HpState] = useState<number>(p2Warrior?.hp || 100);
  const [p2MaxHp] = useState<number>(p2Warrior?.hp || 100);
  const [p2EnergyState, setP2EnergyState] = useState<number>(0);

  // Touch Controls State
  const [showTouchControls, setShowTouchControls] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return (
        'ontouchstart' in window ||
        navigator.maxTouchPoints > 0 ||
        window.innerWidth < 1024
      );
    }
    return true;
  });
  const [specialCdPercent, setSpecialCdPercent] = useState<number>(0);
  const [dashCdPercent, setDashCdPercent] = useState<number>(0);
  const touchJoystickVector = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  // Keys tracking
  const keysPressed = useRef<{ [key: string]: boolean }>({});

  // Combat Entities Ref
  const gameState = useRef<{
    p1: CombatEntity;
    p2?: CombatEntity;
    enemies: CombatEntity[];
    powerups: PowerUp[];
    projectiles: Projectile[];
    particles: Particle[];
    floatingTexts: FloatingText[];
    width: number;
    height: number;
    lastTime: number;
    spawnTimer: number;
    powerupTimer: number;
    hazardTimer: number;
    hazardState: number;
    shake: number;
    matchEnded: boolean;
    wave: number;
    kills: number;
    startTime: number;
  }>({
    p1: {
      id: 'player-1',
      isPlayer: true,
      playerIndex: 1,
      name: p1Warrior.name,
      warriorId: p1Warrior.id,
      x: 200,
      y: 300,
      vx: 0,
      vy: 0,
      radius: 22,
      hp: p1Warrior.hp,
      maxHp: p1Warrior.hp,
      energy: 0,
      maxEnergy: 100,
      speed: p1Warrior.speed,
      attackPower: p1Warrior.attackPower,
      defense: p1Warrior.defense,
      facing: 0,
      state: 'idle',
      attackCooldown: 0,
      specialCooldown: 0,
      maxSpecialCooldown: p1Warrior.specialSkill.cooldown * 1000,
      dashCooldown: 0,
      dashTimer: 0,
      isInvulnerable: false,
      invulnerableTimer: 0,
      activeBuffs: {
        speedBoost: 0,
        quadDamage: 0,
        shieldCharges: 0,
        thunderSurge: 0,
      },
      kills: 0,
      damageDealt: 0,
      damageTaken: 0,
      powerupsCollected: 0,
      score: 0,
      combo: 0,
      maxCombo: 0,
      comboTimer: 0,
    },
    p2: is2Player && p2Warrior
      ? {
          id: 'player-2',
          isPlayer: true,
          playerIndex: 2,
          name: p2Warrior.name,
          warriorId: p2Warrior.id,
          x: 600,
          y: 300,
          vx: 0,
          vy: 0,
          radius: 22,
          hp: p2Warrior.hp,
          maxHp: p2Warrior.hp,
          energy: 0,
          maxEnergy: 100,
          speed: p2Warrior.speed,
          attackPower: p2Warrior.attackPower,
          defense: p2Warrior.defense,
          facing: Math.PI,
          state: 'idle',
          attackCooldown: 0,
          specialCooldown: 0,
          maxSpecialCooldown: p2Warrior.specialSkill.cooldown * 1000,
          dashCooldown: 0,
          dashTimer: 0,
          isInvulnerable: false,
          invulnerableTimer: 0,
          activeBuffs: {
            speedBoost: 0,
            quadDamage: 0,
            shieldCharges: 0,
            thunderSurge: 0,
          },
          kills: 0,
          damageDealt: 0,
          damageTaken: 0,
          powerupsCollected: 0,
          score: 0,
          combo: 0,
          maxCombo: 0,
          comboTimer: 0,
        }
      : undefined,
    enemies: [],
    powerups: [],
    projectiles: [],
    particles: [],
    floatingTexts: [],
    width: 800,
    height: 600,
    lastTime: performance.now(),
    spawnTimer: 0,
    powerupTimer: 0,
    hazardTimer: 0,
    hazardState: 0,
    shake: 0,
    matchEnded: false,
    wave: 1,
    kills: 0,
    startTime: Date.now(),
  });

  // Spawn dynamic Power-up
  const spawnPowerUp = useCallback((x?: number, y?: number, typeOverride?: PowerUpType) => {
    const s = gameState.current;
    const types: PowerUpType[] = ['HEALTH', 'SPEED', 'QUAD_DAMAGE', 'SHIELD', 'THUNDER_SURGE', 'NUKE'];
    const selectedType = typeOverride || types[Math.floor(Math.random() * types.length)];
    const margin = 80;
    const posX = x !== undefined ? x : margin + Math.random() * (s.width - margin * 2);
    const posY = y !== undefined ? y : margin + Math.random() * (s.height - margin * 2);

    const newPowerUp: PowerUp = {
      id: 'pow-' + Date.now() + '-' + Math.random(),
      x: posX,
      y: posY,
      type: selectedType,
      duration: 8000,
      radius: 18,
      createdAt: Date.now(),
      pulseTimer: 0,
    };
    s.powerups.push(newPowerUp);

    // Particle burst on spawn
    for (let i = 0; i < 12; i++) {
      const angle = (Math.PI * 2 * i) / 12;
      s.particles.push({
        x: posX,
        y: posY,
        vx: Math.cos(angle) * 2,
        vy: Math.sin(angle) * 2,
        radius: 3,
        color: '#facc15',
        alpha: 1,
        decay: 0.03,
        life: 0,
        maxLife: 30,
      });
    }
  }, []);

  // Spawn Enemy Mob
  const spawnEnemy = useCallback((isBoss: boolean = false) => {
    const s = gameState.current;
    const margin = 50;
    // Spawn along perimeter
    const side = Math.floor(Math.random() * 4);
    let posX = margin;
    let posY = margin;
    if (side === 0) { posX = Math.random() * s.width; posY = margin; }
    else if (side === 1) { posX = s.width - margin; posY = Math.random() * s.height; }
    else if (side === 2) { posX = Math.random() * s.width; posY = s.height - margin; }
    else { posX = margin; posY = Math.random() * s.height; }

    const difficultyMultiplier =
      difficulty === 'NIGHTMARE' ? 1.8 : difficulty === 'HARD' ? 1.4 : difficulty === 'MEDIUM' ? 1.0 : 0.8;

    const baseHp = isBoss ? 350 * difficultyMultiplier : 60 * difficultyMultiplier;
    const attackPower = isBoss ? 35 * difficultyMultiplier : 15 * difficultyMultiplier;
    const speed = isBoss ? 2.5 : (3.5 + Math.random() * 1.5) * (difficulty === 'NIGHTMARE' ? 1.2 : 1);

    const enemy: CombatEntity = {
      id: 'enemy-' + Date.now() + '-' + Math.random(),
      isPlayer: false,
      playerIndex: 0,
      name: isBoss ? 'APEX COLOSSUS (BOSS)' : 'Void Minion',
      warriorId: isBoss ? 'boss' : 'minion',
      x: posX,
      y: posY,
      vx: 0,
      vy: 0,
      radius: isBoss ? 38 : 18,
      hp: baseHp,
      maxHp: baseHp,
      energy: 0,
      maxEnergy: 100,
      speed: speed,
      attackPower: attackPower,
      defense: isBoss ? 20 : 5,
      facing: 0,
      state: 'idle',
      attackCooldown: 0,
      specialCooldown: 0,
      maxSpecialCooldown: 4000,
      dashCooldown: 0,
      dashTimer: 0,
      isInvulnerable: false,
      invulnerableTimer: 0,
      activeBuffs: {
        speedBoost: 0,
        quadDamage: 0,
        shieldCharges: 0,
        thunderSurge: 0,
      },
      kills: 0,
      damageDealt: 0,
      damageTaken: 0,
      powerupsCollected: 0,
      score: 0,
      combo: 0,
      maxCombo: 0,
      comboTimer: 0,
      isBoss: isBoss,
      aiState: 'chase',
    };
    s.enemies.push(enemy);
  }, [difficulty]);

  // Initial wave setup
  useEffect(() => {
    soundEngine.startBattleBGM();
    // Spawn initial wave
    if (!is2Player) {
      if (gameMode === 'SINGLE_CAMPAIGN') {
        for (let i = 0; i < 3; i++) spawnEnemy(false);
      } else if (gameMode === 'SINGLE_SURVIVAL') {
        for (let i = 0; i < 5; i++) spawnEnemy(false);
      } else {
        // Quick Duel: 1 Elite Bot
        spawnEnemy(true);
      }
    }
    // Spawn 2 starter powerups
    spawnPowerUp();
    spawnPowerUp();

    return () => {
      soundEngine.stopBattleBGM();
    };
  }, [gameMode, is2Player, spawnEnemy, spawnPowerUp]);

  // Keyboard Event Listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysPressed.current[e.key.toLowerCase()] = true;
      keysPressed.current[e.code] = true;

      // Pause toggle
      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        setIsPaused((prev) => !prev);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current[e.key.toLowerCase()] = false;
      keysPressed.current[e.code] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Main Canvas & Game Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;

    const handleResize = () => {
      if (containerRef.current && canvas) {
        const rect = containerRef.current.getBoundingClientRect();
        canvas.width = rect.width;
        canvas.height = rect.height;
        gameState.current.width = rect.width;
        gameState.current.height = rect.height;
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    // Primary Attack Handler
    const triggerAttack = (attacker: CombatEntity, warrior: Warrior) => {
      if (attacker.attackCooldown > 0 || attacker.hp <= 0) return;
      attacker.attackCooldown = (1 / warrior.attackSpeed) * 1000;
      attacker.state = 'attacking';

      const isQuad = attacker.activeBuffs.quadDamage > 0;
      const dmgMultiplier = isQuad ? 2.5 : 1;
      const isCrit = Math.random() * 100 < warrior.critRate;
      const finalDmg = Math.round(
        (warrior.primaryAttack.damage + attacker.attackPower * 0.4) * dmgMultiplier * (isCrit ? 1.75 : 1)
      );

      if (warrior.attackType === 'MELEE_SLASH' || warrior.attackType === 'THUNDER_STRIKE') {
        soundEngine.playSlash();
        // Slash Projectile Wave
        gameState.current.projectiles.push({
          id: 'proj-' + Math.random(),
          ownerId: attacker.id,
          x: attacker.x + Math.cos(attacker.facing) * 25,
          y: attacker.y + Math.sin(attacker.facing) * 25,
          vx: Math.cos(attacker.facing) * 9,
          vy: Math.sin(attacker.facing) * 9,
          radius: warrior.attackRange * 0.4,
          damage: finalDmg,
          color: warrior.hexColor,
          type: 'slash',
          pierce: true,
          duration: 0,
          maxDuration: 180,
          isCrit,
        });
      } else {
        // Ranged / Magic Ball
        soundEngine.playShoot();
        gameState.current.projectiles.push({
          id: 'proj-' + Math.random(),
          ownerId: attacker.id,
          x: attacker.x + Math.cos(attacker.facing) * 25,
          y: attacker.y + Math.sin(attacker.facing) * 25,
          vx: Math.cos(attacker.facing) * 12,
          vy: Math.sin(attacker.facing) * 12,
          radius: 10,
          damage: finalDmg,
          color: warrior.hexColor,
          type: warrior.attackType === 'RANGED_PROJECTILE' ? 'kunai' : 'fireball',
          pierce: false,
          duration: 0,
          maxDuration: 1200,
          isCrit,
        });
      }

      // Add energy on attack
      attacker.energy = Math.min(attacker.maxEnergy, attacker.energy + 8);
    };

    // Special Skill Handler
    const triggerSpecial = (attacker: CombatEntity, warrior: Warrior) => {
      if (attacker.specialCooldown > 0 || attacker.hp <= 0) return;
      attacker.specialCooldown = attacker.maxSpecialCooldown;
      soundEngine.playSkill();

      const skill = warrior.specialSkill;
      const isQuad = attacker.activeBuffs.quadDamage > 0;
      const dmg = Math.round(skill.damage * (isQuad ? 2.5 : 1));

      if (skill.effectType === 'DASH') {
        // Rocket Dash forward
        attacker.vx = Math.cos(attacker.facing) * 18;
        attacker.vy = Math.sin(attacker.facing) * 18;
        attacker.isInvulnerable = true;
        attacker.invulnerableTimer = 350;

        // AOE impact around path
        gameState.current.projectiles.push({
          id: 'dash-hit-' + Math.random(),
          ownerId: attacker.id,
          x: attacker.x,
          y: attacker.y,
          vx: Math.cos(attacker.facing) * 12,
          vy: Math.sin(attacker.facing) * 12,
          radius: 40,
          damage: dmg,
          color: warrior.hexColor,
          type: 'slash',
          pierce: true,
          duration: 0,
          maxDuration: 250,
          isCrit: true,
        });
      } else if (skill.effectType === 'SHIELD') {
        // Aegis shield charges
        attacker.activeBuffs.shieldCharges += 2;
        attacker.hp = Math.min(attacker.maxHp, attacker.hp + 20);
        gameState.current.floatingTexts.push({
          id: 'float-' + Math.random(),
          text: 'SHIELD MATRIX +20 HP',
          x: attacker.x,
          y: attacker.y - 30,
          vy: -1.2,
          color: '#38bdf8',
          size: 14,
          alpha: 1,
          isCrit: false,
        });
      } else if (skill.effectType === 'BURST' || skill.effectType === 'AOE') {
        // Ring of burst shockwaves
        for (let i = 0; i < 8; i++) {
          const angle = (Math.PI * 2 * i) / 8;
          gameState.current.projectiles.push({
            id: 'burst-' + Math.random(),
            ownerId: attacker.id,
            x: attacker.x,
            y: attacker.y,
            vx: Math.cos(angle) * 8,
            vy: Math.sin(angle) * 8,
            radius: 12,
            damage: Math.round(dmg * 0.7),
            color: warrior.hexColor,
            type: 'fireball',
            pierce: true,
            duration: 0,
            maxDuration: 400,
          });
        }
      } else if (skill.effectType === 'VORTEX') {
        // Void singularity
        gameState.current.projectiles.push({
          id: 'vortex-' + Math.random(),
          ownerId: attacker.id,
          x: attacker.x + Math.cos(attacker.facing) * 120,
          y: attacker.y + Math.sin(attacker.facing) * 120,
          vx: 0,
          vy: 0,
          radius: 70,
          damage: dmg,
          color: '#a855f7',
          type: 'voidOrb',
          pierce: true,
          duration: 0,
          maxDuration: 1500,
        });
      }
    };

    // Ultimate Cataclysm Handler
    const triggerUltimate = (attacker: CombatEntity, warrior: Warrior) => {
      if (attacker.energy < 100 || attacker.hp <= 0) return;
      attacker.energy = 0;
      soundEngine.playUltimate();
      gameState.current.shake = 25; // Massive screen shake

      const ult = warrior.ultimateSkill;
      const isQuad = attacker.activeBuffs.quadDamage > 0;
      const dmg = Math.round(ult.damage * (isQuad ? 2.5 : 1));

      // Global Arena Shockwave
      for (let i = 0; i < 16; i++) {
        const angle = (Math.PI * 2 * i) / 16;
        gameState.current.projectiles.push({
          id: 'ult-' + Math.random(),
          ownerId: attacker.id,
          x: attacker.x,
          y: attacker.y,
          vx: Math.cos(angle) * 11,
          vy: Math.sin(angle) * 11,
          radius: 20,
          damage: dmg,
          color: '#ef4444',
          type: 'laser',
          pierce: true,
          duration: 0,
          maxDuration: 800,
          isCrit: true,
        });
      }

      gameState.current.floatingTexts.push({
        id: 'float-ult-' + Math.random(),
        text: `ULTIMATE: ${ult.name.toUpperCase()}!`,
        x: attacker.x,
        y: attacker.y - 45,
        vy: -1.5,
        color: '#facc15',
        size: 20,
        alpha: 1,
        isCrit: true,
      });
    };

    // Main Game Loop Function
    const loop = (timestamp: number) => {
      const s = gameState.current;
      const dt = Math.min(50, timestamp - s.lastTime);
      s.lastTime = timestamp;

      if (!isPaused && !s.matchEnded) {
        setMatchTime(Math.floor((Date.now() - s.startTime) / 1000));

        // 1. Process Input for Player 1
        const p1 = s.p1;
        if (p1.hp > 0) {
          let dx = 0;
          let dy = 0;
          if (keysPressed.current['w'] || keysPressed.current['arrowup']) dy -= 1;
          if (keysPressed.current['s'] || keysPressed.current['arrowdown']) dy += 1;
          if (keysPressed.current['a'] || keysPressed.current['arrowleft']) dx -= 1;
          if (keysPressed.current['d'] || keysPressed.current['arrowright']) dx += 1;

          // Touch Joystick Input Check
          const touchVec = touchJoystickVector.current;
          if (touchVec.active && (touchVec.x !== 0 || touchVec.y !== 0)) {
            const speed = p1.speed * (p1.activeBuffs.speedBoost > 0 ? 1.6 : 1);
            p1.vx = touchVec.x * speed;
            p1.vy = touchVec.y * speed;
            p1.facing = Math.atan2(touchVec.y, touchVec.x);
            p1.state = 'moving';
          } else if (dx !== 0 || dy !== 0) {
            const mag = Math.sqrt(dx * dx + dy * dy);
            const speed = p1.speed * (p1.activeBuffs.speedBoost > 0 ? 1.6 : 1);
            p1.vx = (dx / mag) * speed;
            p1.vy = (dy / mag) * speed;
            p1.facing = Math.atan2(dy, dx);
            p1.state = 'moving';
          } else {
            p1.vx *= 0.8;
            p1.vy *= 0.8;
            p1.state = 'idle';
          }

          // P1 Attack (J / Space / KeyJ)
          if (keysPressed.current['j'] || keysPressed.current[' '] || keysPressed.current['keyj']) {
            triggerAttack(p1, p1Warrior);
          }

          // P1 Special (K / E / KeyK)
          if (keysPressed.current['k'] || keysPressed.current['e'] || keysPressed.current['keyk']) {
            triggerSpecial(p1, p1Warrior);
          }

          // P1 Ultimate (U / Q / KeyU)
          if (keysPressed.current['u'] || keysPressed.current['q'] || keysPressed.current['keyu']) {
            triggerUltimate(p1, p1Warrior);
          }

          // P1 Dash (L / Shift / KeyL)
          if (keysPressed.current['l'] || keysPressed.current['shift'] || keysPressed.current['keyl']) {
            if (p1.dashCooldown <= 0) {
              p1.dashCooldown = 1500;
              p1.isInvulnerable = true;
              p1.invulnerableTimer = 250;
              p1.vx = Math.cos(p1.facing) * 15;
              p1.vy = Math.sin(p1.facing) * 15;
              soundEngine.playDash();
            }
          }

          // Update position & constrain to arena bounds
          p1.x += p1.vx;
          p1.y += p1.vy;
          p1.x = Math.max(p1.radius + 15, Math.min(s.width - p1.radius - 15, p1.x));
          p1.y = Math.max(p1.radius + 15, Math.min(s.height - p1.radius - 15, p1.y));

          // Cooldown updates
          if (p1.attackCooldown > 0) p1.attackCooldown -= dt;
          if (p1.specialCooldown > 0) p1.specialCooldown -= dt;
          if (p1.dashCooldown > 0) p1.dashCooldown -= dt;
          if (p1.invulnerableTimer > 0) {
            p1.invulnerableTimer -= dt;
            if (p1.invulnerableTimer <= 0) p1.isInvulnerable = false;
          }

          // Active Buff Timers
          if (p1.activeBuffs.speedBoost > 0) p1.activeBuffs.speedBoost -= dt;
          if (p1.activeBuffs.quadDamage > 0) p1.activeBuffs.quadDamage -= dt;
          if (p1.activeBuffs.thunderSurge > 0) {
            p1.activeBuffs.thunderSurge -= dt;
            // Automated lightning zaps
            if (Math.random() < 0.08 && s.enemies.length > 0) {
              const target = s.enemies[0];
              target.hp -= 20;
              soundEngine.playCrit();
              s.floatingTexts.push({
                id: 'surge-' + Math.random(),
                text: '⚡ 20',
                x: target.x,
                y: target.y - 20,
                vy: -1,
                color: '#facc15',
                size: 14,
                alpha: 1,
                isCrit: true,
              });
            }
          }

          // Combo Timer
          if (p1.comboTimer > 0) {
            p1.comboTimer -= dt;
            if (p1.comboTimer <= 0) p1.combo = 0;
          }

          // Sync React state
          setP1HpState(p1.hp);
          setP1EnergyState(p1.energy);
          setP1ComboState(p1.combo);
          setP1ScoreState(p1.score);
          setP1BuffsState({ ...p1.activeBuffs });
          setSpecialCdPercent(
            p1.specialCooldown > 0
              ? Math.round((p1.specialCooldown / p1.maxSpecialCooldown) * 100)
              : 0
          );
          setDashCdPercent(
            p1.dashCooldown > 0 ? Math.round((p1.dashCooldown / 1500) * 100) : 0
          );
        }

        // 2. Process Input for Player 2 (if local 2P)
        if (is2Player && s.p2 && p2Warrior && s.p2.hp > 0) {
          const p2 = s.p2;
          let p2dx = 0;
          let p2dy = 0;
          if (keysPressed.current['arrowup'] || keysPressed.current['i']) p2dy -= 1;
          if (keysPressed.current['arrowdown'] || keysPressed.current['k']) p2dy += 1;
          if (keysPressed.current['arrowleft'] || keysPressed.current['j']) p2dx -= 1;
          if (keysPressed.current['arrowright'] || keysPressed.current['l']) p2dx += 1;

          if (p2dx !== 0 || p2dy !== 0) {
            const mag = Math.sqrt(p2dx * p2dx + p2dy * p2dy);
            p2.vx = (p2dx / mag) * p2.speed;
            p2.vy = (p2dy / mag) * p2.speed;
            p2.facing = Math.atan2(p2dy, p2dx);
          } else {
            p2.vx *= 0.8;
            p2.vy *= 0.8;
          }

          // P2 Attacks (Numpad or alternative keys: 1, 2, 3, 0)
          if (keysPressed.current['1'] || keysPressed.current['numpad1'] || keysPressed.current['o']) {
            triggerAttack(p2, p2Warrior);
          }
          if (keysPressed.current['2'] || keysPressed.current['numpad2'] || keysPressed.current['p']) {
            triggerSpecial(p2, p2Warrior);
          }
          if (keysPressed.current['0'] || keysPressed.current['numpad0']) {
            triggerUltimate(p2, p2Warrior);
          }

          p2.x += p2.vx;
          p2.y += p2.vy;
          p2.x = Math.max(p2.radius + 15, Math.min(s.width - p2.radius - 15, p2.x));
          p2.y = Math.max(p2.radius + 15, Math.min(s.height - p2.radius - 15, p2.y));

          if (p2.attackCooldown > 0) p2.attackCooldown -= dt;
          if (p2.specialCooldown > 0) p2.specialCooldown -= dt;
          if (p2.dashCooldown > 0) p2.dashCooldown -= dt;

          setP2HpState(p2.hp);
          setP2EnergyState(p2.energy);
        }

        // 3. Process AI Enemies
        s.enemies.forEach((enemy) => {
          if (enemy.hp <= 0) return;

          // Target nearest player
          const target = s.p1;
          const edx = target.x - enemy.x;
          const edy = target.y - enemy.y;
          const dist = Math.sqrt(edx * edx + edy * edy);
          enemy.facing = Math.atan2(edy, edx);

          if (dist > 50) {
            enemy.vx = (edx / dist) * enemy.speed;
            enemy.vy = (edy / dist) * enemy.speed;
          } else {
            enemy.vx = 0;
            enemy.vy = 0;
            // Melee attack target
            if (enemy.attackCooldown <= 0) {
              enemy.attackCooldown = 800;
              if (!target.isInvulnerable) {
                if (target.activeBuffs.shieldCharges > 0) {
                  target.activeBuffs.shieldCharges -= 1;
                  soundEngine.playHit();
                  s.floatingTexts.push({
                    id: 'blocked-' + Math.random(),
                    text: 'BLOCKED!',
                    x: target.x,
                    y: target.y - 25,
                    vy: -1,
                    color: '#38bdf8',
                    size: 14,
                    alpha: 1,
                    isCrit: false,
                  });
                } else {
                  const actualDmg = Math.max(5, enemy.attackPower - target.defense * 0.3);
                  target.hp = Math.max(0, target.hp - actualDmg);
                  target.damageTaken += actualDmg;
                  s.shake = 8;
                  soundEngine.playHit();
                  s.floatingTexts.push({
                    id: 'dmg-' + Math.random(),
                    text: `-${Math.round(actualDmg)}`,
                    x: target.x,
                    y: target.y - 20,
                    vy: -1.2,
                    color: '#ef4444',
                    size: 16,
                    alpha: 1,
                    isCrit: false,
                  });
                }
              }
            }
          }

          enemy.x += enemy.vx;
          enemy.y += enemy.vy;
          if (enemy.attackCooldown > 0) enemy.attackCooldown -= dt;
        });

        // 4. Update Projectiles & Check Collisions
        for (let i = s.projectiles.length - 1; i >= 0; i--) {
          const proj = s.projectiles[i];
          proj.x += proj.vx;
          proj.y += proj.vy;
          proj.duration += dt;

          // Trailing particles
          if (Math.random() < 0.4) {
            s.particles.push({
              x: proj.x,
              y: proj.y,
              vx: (Math.random() - 0.5) * 2,
              vy: (Math.random() - 0.5) * 2,
              radius: proj.radius * 0.4,
              color: proj.color,
              alpha: 0.8,
              decay: 0.05,
              life: 0,
              maxLife: 20,
            });
          }

          // Hit enemies
          if (proj.ownerId === s.p1.id || (s.p2 && proj.ownerId === s.p2.id)) {
            const attacker = proj.ownerId === s.p1.id ? s.p1 : s.p2!;
            
            // Check 2P duel hit
            if (is2Player && s.p2) {
              const target2P = proj.ownerId === s.p1.id ? s.p2 : s.p1;
              const hdx = target2P.x - proj.x;
              const hdy = target2P.y - proj.y;
              if (Math.sqrt(hdx * hdx + hdy * hdy) < target2P.radius + proj.radius && !target2P.isInvulnerable) {
                target2P.hp = Math.max(0, target2P.hp - proj.damage);
                soundEngine.playHit();
                s.floatingTexts.push({
                  id: 'hit2p-' + Math.random(),
                  text: `-${proj.damage}`,
                  x: target2P.x,
                  y: target2P.y - 20,
                  vy: -1.2,
                  color: '#ef4444',
                  size: 16,
                  alpha: 1,
                  isCrit: !!proj.isCrit,
                });
                if (!proj.pierce) s.projectiles.splice(i, 1);
                continue;
              }
            }

            // Check AI enemies hit
            for (let eIdx = s.enemies.length - 1; eIdx >= 0; eIdx--) {
              const enemy = s.enemies[eIdx];
              const hdx = enemy.x - proj.x;
              const hdy = enemy.y - proj.y;
              const dist = Math.sqrt(hdx * hdx + hdy * hdy);

              if (dist < enemy.radius + proj.radius) {
                enemy.hp -= proj.damage;
                attacker.damageDealt += proj.damage;
                attacker.score += proj.damage * 10;
                attacker.combo += 1;
                attacker.comboTimer = 2500;
                attacker.maxCombo = Math.max(attacker.maxCombo, attacker.combo);

                if (proj.isCrit) soundEngine.playCrit();
                else soundEngine.playHit();

                s.floatingTexts.push({
                  id: 'float-hit-' + Math.random(),
                  text: proj.isCrit ? `CRIT! ${proj.damage}` : `${proj.damage}`,
                  x: enemy.x + (Math.random() - 0.5) * 20,
                  y: enemy.y - 20,
                  vy: -1.5,
                  color: proj.isCrit ? '#facc15' : '#ffffff',
                  size: proj.isCrit ? 18 : 14,
                  alpha: 1,
                  isCrit: !!proj.isCrit,
                });

                // Enemy death
                if (enemy.hp <= 0) {
                  s.kills += 1;
                  attacker.kills += 1;
                  attacker.score += enemy.isBoss ? 2500 : 500;
                  attacker.energy = Math.min(100, attacker.energy + 25);

                  // Death burst particles
                  for (let p = 0; p < 20; p++) {
                    const angle = Math.random() * Math.PI * 2;
                    const speed = Math.random() * 5 + 2;
                    s.particles.push({
                      x: enemy.x,
                      y: enemy.y,
                      vx: Math.cos(angle) * speed,
                      vy: Math.sin(angle) * speed,
                      radius: Math.random() * 5 + 2,
                      color: enemy.isBoss ? '#f59e0b' : '#ef4444',
                      alpha: 1,
                      decay: 0.03,
                      life: 0,
                      maxLife: 40,
                    });
                  }

                  // Drop power-up on kill
                  if (Math.random() < 0.6 || enemy.isBoss) {
                    spawnPowerUp(enemy.x, enemy.y);
                  }

                  s.enemies.splice(eIdx, 1);
                }

                if (!proj.pierce) {
                  s.projectiles.splice(i, 1);
                  break;
                }
              }
            }
          }

          // Remove expired or out of bounds projectiles
          if (
            proj.duration >= proj.maxDuration ||
            proj.x < 0 ||
            proj.x > s.width ||
            proj.y < 0 ||
            proj.y > s.height
          ) {
            s.projectiles.splice(i, 1);
          }
        }

        // 5. Update Power-ups & Collect
        for (let i = s.powerups.length - 1; i >= 0; i--) {
          const pow = s.powerups[i];
          pow.pulseTimer += dt * 0.005;

          // Check P1 Collection
          const pdx = s.p1.x - pow.x;
          const pdy = s.p1.y - pow.y;
          if (Math.sqrt(pdx * pdx + pdy * pdy) < s.p1.radius + pow.radius) {
            soundEngine.playPowerup();
            s.p1.powerupsCollected += 1;
            s.p1.score += 250;

            if (pow.type === 'HEALTH') {
              s.p1.hp = Math.min(s.p1.maxHp, s.p1.hp + Math.round(s.p1.maxHp * 0.4));
              s.floatingTexts.push({
                id: 'heal-' + Math.random(),
                text: `+${Math.round(s.p1.maxHp * 0.4)} HP!`,
                x: s.p1.x,
                y: s.p1.y - 30,
                vy: -1.2,
                color: '#10b981',
                size: 16,
                alpha: 1,
                isCrit: true,
              });
            } else if (pow.type === 'SPEED') {
              s.p1.activeBuffs.speedBoost = 8000;
              s.floatingTexts.push({
                id: 'speed-' + Math.random(),
                text: '⚡ HYPER SPEED (8s)',
                x: s.p1.x,
                y: s.p1.y - 30,
                vy: -1.2,
                color: '#06b6d4',
                size: 16,
                alpha: 1,
                isCrit: true,
              });
            } else if (pow.type === 'QUAD_DAMAGE') {
              s.p1.activeBuffs.quadDamage = 7000;
              s.floatingTexts.push({
                id: 'quad-' + Math.random(),
                text: '💥 2.5x DAMAGE (7s)',
                x: s.p1.x,
                y: s.p1.y - 30,
                vy: -1.2,
                color: '#f97316',
                size: 18,
                alpha: 1,
                isCrit: true,
              });
            } else if (pow.type === 'SHIELD') {
              s.p1.activeBuffs.shieldCharges += 3;
              s.floatingTexts.push({
                id: 'shield-' + Math.random(),
                text: '🛡️ AEGIS SHIELD (3 Hits)',
                x: s.p1.x,
                y: s.p1.y - 30,
                vy: -1.2,
                color: '#a855f7',
                size: 16,
                alpha: 1,
                isCrit: true,
              });
            } else if (pow.type === 'THUNDER_SURGE') {
              s.p1.activeBuffs.thunderSurge = 8000;
              s.floatingTexts.push({
                id: 'surge-' + Math.random(),
                text: '⚡ THUNDER SURGE AURA',
                x: s.p1.x,
                y: s.p1.y - 30,
                vy: -1.2,
                color: '#eab308',
                size: 16,
                alpha: 1,
                isCrit: true,
              });
            } else if (pow.type === 'NUKE') {
              soundEngine.playUltimate();
              s.shake = 20;
              s.enemies.forEach((e) => {
                e.hp -= 150;
              });
              s.floatingTexts.push({
                id: 'nuke-' + Math.random(),
                text: '💣 TACTICAL NUKE 150 AOE!',
                x: s.p1.x,
                y: s.p1.y - 30,
                vy: -1.5,
                color: '#ef4444',
                size: 20,
                alpha: 1,
                isCrit: true,
              });
            }

            s.powerups.splice(i, 1);
          }
        }

        // 6. Spawner Tick
        s.powerupTimer += dt;
        if (s.powerupTimer > 10000 && s.powerups.length < 5) {
          s.powerupTimer = 0;
          spawnPowerUp();
        }

        // Campaign / Survival Progression
        if (!is2Player) {
          if (gameMode === 'SINGLE_CAMPAIGN') {
            if (s.enemies.length === 0 && s.wave <= totalWaves) {
              if (s.wave === totalWaves) {
                // VICTORY!
                s.matchEnded = true;
                soundEngine.playVictory();
                const totalElapsed = Math.floor((Date.now() - s.startTime) / 1000);
                const finalResults: BattleResults = {
                  isVictory: true,
                  gameMode,
                  difficulty,
                  player1Warrior: p1Warrior,
                  arena,
                  score: s.p1.score + 5000,
                  timeElapsed: totalElapsed,
                  kills: s.p1.kills,
                  damageDealt: Math.round(s.p1.damageDealt),
                  damageTaken: Math.round(s.p1.damageTaken),
                  highestCombo: s.p1.maxCombo,
                  powerupsCollected: s.p1.powerupsCollected,
                  xpEarned: 750,
                  goldEarned: 350,
                  isNewHighScore: true,
                  rankPointsChange: 45,
                };
                onBattleEnd(finalResults);
                return;
              } else {
                // Next wave
                s.wave += 1;
                setCurrentWave(s.wave);
                const isFinalBossWave = s.wave === totalWaves;
                for (let i = 0; i < s.wave * 2; i++) spawnEnemy(false);
                if (isFinalBossWave) spawnEnemy(true);
                soundEngine.playPowerup();
              }
            }
          } else if (gameMode === 'SINGLE_SURVIVAL') {
            s.spawnTimer += dt;
            if (s.spawnTimer > 4000) {
              s.spawnTimer = 0;
              spawnEnemy(Math.random() < 0.2);
            }
          }
        }

        // 7. Check Player Defeat / Victory Conditions
        if (s.p1.hp <= 0 && !s.matchEnded) {
          s.matchEnded = true;
          soundEngine.playDefeat();
          const totalElapsed = Math.floor((Date.now() - s.startTime) / 1000);
          const finalResults: BattleResults = {
            isVictory: false,
            gameMode,
            difficulty,
            player1Warrior: p1Warrior,
            arena,
            score: s.p1.score,
            timeElapsed: totalElapsed,
            kills: s.p1.kills,
            damageDealt: Math.round(s.p1.damageDealt),
            damageTaken: Math.round(s.p1.damageTaken),
            highestCombo: s.p1.maxCombo,
            powerupsCollected: s.p1.powerupsCollected,
            xpEarned: 150,
            goldEarned: 50,
            isNewHighScore: false,
            rankPointsChange: -15,
          };
          onBattleEnd(finalResults);
          return;
        }

        // Check 2P Victory
        if (is2Player && s.p2 && !s.matchEnded) {
          if (s.p1.hp <= 0 || s.p2.hp <= 0) {
            s.matchEnded = true;
            soundEngine.playVictory();
            const winnerIdx = s.p1.hp > 0 ? 1 : 2;
            const totalElapsed = Math.floor((Date.now() - s.startTime) / 1000);
            const finalResults: BattleResults = {
              isVictory: true,
              gameMode,
              difficulty,
              player1Warrior: p1Warrior,
              player2Warrior: p2Warrior,
              arena,
              score: Math.max(s.p1.score, s.p2.score),
              timeElapsed: totalElapsed,
              kills: 1,
              damageDealt: Math.round(s.p1.damageDealt + s.p2.damageDealt),
              damageTaken: Math.round(s.p1.damageTaken + s.p2.damageTaken),
              highestCombo: Math.max(s.p1.maxCombo, s.p2.maxCombo),
              powerupsCollected: s.p1.powerupsCollected + s.p2.powerupsCollected,
              xpEarned: 400,
              goldEarned: 200,
              isNewHighScore: false,
              rankPointsChange: 25,
              winnerPlayerIndex: winnerIdx,
            };
            onBattleEnd(finalResults);
            return;
          }
        }
      }

      // ================= RENDERING =================
      ctx.save();

      // Screen Shake
      if (s.shake > 0) {
        const shakeX = (Math.random() - 0.5) * s.shake;
        const shakeY = (Math.random() - 0.5) * s.shake;
        ctx.translate(shakeX, shakeY);
        s.shake *= 0.9;
        if (s.shake < 0.5) s.shake = 0;
      }

      // Clear Canvas & Draw Arena Background
      ctx.fillStyle = '#090d16';
      ctx.fillRect(0, 0, s.width, s.height);

      // Arena Grid Lines
      ctx.strokeStyle = arena.gridColor;
      ctx.lineWidth = 1;
      const gridSize = 50;
      for (let x = 0; x < s.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, s.height);
        ctx.stroke();
      }
      for (let y = 0; y < s.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(s.width, y);
        ctx.stroke();
      }

      // Arena Perimeter Danger Border
      ctx.strokeStyle = arena.hazardColor;
      ctx.lineWidth = 4;
      ctx.strokeRect(10, 10, s.width - 20, s.height - 20);

      // Draw Power-ups
      s.powerups.forEach((pow) => {
        const floatY = Math.sin(pow.pulseTimer * 3) * 4;
        ctx.save();
        ctx.translate(pow.x, pow.y + floatY);

        // Outer Aura
        const auraColor =
          pow.type === 'HEALTH'
            ? '#10b981'
            : pow.type === 'SPEED'
            ? '#06b6d4'
            : pow.type === 'QUAD_DAMAGE'
            ? '#f97316'
            : pow.type === 'SHIELD'
            ? '#a855f7'
            : pow.type === 'THUNDER_SURGE'
            ? '#eab308'
            : '#ef4444';

        ctx.beginPath();
        ctx.arc(0, 0, pow.radius + Math.sin(pow.pulseTimer * 4) * 3, 0, Math.PI * 2);
        ctx.fillStyle = auraColor + '33';
        ctx.fill();
        ctx.strokeStyle = auraColor;
        ctx.lineWidth = 2;
        ctx.stroke();

        // Icon text
        ctx.font = '16px serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const iconEmoji =
          pow.type === 'HEALTH'
            ? '💚'
            : pow.type === 'SPEED'
            ? '⚡'
            : pow.type === 'QUAD_DAMAGE'
            ? '💥'
            : pow.type === 'SHIELD'
            ? '🛡️'
            : pow.type === 'THUNDER_SURGE'
            ? '⚡'
            : '💣';
        ctx.fillText(iconEmoji, 0, 0);

        ctx.restore();
      });

      // Draw Projectiles
      s.projectiles.forEach((proj) => {
        ctx.save();
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, proj.radius, 0, Math.PI * 2);
        ctx.fillStyle = proj.color;
        ctx.shadowColor = proj.color;
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.restore();
      });

      // Draw Particles
      for (let i = s.particles.length - 1; i >= 0; i--) {
        const p = s.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;
        p.life += 1;

        if (p.alpha <= 0 || p.life >= p.maxLife) {
          s.particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw AI Enemies
      s.enemies.forEach((enemy) => {
        if (enemy.hp <= 0) return;
        ctx.save();
        ctx.translate(enemy.x, enemy.y);

        // Body
        ctx.beginPath();
        ctx.arc(0, 0, enemy.radius, 0, Math.PI * 2);
        ctx.fillStyle = enemy.isBoss ? '#b91c1c' : '#7f1d1d';
        ctx.strokeStyle = enemy.isBoss ? '#f59e0b' : '#ef4444';
        ctx.lineWidth = enemy.isBoss ? 3 : 2;
        ctx.fill();
        ctx.stroke();

        // Facing direction eye
        ctx.beginPath();
        ctx.arc(Math.cos(enemy.facing) * (enemy.radius * 0.6), Math.sin(enemy.facing) * (enemy.radius * 0.6), 4, 0, Math.PI * 2);
        ctx.fillStyle = '#fef08a';
        ctx.fill();

        // Health Bar above enemy
        const barW = enemy.radius * 2.2;
        const barH = 5;
        const hpPercent = Math.max(0, enemy.hp / enemy.maxHp);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-barW / 2, -enemy.radius - 12, barW, barH);
        ctx.fillStyle = enemy.isBoss ? '#f59e0b' : '#ef4444';
        ctx.fillRect(-barW / 2, -enemy.radius - 12, barW * hpPercent, barH);

        ctx.restore();
      });

      // Draw Player 1
      const p1 = s.p1;
      if (p1.hp > 0) {
        ctx.save();
        ctx.translate(p1.x, p1.y);

        // Shield / Buff Auras
        if (p1.activeBuffs.shieldCharges > 0) {
          ctx.beginPath();
          ctx.arc(0, 0, p1.radius + 8, 0, Math.PI * 2);
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 3;
          ctx.stroke();
        }
        if (p1.activeBuffs.quadDamage > 0) {
          ctx.beginPath();
          ctx.arc(0, 0, p1.radius + 12, 0, Math.PI * 2);
          ctx.strokeStyle = '#f97316';
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        // Warrior Body
        ctx.beginPath();
        ctx.arc(0, 0, p1.radius, 0, Math.PI * 2);
        ctx.fillStyle = p1Warrior.hexColor;
        ctx.shadowColor = p1Warrior.hexColor;
        ctx.shadowBlur = 15;
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Emoji Avatar inside
        ctx.font = '16px serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p1Warrior.avatar, 0, 0);

        // Facing Pointer
        ctx.beginPath();
        ctx.moveTo(Math.cos(p1.facing) * p1.radius, Math.sin(p1.facing) * p1.radius);
        ctx.lineTo(Math.cos(p1.facing) * (p1.radius + 12), Math.sin(p1.facing) * (p1.radius + 12));
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.restore();
      }

      // Draw Player 2 (if 2P)
      if (is2Player && s.p2 && p2Warrior && s.p2.hp > 0) {
        const p2 = s.p2;
        ctx.save();
        ctx.translate(p2.x, p2.y);

        ctx.beginPath();
        ctx.arc(0, 0, p2.radius, 0, Math.PI * 2);
        ctx.fillStyle = p2Warrior.hexColor;
        ctx.shadowColor = p2Warrior.hexColor;
        ctx.shadowBlur = 15;
        ctx.fill();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.font = '16px serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p2Warrior.avatar, 0, 0);

        ctx.beginPath();
        ctx.moveTo(Math.cos(p2.facing) * p2.radius, Math.sin(p2.facing) * p2.radius);
        ctx.lineTo(Math.cos(p2.facing) * (p2.radius + 12), Math.sin(p2.facing) * (p2.radius + 12));
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.restore();
      }

      // Draw Floating Combat Texts
      for (let i = s.floatingTexts.length - 1; i >= 0; i--) {
        const ft = s.floatingTexts[i];
        ft.y += ft.vy;
        ft.alpha -= 0.02;

        if (ft.alpha <= 0) {
          s.floatingTexts.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, ft.alpha);
        ctx.font = `${ft.isCrit ? 'bold ' : ''}${ft.size}px 'Rajdhani', sans-serif`;
        ctx.fillStyle = ft.color;
        ctx.textAlign = 'center';
        ctx.shadowColor = '#000000';
        ctx.shadowBlur = 4;
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      }

      ctx.restore();

      animationId = requestAnimationFrame(loop);
    };

    animationId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
    };
  }, [
    is2Player,
    p1Warrior,
    p2Warrior,
    arena,
    difficulty,
    gameMode,
    isPaused,
    onBattleEnd,
    spawnEnemy,
    spawnPowerUp,
    totalWaves,
  ]);

  // Touch Controls Callbacks for Mobile / Touch Screens
  const handleTouchMove = useCallback(
    (vector: { x: number; y: number; active: boolean }) => {
      touchJoystickVector.current = vector;
    },
    []
  );

  const handleTouchAttack = useCallback(() => {
    keysPressed.current['j'] = true;
    setTimeout(() => {
      keysPressed.current['j'] = false;
    }, 120);
  }, []);

  const handleTouchSpecial = useCallback(() => {
    keysPressed.current['k'] = true;
    setTimeout(() => {
      keysPressed.current['k'] = false;
    }, 120);
  }, []);

  const handleTouchUltimate = useCallback(() => {
    keysPressed.current['u'] = true;
    setTimeout(() => {
      keysPressed.current['u'] = false;
    }, 120);
  }, []);

  const handleTouchDash = useCallback(() => {
    keysPressed.current['l'] = true;
    setTimeout(() => {
      keysPressed.current['l'] = false;
    }, 120);
  }, []);

  return (
    <div id="battle-arena-screen" className="relative w-full h-screen bg-neutral-950 flex flex-col justify-between overflow-hidden select-none">
      {/* Top Combat HUD */}
      <header className="relative z-20 w-full px-3 sm:px-4 py-2 sm:py-3 bg-neutral-950/80 backdrop-blur-md border-b border-neutral-800 flex items-center justify-between gap-2 sm:gap-4">
        {/* P1 Health & Energy */}
        <div className="flex items-center space-x-2 sm:space-x-3 w-48 sm:w-72">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-red-600 to-amber-600 flex items-center justify-center text-lg sm:text-xl shadow-lg border border-white/20 shrink-0">
            {p1Warrior.avatar}
          </div>
          <div className="w-full">
            <div className="flex justify-between text-[11px] sm:text-xs font-tech font-bold text-neutral-200 mb-0.5">
              <span className="truncate max-w-[80px] sm:max-w-none">{p1Warrior.name.split(' ')[0]}</span>
              <span className="text-red-400">{p1HpState} / {p1MaxHp} HP</span>
            </div>
            {/* HP Bar */}
            <div className="w-full h-2 sm:h-2.5 rounded-full bg-neutral-900 overflow-hidden border border-neutral-700">
              <div
                className="h-full bg-gradient-to-r from-red-600 to-amber-500 transition-all duration-150"
                style={{ width: `${Math.max(0, (p1HpState / p1MaxHp) * 100)}%` }}
              />
            </div>
            {/* Fury / Ultimate Bar */}
            <div className="flex justify-between text-[9px] sm:text-[10px] font-tech text-neutral-400 mt-0.5 sm:mt-1">
              <span>FURY (ULT)</span>
              <span className={p1EnergyState >= 100 ? 'text-amber-400 font-bold animate-pulse' : 'text-neutral-400'}>
                {p1EnergyState}% {p1EnergyState >= 100 ? 'READY' : ''}
              </span>
            </div>
            <div className="w-full h-1 sm:h-1.5 rounded-full bg-neutral-900 overflow-hidden border border-neutral-700">
              <div
                className="h-full bg-gradient-to-r from-yellow-500 to-amber-400 transition-all duration-150"
                style={{ width: `${p1EnergyState}%` }}
              />
            </div>
          </div>
        </div>

        {/* Center Match Stats: Time, Score, Wave */}
        <div className="flex flex-col items-center">
          <div className="flex items-center space-x-2 sm:space-x-4">
            {gameMode === 'SINGLE_CAMPAIGN' && (
              <span className="px-2 sm:px-3 py-0.5 sm:py-1 rounded-full bg-red-950/80 border border-red-500/40 font-heading font-black text-[10px] sm:text-xs text-red-300">
                WAVE {currentWave}/{totalWaves}
              </span>
            )}
            <span className="font-heading font-black text-base sm:text-xl text-white tracking-widest">
              {Math.floor(matchTime / 60)}:{(matchTime % 60).toString().padStart(2, '0')}
            </span>
            <div className="hidden xs:flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-neutral-900 border border-neutral-800 text-[10px] sm:text-xs font-tech font-bold text-amber-300">
              <Award className="w-3 h-3" />
              <span>{p1ScoreState.toLocaleString()}</span>
            </div>
          </div>

          {/* Combo Multiplier Ticker */}
          {p1ComboState > 1 && (
            <div className="mt-0.5 font-heading font-black text-[10px] sm:text-xs text-amber-400 animate-bounce tracking-widest">
              🔥 {p1ComboState}x COMBO!
            </div>
          )}
        </div>

        {/* Right HUD: Controls, Sound, Touch Toggle, Pause */}
        <div className="flex items-center space-x-1.5 sm:space-x-3">
          {is2Player && p2Warrior && (
            <div className="hidden md:flex items-center space-x-3 w-48 sm:w-64 text-right">
              <div className="w-full">
                <div className="flex justify-between text-xs font-tech font-bold text-cyan-300 mb-0.5">
                  <span className="text-cyan-400">{p2HpState} / {p2MaxHp} HP</span>
                  <span>{p2Warrior.name.split(' ')[0]} (P2)</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-neutral-900 overflow-hidden border border-neutral-700">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-500 to-blue-600 transition-all duration-150"
                    style={{ width: `${Math.max(0, (p2HpState / p2MaxHp) * 100)}%` }}
                  />
                </div>
              </div>
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-cyan-600 to-blue-800 flex items-center justify-center text-lg sm:text-xl shadow-lg border border-white/20 shrink-0">
                {p2Warrior.avatar}
              </div>
            </div>
          )}

          {/* Mobile Touch Screen Toggle */}
          <button
            id="battle-toggle-touch-btn"
            onClick={() => {
              soundEngine.playButtonClick();
              setShowTouchControls((prev) => !prev);
            }}
            className={`p-2 sm:p-2.5 rounded-xl border transition-all cursor-pointer ${
              showTouchControls
                ? 'bg-red-600/30 border-red-500 text-red-300 shadow-md shadow-red-500/20'
                : 'bg-neutral-900 hover:bg-neutral-800 border-neutral-700 text-neutral-400'
            }`}
            title={showTouchControls ? 'Touch Controls: ON' : 'Touch Controls: OFF'}
          >
            <Smartphone className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>

          <button
            id="battle-toggle-sound-btn"
            onClick={() => {
              soundEngine.playButtonClick();
              onToggleSound();
            }}
            className="p-2 sm:p-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-300 transition-all cursor-pointer"
            title="Audio Toggle"
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400" /> : <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-neutral-500" />}
          </button>

          <button
            id="battle-pause-btn"
            onClick={() => {
              soundEngine.playButtonClick();
              setIsPaused((prev) => !prev);
            }}
            className="p-2 sm:p-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-300 transition-all cursor-pointer"
            title="Pause Game"
          >
            {isPaused ? <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" /> : <Pause className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
          </button>
        </div>
      </header>

      {/* Main Interactive Canvas Stage */}
      <div ref={containerRef} className="relative flex-1 w-full h-full bg-neutral-950 overflow-hidden">
        <canvas ref={canvasRef} className="w-full h-full block cursor-crosshair touch-none" />

        {/* Active Power-up Badges on HUD */}
        <div className="absolute top-3 left-3 flex flex-col space-y-1.5 pointer-events-none z-20">
          {p1BuffsState.quadDamage > 0 && (
            <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-xl bg-orange-950/80 border border-orange-500/60 text-orange-300 font-tech font-bold text-[10px] sm:text-xs shadow-lg animate-pulse">
              <Flame className="w-3.5 h-3.5 text-orange-400" />
              <span>2.5x DAMAGE ({Math.ceil(p1BuffsState.quadDamage / 1000)}s)</span>
            </div>
          )}
          {p1BuffsState.speedBoost > 0 && (
            <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-xl bg-cyan-950/80 border border-cyan-500/60 text-cyan-300 font-tech font-bold text-[10px] sm:text-xs shadow-lg animate-pulse">
              <Zap className="w-3.5 h-3.5 text-cyan-400" />
              <span>HYPER SPEED ({Math.ceil(p1BuffsState.speedBoost / 1000)}s)</span>
            </div>
          )}
          {p1BuffsState.shieldCharges > 0 && (
            <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-xl bg-purple-950/80 border border-purple-500/60 text-purple-300 font-tech font-bold text-[10px] sm:text-xs shadow-lg">
              <Shield className="w-3.5 h-3.5 text-purple-400" />
              <span>AEGIS SHIELD ({p1BuffsState.shieldCharges} Hits)</span>
            </div>
          )}
        </div>

        {/* On-Screen Mobile Virtual Joystick & Touch Combat Buttons */}
        {showTouchControls && (
          <TouchControls
            onMove={handleTouchMove}
            onAttack={handleTouchAttack}
            onSpecial={handleTouchSpecial}
            onUltimate={handleTouchUltimate}
            onDash={handleTouchDash}
            energy={p1EnergyState}
            specialCooldownPercent={specialCdPercent}
            dashCooldownPercent={dashCdPercent}
            specialName={p1Warrior.specialSkill.name}
            ultimateName={p1Warrior.ultimateSkill.name}
            disabled={isPaused}
          />
        )}

        {/* Pause Overlay */}
        {isPaused && (
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center z-30">
            <div className="p-8 rounded-3xl bg-neutral-900 border border-neutral-800 max-w-sm w-full text-center shadow-2xl">
              <h3 className="font-heading font-black text-2xl text-white uppercase mb-2">BATTLE PAUSED</h3>
              <p className="font-tech text-xs text-neutral-400 mb-6">Review controls or return to battle arena.</p>

              <div className="space-y-3">
                <button
                  onClick={() => setIsPaused(false)}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-red-600 to-amber-600 text-white font-heading font-bold text-xs tracking-wider uppercase shadow-lg shadow-red-600/30"
                >
                  RESUME BATTLE
                </button>
                <button
                  onClick={onExitToMenu}
                  className="w-full py-3 rounded-xl bg-neutral-950 hover:bg-neutral-800 border border-neutral-700 text-neutral-400 hover:text-white font-tech font-bold text-xs tracking-wider uppercase transition-all"
                >
                  FORFEIT & RETURN TO MENU
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Controls Legend Bar (Desktop) */}
      <footer className="hidden md:flex relative z-20 w-full px-4 py-2 bg-neutral-950 border-t border-neutral-800/80 items-center justify-between text-[11px] font-tech text-neutral-400">
        <div className="flex items-center space-x-4">
          <span><strong className="text-white">WASD / ARROWS:</strong> Move</span>
          <span>•</span>
          <span><strong className="text-red-400">J / SPACE:</strong> Basic Attack</span>
          <span>•</span>
          <span><strong className="text-amber-400">K / E:</strong> Special Skill</span>
          <span>•</span>
          <span><strong className="text-yellow-400">U / Q:</strong> Ultimate Cataclysm</span>
          <span>•</span>
          <span><strong className="text-cyan-400">L / SHIFT:</strong> Dash Dodge</span>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-neutral-500">Collect Power-ups (💚 ⚡ 💥 🛡️ 💣) to dominate</span>
        </div>
      </footer>
    </div>
  );
}
