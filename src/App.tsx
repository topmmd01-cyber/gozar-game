import { useCallback, useEffect, useState } from 'react';
import {
  DAY_TITLES,
  NODE_MAP,
  interpolateText,
} from './data/storyIndex';
import {
  EndingId,
  GameSettings,
  GameState,
  SaveSlot,
} from './types/game';
import {
  GlobalMeta,
  createInitialGameState,
  deleteSaveSlot,
  loadAutoSave,
  loadGlobalMeta,
  loadSaveSlots,
  loadSettings,
  saveAutoSave,
  saveGlobalMeta,
  saveSettings,
  writeSaveSlot,
} from './utils/storage';
import { soundEngine } from './audio/soundEngine';
import { TitleScreen } from './components/TitleScreen';
import { VisualNovelStage } from './components/VisualNovelStage';
import {
  CreditsModal,
  EndingsGalleryModal,
  HistoryModal,
  SaveLoadModal,
  SettingsModal,
} from './components/Modals';

type ActiveModal =
  | null
  | 'history'
  | 'save'
  | 'load'
  | 'settings'
  | 'endings'
  | 'credits';

export function App() {
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [meta, setMeta] = useState<GlobalMeta>(() => loadGlobalMeta());
  const [autoSave, setAutoSave] = useState<GameState | null>(() => loadAutoSave());
  const [slots, setSlots] = useState<SaveSlot[]>(() => loadSaveSlots());

  const [gameState, setGameState] = useState<GameState | null>(null);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Sync audio settings
  useEffect(() => {
    soundEngine.updateSettings(settings);
    saveSettings(settings);
  }, [settings]);

  // Auto-save whenever gameState updates
  useEffect(() => {
    if (!gameState) return;
    saveAutoSave(gameState);
    setAutoSave(gameState);
  }, [gameState]);

  // Track playTimeSeconds while in-game
  useEffect(() => {
    if (!gameState) return;
    const id = window.setInterval(() => {
      setGameState((prev) =>
        prev ? { ...prev, playTimeSeconds: prev.playTimeSeconds + 1 } : null
      );
    }, 1000);
    return () => window.clearInterval(id);
  }, [Boolean(gameState)]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2200);
  };

  const handleStartNewGame = (playerName: string) => {
    soundEngine.unlock();
    soundEngine.playSfx('chime');
    const cleanName = playerName.trim() || 'بازیکن';
    const nextMeta: GlobalMeta = { ...meta, lastPlayerName: cleanName };
    setMeta(nextMeta);
    saveGlobalMeta(nextMeta);

    const fresh = createInitialGameState(cleanName, nextMeta, false);
    setGameState(fresh);
  };

  const handleContinueGame = () => {
    if (!autoSave) return;
    soundEngine.unlock();
    soundEngine.playSfx('click');
    setGameState(autoSave);
  };

  const handleMarkNodeSeen = useCallback((nodeId: string) => {
    setMeta((prev) => {
      if (prev.seenNodeIds.includes(nodeId)) return prev;
      const updated = {
        ...prev,
        seenNodeIds: [...prev.seenNodeIds, nodeId],
      };
      saveGlobalMeta(updated);
      return updated;
    });
  }, []);

  const handleUnlockEnding = useCallback(
    (ending: EndingId, incrementReplay = false) => {
      setMeta((prev) => {
        const unlocked = prev.unlockedEndings.includes(ending)
          ? prev.unlockedEndings
          : [...prev.unlockedEndings, ending];
        const nextReplay = incrementReplay
          ? prev.replayCount + 1
          : prev.replayCount;
        const updated: GlobalMeta = {
          ...prev,
          unlockedEndings: unlocked,
          replayCount: nextReplay,
        };
        saveGlobalMeta(updated);
        return updated;
      });
    },
    []
  );

  const handleRestartLoop = useCallback(
    (mode: 'B' | 'D') => {
      const currentName = gameState?.playerName || meta.lastPlayerName || 'بازیکن';
      const latestMeta = loadGlobalMeta();
      const loopedState = createInitialGameState(
        currentName,
        latestMeta,
        mode === 'B'
      );
      setGameState(loopedState);
    },
    [gameState?.playerName, meta.lastPlayerName]
  );

  const handleReturnToMenu = () => {
    soundEngine.setMood('silence');
    setGameState(null);
    setActiveModal(null);
  };

  const handleSaveToSlot = (slotId: string) => {
    if (!gameState) return;
    const node = NODE_MAP[gameState.currentNodeId];
    const preview = node
      ? interpolateText(
          node.text,
          gameState.playerName,
          gameState.replayCount
        )
      : '';
    const slot: SaveSlot = {
      slotId,
      label: slotId,
      savedAt: new Date().toISOString(),
      day: gameState.day,
      dayTitle: DAY_TITLES[gameState.day] || `روز ${gameState.day}`,
      locationLabel: node?.locationLabel || 'دزفول',
      previewText: preview,
      state: gameState,
    };
    const updated = writeSaveSlot(slot);
    setSlots(updated);
    soundEngine.playSfx('chime');
    showToast('بازی با موفقیت ذخیره شد');
  };

  const handleLoadSlot = (slot: SaveSlot) => {
    soundEngine.unlock();
    soundEngine.playSfx('click');
    setGameState(slot.state);
    setActiveModal(null);
    showToast(`ذخیره ${slot.dayTitle} بارگذاری شد`);
  };

  const handleDeleteSlot = (slotId: string) => {
    const updated = deleteSaveSlot(slotId);
    setSlots(updated);
    soundEngine.playSfx('click');
  };

  return (
    <div className="relative w-full h-[100dvh] bg-[#0b0a0e] text-[#f5efe6] overflow-hidden">
      {!gameState ? (
        <TitleScreen
          autoSave={autoSave}
          unlockedEndings={meta.unlockedEndings}
          replayCount={meta.replayCount}
          lastPlayerName={meta.lastPlayerName}
          onStartNewGame={handleStartNewGame}
          onContinueGame={handleContinueGame}
          onOpenLoad={() => setActiveModal('load')}
          onOpenSettings={() => setActiveModal('settings')}
          onOpenEndings={() => setActiveModal('endings')}
          onOpenCredits={() => setActiveModal('credits')}
        />
      ) : (
        <VisualNovelStage
          gameState={gameState}
          settings={settings}
          seenNodeIds={meta.seenNodeIds}
          onUpdateState={(updater) =>
            setGameState((prev) => (prev ? updater(prev) : null))
          }
          onMarkNodeSeen={handleMarkNodeSeen}
          onUnlockEnding={handleUnlockEnding}
          onRestartLoop={handleRestartLoop}
          onReturnToMenu={handleReturnToMenu}
          onOpenHistory={() => setActiveModal('history')}
          onOpenSave={() => setActiveModal('save')}
          onOpenLoad={() => setActiveModal('load')}
          onOpenSettings={() => setActiveModal('settings')}
        />
      )}

      {/* Modals */}
      {activeModal === 'history' && gameState && (
        <HistoryModal
          history={gameState.history}
          onClose={() => setActiveModal(null)}
        />
      )}

      {(activeModal === 'save' || activeModal === 'load') && (
        <SaveLoadModal
          mode={activeModal}
          slots={slots}
          onSave={handleSaveToSlot}
          onLoad={handleLoadSlot}
          onDelete={handleDeleteSlot}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'settings' && (
        <SettingsModal
          settings={settings}
          onChange={setSettings}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'endings' && (
        <EndingsGalleryModal
          unlockedEndings={meta.unlockedEndings}
          replayCount={meta.replayCount}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'credits' && (
        <CreditsModal onClose={() => setActiveModal(null)} />
      )}

      {/* Subtle Save/Load Toast */}
      {toast && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[60] px-5 py-2 rounded-full bg-amber-500 text-black font-bold text-xs shadow-xl animate-sprite-enter">
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
