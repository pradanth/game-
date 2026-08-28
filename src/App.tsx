/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import {
  GameScreen,
  GameMode,
  Difficulty,
  Warrior,
  Arena,
  PlayerProfile,
  BattleResults,
  GameSettings,
  LeaderboardEntry,
} from './types/game';
import { WARRIORS } from './data/warriors';
import { ARENAS } from './data/arenas';
import {
  getStoredProfile,
  saveStoredProfile,
  getStoredLeaderboard,
  saveLeaderboardEntry,
  getStoredSettings,
  saveStoredSettings,
} from './services/storage';
import { soundEngine } from './services/soundEngine';

// Components for each Flowchart Step
import { OpenGameScreen } from './components/OpenGameScreen';
import { AuthScreen } from './components/AuthScreen';
import { MainMenu } from './components/MainMenu';
import { SelectGameMode } from './components/SelectGameMode';
import { SelectWarrior } from './components/SelectWarrior';
import { EnterBattleArena } from './components/EnterBattleArena';
import { BattleArena } from './components/BattleArena';
import { VictoryDefeatModal } from './components/VictoryDefeatModal';
import { LeaderboardScreen } from './components/LeaderboardScreen';
import { WarriorRosterScreen } from './components/WarriorRosterScreen';
import { HowToPlayModal } from './components/HowToPlayModal';
import { SettingsModal } from './components/SettingsModal';

