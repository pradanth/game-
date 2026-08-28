import { PlayerProfile, LeaderboardEntry, GameSettings } from '../types/game';

const PROFILE_KEY = 'warrior_realms_profile_v1';
const LEADERBOARD_KEY = 'warrior_realms_leaderboard_v1';
const SETTINGS_KEY = 'warrior_realms_settings_v1';

export const generateGuestUsername = (): string => {
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `Guest_${randomNum}`;
};

export const DEFAULT_PROFILE: PlayerProfile = {
  username: generateGuestUsername(),
  title: 'Arena Contender',
  avatar: '⚔️',
  level: 1,
  xp: 0,
  nextLevelXp: 500,
  gold: 500,
  rank: 'Bronze',
  rankPoints: 120,
  matchesPlayed: 0,
  wins: 0,
  losses: 0,
  winStreak: 0,
  bestStreak: 0,
  highestScore: 0,
  unlockedWarriors: ['kaelen', 'nyx', 'ignis', 'astraea', 'raijin', 'zul'],
  favoriteWarriorId: 'kaelen',
  reviveTokens: 3,
};

export const INITIAL_LEADERBOARD: LeaderboardEntry[] = [
  {
    id: 'lb-1',
    rank: 1,
    playerName: 'ValkyriePrime',
    playerTitle: 'Grandmaster Aegis',
    avatar: '👑',
    warriorName: 'Astraea-09',
    score: 18450,
    kills: 42,
    gameMode: 'Campaign Elite',
    arenaName: 'Cyber Neon Colosseum',
    date: '2026-08-27',
  },
  {
    id: 'lb-2',
    rank: 2,
    playerName: 'ShadowEmperor',
    playerTitle: 'Death Spectre',
    avatar: '🗡️',
    warriorName: 'Nyx Shadowfang',
    score: 16200,
    kills: 38,
    gameMode: 'Survival Arena',
    arenaName: 'Abyssal Void Citadel',
    date: '2026-08-26',
  },
  {
    id: 'lb-3',
    rank: 3,
    playerName: 'IgnisDragon',
    playerTitle: 'Solar Archon',
    avatar: '🔥',
    warriorName: 'Ignis Hellfire',
    score: 14900,
    kills: 35,
    gameMode: 'Survival Arena',
    arenaName: 'Infernal Magma Forge',
    date: '2026-08-26',
  },
  {
    id: 'lb-4',
    rank: 4,
    playerName: 'RaijinThunderGod',
    playerTitle: 'Blade Saint',
    avatar: '⚡',
    warriorName: 'Raijin Stormblade',
    score: 13750,
    kills: 31,
    gameMode: 'Campaign Normal',
    arenaName: 'Temple of Thunder',
    date: '2026-08-25',
  },
  {
    id: 'lb-5',
    rank: 5,
    playerName: 'TitanKaelen',
    playerTitle: 'Iron Fortress',
    avatar: '🛡️',
    warriorName: 'Kaelen Bladestorm',
    score: 12100,
    kills: 28,
    gameMode: 'Survival Arena',
    arenaName: 'Cyber Neon Colosseum',
    date: '2026-08-24',
  },
  {
    id: 'lb-6',
    rank: 6,
    playerName: 'VoidWalker_Zul',
    playerTitle: 'Nether Weaver',
    avatar: '👁️',
    warriorName: 'Zul Voidweaver',
    score: 10800,
    kills: 24,
    gameMode: 'Quick Duel',
    arenaName: 'Abyssal Void Citadel',
    date: '2026-08-23',
  },
];

export const DEFAULT_SETTINGS: GameSettings = {
  soundEnabled: true,
  bgmEnabled: true,
  masterVolume: 0.8,
  screenShake: true,
  highGraphics: true,
  showDamageNumbers: true,
  touchControls: false,
};

export const getStoredProfile = (): PlayerProfile => {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (raw) {
      return { ...DEFAULT_PROFILE, ...JSON.parse(raw) };
    }
  } catch {
    // fallback
  }
  return DEFAULT_PROFILE;
};

export const saveStoredProfile = (profile: PlayerProfile): void => {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // ignore
  }
};

export const getStoredLeaderboard = (): LeaderboardEntry[] => {
  try {
    const raw = localStorage.getItem(LEADERBOARD_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // fallback
  }
  return INITIAL_LEADERBOARD;
};

export const saveLeaderboardEntry = (entry: Omit<LeaderboardEntry, 'id' | 'rank'>): LeaderboardEntry[] => {
  const current = getStoredLeaderboard();
  const newEntry: LeaderboardEntry = {
    ...entry,
    id: 'lb-' + Date.now(),
    rank: 0,
  };
  
  const updated = [...current, newEntry]
    .sort((a, b) => b.score - a.score)
    .map((item, idx) => ({ ...item, rank: idx + 1 }))
    .slice(0, 50); // keep top 50

  try {
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(updated));
  } catch {
    // ignore
  }
  return updated;
};

export const getStoredSettings = (): GameSettings => {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    }
  } catch {
    // fallback
  }
  return DEFAULT_SETTINGS;
};

export const saveStoredSettings = (settings: GameSettings): void => {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore
  }
};
