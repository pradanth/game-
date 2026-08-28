export type GameScreen =
  | 'OPEN_GAME'
  | 'AUTH'
  | 'MAIN_MENU'
  | 'SELECT_MODE'
  | 'SELECT_WARRIOR'
  | 'SELECT_ARENA'
  | 'BATTLE_INTRO'
  | 'BATTLE'
  | 'VICTORY'
  | 'DEFEAT'
  | 'LEADERBOARD'
  | 'WARRIOR_ROSTER'
  | 'SETTINGS'
  | 'HOW_TO_PLAY';

export type GameMode =
  | 'SINGLE_CAMPAIGN'
  | 'SINGLE_SURVIVAL'
  | 'SINGLE_DUEL'
  | 'MULTI_LOCAL'
  | 'MULTI_RANKED_BOTS';

export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD' | 'NIGHTMARE';

export type WarriorRole = 'Tank' | 'Assassin' | 'Mage' | 'Vanguard' | 'Ronin' | 'Warlock';

export interface WarriorSkill {
  name: string;
  key: string;
  description: string;
  cooldown: number; // in seconds
  icon: string;
  effectType: 'AOE' | 'DASH' | 'BURST' | 'SHIELD' | 'PROJECTILE' | 'VORTEX';
  damage: number;
}

export interface Warrior {
  id: string;
  name: string;
  title: string;
  role: WarriorRole;
  avatar: string;
  color: string; // Tailwind color class or hex
  hexColor: string;
  accentColor: string;
  glowColor: string;
  lore: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Expert';
  
  // Base Stats (1-100 scale)
  hp: number;
  maxHp: number;
  speed: number;
  attackPower: number;
  defense: number;
  critRate: number; // 0 - 100%
  
  // Combat Config
  attackRange: number;
  attackSpeed: number; // Attacks per second
  attackType: 'MELEE_SLASH' | 'RANGED_PROJECTILE' | 'ENERGY_BEAM' | 'MAGIC_BALL' | 'THUNDER_STRIKE';
  
  // Skills
  primaryAttack: {
    name: string;
    description: string;
    damage: number;
  };
  specialSkill: WarriorSkill;
  ultimateSkill: WarriorSkill;
}

export interface Arena {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  theme: 'cyber' | 'magma' | 'storm' | 'void';
  bgGradient: string;
  gridColor: string;
  borderGlow: string;
  hazardName: string;
  hazardDescription: string;
  hazardColor: string;
  powerupRate: 'High' | 'Normal' | 'Hyper';
  unlockedByDefault: boolean;
}

export interface PlayerProfile {
  username: string;
  title: string;
  avatar: string;
  level: number;
  xp: number;
  nextLevelXp: number;
  gold: number;
  rank: 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'Diamond' | 'Grandmaster';
  rankPoints: number;
  matchesPlayed: number;
  wins: number;
  losses: number;
  winStreak: number;
  bestStreak: number;
  highestScore: number;
  unlockedWarriors: string[];
  favoriteWarriorId: string;
  reviveTokens: number;
}

export type PowerUpType = 
  | 'HEALTH'
  | 'SPEED'
  | 'QUAD_DAMAGE'
  | 'SHIELD'
  | 'THUNDER_SURGE'
  | 'NUKE';

export interface PowerUp {
  id: string;
  x: number;
  y: number;
  type: PowerUpType;
  duration: number; // in milliseconds for buffs
  radius: number;
  createdAt: number;
  pulseTimer: number;
}

export interface Projectile {
  id: string;
  ownerId: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  damage: number;
  color: string;
  type: 'slash' | 'bullet' | 'fireball' | 'kunai' | 'laser' | 'lightning' | 'voidOrb';
  pierce: boolean;
  duration: number;
  maxDuration: number;
  isCrit?: boolean;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
  decay: number;
  life: number;
  maxLife: number;
  shape?: 'circle' | 'spark' | 'ring';
}

export interface FloatingText {
  id: string;
  text: string;
  x: number;
  y: number;
  vy: number;
  color: string;
  size: number;
  alpha: number;
  isCrit: boolean;
}

export interface CombatEntity {
  id: string;
  isPlayer: boolean;
  playerIndex: number; // 1 for P1, 2 for P2, 0 for AI/Enemies
  name: string;
  warriorId: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  hp: number;
  maxHp: number;
  energy: number; // 0 to 100 (Ultimate gauge)
  maxEnergy: number;
  speed: number;
  attackPower: number;
  defense: number;
  facing: number; // Angle in radians
  state: 'idle' | 'moving' | 'attacking' | 'dashing' | 'casting' | 'stunned' | 'dead';
  
  // Timers and Cooldowns
  attackCooldown: number;
  specialCooldown: number;
  maxSpecialCooldown: number;
  dashCooldown: number;
  dashTimer: number;
  isInvulnerable: boolean;
  invulnerableTimer: number;
  
  // Active Buffs
  activeBuffs: {
    speedBoost: number; // Remaining time in ms
    quadDamage: number;
    shieldCharges: number;
    thunderSurge: number;
  };
  
  // Combat stats for this match
  kills: number;
  damageDealt: number;
  damageTaken: number;
  powerupsCollected: number;
  score: number;
  combo: number;
  maxCombo: number;
  comboTimer: number;
  
  // AI Behavior (if applicable)
  aiState?: 'patrol' | 'chase' | 'attack' | 'dodge' | 'retreat' | 'gather_powerup';
  targetX?: number;
  targetY?: number;
  aiReactionTimer?: number;
  isBoss?: boolean;
}

export interface BattleResults {
  isVictory: boolean;
  gameMode: GameMode;
  difficulty: Difficulty;
  player1Warrior: Warrior;
  player2Warrior?: Warrior;
  arena: Arena;
  score: number;
  timeElapsed: number; // in seconds
  kills: number;
  damageDealt: number;
  damageTaken: number;
  highestCombo: number;
  powerupsCollected: number;
  xpEarned: number;
  goldEarned: number;
  isNewHighScore: boolean;
  rankPointsChange: number;
  winnerPlayerIndex?: number;
}

export interface LeaderboardEntry {
  id: string;
  rank: number;
  playerName: string;
  playerTitle: string;
  avatar: string;
  warriorName: string;
  score: number;
  kills: number;
  gameMode: string;
  arenaName: string;
  date: string;
  isUser?: boolean;
}

export interface GameSettings {
  soundEnabled: boolean;
  bgmEnabled: boolean;
  masterVolume: number;
  screenShake: boolean;
  highGraphics: boolean;
  showDamageNumbers: boolean;
  touchControls: boolean;
}