export default function App() {
  // Navigation & Screen Flow State
  const [currentScreen, setCurrentScreen] = useState<GameScreen>('OPEN_GAME');

  // Match Configurations
  const [gameMode, setGameMode] = useState<GameMode>('SINGLE_CAMPAIGN');
  const [difficulty, setDifficulty] = useState<Difficulty>('MEDIUM');
  const [p1Warrior, setP1Warrior] = useState<Warrior>(WARRIORS[0]);
  const [p2Warrior, setP2Warrior] = useState<Warrior | undefined>(undefined);
  const [selectedArena, setSelectedArena] = useState<Arena>(ARENAS[0]);

  // Player & Highscore Persistence
  const [profile, setProfile] = useState<PlayerProfile>(getStoredProfile());
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(getStoredLeaderboard());
  const [settings, setSettings] = useState<GameSettings>(getStoredSettings());

  // Battle Result State
  const [battleResults, setBattleResults] = useState<BattleResults | null>(null);

  // Modals State
  const [isHowToPlayOpen, setIsHowToPlayOpen] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);

  // Initialize sound settings on load
  useEffect(() => {
    soundEngine.setMuted(!settings.soundEnabled);
    soundEngine.setBgmMuted(!settings.bgmEnabled);
    soundEngine.setVolume(settings.masterVolume);
  }, [settings]);

  // Global Sound FX Toggle
  const handleToggleSound = () => {
    const newSettings = { ...settings, soundEnabled: !settings.soundEnabled };
    setSettings(newSettings);
    saveStoredSettings(newSettings);
    soundEngine.setMuted(!newSettings.soundEnabled);
  };

  // Step 1: Open Game -> Proceed to Guest Setup or Direct Main Menu
  const handleOpenGame = () => {
    setCurrentScreen('AUTH');
  };

  const handlePlayAsGuest = () => {
    setCurrentScreen('MAIN_MENU');
  };

  // Step 2: Guest Profile Updated -> Proceed to Main Menu
  const handleLoginSuccess = (updatedProfile: PlayerProfile) => {
    setProfile(updatedProfile);
    saveStoredProfile(updatedProfile);
    setCurrentScreen('MAIN_MENU');
  };

  // Step 3: Main Menu Actions
  const handleNavigateToSelectMode = () => {
    setCurrentScreen('SELECT_MODE');
  };

  const handleNavigateToLeaderboard = () => {
    setCurrentScreen('LEADERBOARD');
  };

  const handleNavigateToRoster = () => {
    setCurrentScreen('WARRIOR_ROSTER');
  };

  const handleLogout = () => {
    setCurrentScreen('AUTH');
  };

  // Step 4: Game Mode Selected -> Proceed to Select Warrior
  const handleSelectMode = (mode: GameMode, diff: Difficulty) => {
    setGameMode(mode);
    setDifficulty(diff);
    setCurrentScreen('SELECT_WARRIOR');
  };

  // Step 5: Warrior Selected -> Proceed to Enter Battle Arena
  const handleWarriorsSelected = (p1: Warrior, p2?: Warrior) => {
    setP1Warrior(p1);
    setP2Warrior(p2);
    setCurrentScreen('SELECT_ARENA');
  };

  // Step 6: Enter Battle Arena -> Start Battle
  const handleStartBattle = (arena: Arena) => {
    setSelectedArena(arena);
    setCurrentScreen('BATTLE');
  };

  // Step 7 & 8: Battle Ended -> Evaluate Player Won? (Victory or Defeat)
  const handleBattleEnd = (results: BattleResults) => {
    setBattleResults(results);

    // Update Profile XP, Gold, Wins, High Score
    const isWin = results.isVictory;
    const newXp = profile.xp + results.xpEarned;
    const nextLvlXp = profile.nextLevelXp || 500;
    const didLevelUp = newXp >= nextLvlXp;
    const newLevel = didLevelUp ? profile.level + 1 : profile.level;
    const finalXp = didLevelUp ? newXp - nextLvlXp : newXp;

    const newWins = isWin ? profile.wins + 1 : profile.wins;
    const newLosses = isWin ? profile.losses : profile.losses + 1;
    const newStreak = isWin ? profile.winStreak + 1 : 0;
    const newBestStreak = Math.max(profile.bestStreak, newStreak);
    const newHighScore = Math.max(profile.highestScore, results.score);

    const updatedProf: PlayerProfile = {
      ...profile,
      level: newLevel,
      xp: finalXp,
      nextLevelXp: didLevelUp ? Math.round(nextLvlXp * 1.4) : nextLvlXp,
      gold: profile.gold + results.goldEarned,
      matchesPlayed: profile.matchesPlayed + 1,
      wins: newWins,
      losses: newLosses,
      winStreak: newStreak,
      bestStreak: newBestStreak,
      highestScore: newHighScore,
    };

    setProfile(updatedProf);
    saveStoredProfile(updatedProf);

    // Save to Leaderboard if score is recorded
    if (results.score > 0) {
      const modeLabel =
        results.gameMode === 'SINGLE_CAMPAIGN'
          ? 'Campaign Mode'
          : results.gameMode === 'SINGLE_SURVIVAL'
          ? 'Endless Survival'
          : results.gameMode === 'MULTI_LOCAL'
          ? '2-Player Duel'
          : 'Ranked Duel';

      const updatedLb = saveLeaderboardEntry({
        playerName: profile.username,
        playerTitle: profile.title,
        avatar: profile.avatar,
        warriorName: results.player1Warrior.name,
        score: results.score,
        kills: results.kills,
        gameMode: modeLabel,
        arenaName: results.arena.name,
        date: new Date().toISOString().split('T')[0],
        isUser: true,
      });
      setLeaderboard(updatedLb);
    }
  };

  // Defeat Revive / Continue action
  const handleReviveContinue = () => {
    if (profile.reviveTokens > 0) {
      const updated = { ...profile, reviveTokens: profile.reviveTokens - 1 };
      setProfile(updated);
      saveStoredProfile(updated);
      setBattleResults(null);
      setCurrentScreen('BATTLE');
    }
  };

  // Play Again: YES -> Restart Battle with same config or re-select
  const handlePlayAgain = () => {
    setBattleResults(null);
    setCurrentScreen('SELECT_WARRIOR');
  };

  // Play Again: NO -> Return to Main Menu
  const handleReturnToMainMenu = () => {
    setBattleResults(null);
    setCurrentScreen('MAIN_MENU');
  };

  return (
    <div className="w-full min-h-screen bg-neutral-950 text-neutral-100 selection:bg-red-500 selection:text-white">
      {/* FLOW NODE 1: START / Open Game */}
      {currentScreen === 'OPEN_GAME' && (
        <OpenGameScreen
          onOpenGame={handleOpenGame}
          onPlayAsGuest={handlePlayAsGuest}
          guestId={profile.username}
          soundEnabled={settings.soundEnabled}
          onToggleSound={handleToggleSound}
        />
      )}

      {/* FLOW NODE 2: Login / Register */}
      {currentScreen === 'AUTH' && (
        <AuthScreen
          currentProfile={profile}
          onLoginSuccess={handleLoginSuccess}
          onBackToOpen={() => setCurrentScreen('OPEN_GAME')}
        />
      )}

      {/* FLOW NODE 3: Main Menu */}
      {currentScreen === 'MAIN_MENU' && (
        <MainMenu
          profile={profile}
          onNavigateToSelectMode={handleNavigateToSelectMode}
          onNavigateToLeaderboard={handleNavigateToLeaderboard}
          onNavigateToRoster={handleNavigateToRoster}
          onNavigateToHowToPlay={() => setIsHowToPlayOpen(true)}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onLogout={handleLogout}
        />
      )}

      {/* FLOW NODE 4: Select Game Mode (Single Player / Multiplayer) */}
      {currentScreen === 'SELECT_MODE' && (
        <SelectGameMode
          onSelectMode={handleSelectMode}
          onBackToMainMenu={() => setCurrentScreen('MAIN_MENU')}
        />
      )}

      {/* FLOW NODE 5: Select Warrior */}
      {currentScreen === 'SELECT_WARRIOR' && (
        <SelectWarrior
          gameMode={gameMode}
          onWarriorsSelected={handleWarriorsSelected}
          onBackToSelectMode={() => setCurrentScreen('SELECT_MODE')}
        />
      )}

      {/* FLOW NODE 6: Enter Battle Arena */}
      {currentScreen === 'SELECT_ARENA' && (
        <EnterBattleArena
          gameMode={gameMode}
          difficulty={difficulty}
          p1Warrior={p1Warrior}
          p2Warrior={p2Warrior}
          onStartBattle={handleStartBattle}
          onBackToWarriorSelect={() => setCurrentScreen('SELECT_WARRIOR')}
        />
      )}

      {/* FLOW NODES 7 & 8: Start Battle / Fight / Move / Collect Power-ups */}
      {currentScreen === 'BATTLE' && (
        <BattleArena
          gameMode={gameMode}
          difficulty={difficulty}
          p1Warrior={p1Warrior}
          p2Warrior={p2Warrior}
          arena={selectedArena}
          soundEnabled={settings.soundEnabled}
          onToggleSound={handleToggleSound}
          onBattleEnd={handleBattleEnd}
          onExitToMenu={() => setCurrentScreen('MAIN_MENU')}
        />
      )}

      {/* FLOW NODE 9 & 11: Player Won? (Victory / Score or Defeat / Continue / Play Again?) */}
      {battleResults && (
        <VictoryDefeatModal
          results={battleResults}
          reviveTokens={profile.reviveTokens}
          onReviveContinue={handleReviveContinue}
          onPlayAgain={handlePlayAgain}
          onGoToLeaderboard={() => {
            setBattleResults(null);
            setCurrentScreen('LEADERBOARD');
          }}
          onReturnToMainMenu={handleReturnToMainMenu}
        />
      )}

      {/* FLOW NODE 10: Leaderboard */}
      {currentScreen === 'LEADERBOARD' && (
        <LeaderboardScreen
          entries={leaderboard}
          currentUsername={profile.username}
          onPlayAgain={handlePlayAgain}
          onReturnToMainMenu={handleReturnToMainMenu}
        />
      )}

      {/* Additional Feature: Warrior Roster */}
      {currentScreen === 'WARRIOR_ROSTER' && (
        <WarriorRosterScreen
          onBackToMainMenu={() => setCurrentScreen('MAIN_MENU')}
          onSelectAndPlay={(w) => {
            setP1Warrior(w);
            setCurrentScreen('SELECT_ARENA');
          }}
        />
      )}

      {/* Modals */}
      <HowToPlayModal
        isOpen={isHowToPlayOpen}
        onClose={() => setIsHowToPlayOpen(false)}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        settings={settings}
        onUpdateSettings={(newSet) => {
          setSettings(newSet);
          saveStoredSettings(newSet);
        }}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
}
