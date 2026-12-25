import { EndingId, GameSettings, GameState, SaveSlot } from '../types/game';

const KEYS = {
  AUTOSAVE: 'gozar_vn_autosave_v1',
  SLOTS: 'gozar_vn_slots_v1',
  SETTINGS: 'gozar_vn_settings_v1',
  META: 'gozar_vn_meta_v1',
};

export interface GlobalMeta {
  unlockedEndings: EndingId[];
  replayCount: number;
  seenNodeIds: string[];
  lastPlayerName: string;
}

export const DEFAULT_SETTINGS: GameSettings = {
  textSpeed: 3,
  masterVolume: 0.75,
  musicVolume: 0.65,
  sfxVolume: 0.8,
  muted: false,
  autoAdvance: false,
};

export const DEFAULT_META: GlobalMeta = {
  unlockedEndings: [],
  replayCount: 0,
  seenNodeIds: [],
  lastPlayerName: '',
};

export function createInitialGameState(
  playerName: string,
  meta: GlobalMeta,
  endingBActive = false
): GameState {
  return {
    currentNodeId: 'd1_start',
    day: 1,
    playerName: playerName.trim() || 'بازیکن',
    acceptance: 50,
    attachment: 50,
    flags: {},
    visitedNodeIds: ['d1_start'],
    history: [],
    baharChosenReplies: [],
    replayCount: meta.replayCount,
    endingBActive,
    unlockedEndings: meta.unlockedEndings,
    playTimeSeconds: 0,
  };
}

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    // ignore storage quota errors
  }
}

export function loadGlobalMeta(): GlobalMeta {
  try {
    const raw = localStorage.getItem(KEYS.META);
    if (!raw) return DEFAULT_META;
    return { ...DEFAULT_META, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_META;
  }
}

export function saveGlobalMeta(meta: GlobalMeta): void {
  try {
    localStorage.setItem(KEYS.META, JSON.stringify(meta));
  } catch {
    // ignore
  }
}

export function saveAutoSave(state: GameState): void {
  try {
    localStorage.setItem(KEYS.AUTOSAVE, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export function loadAutoSave(): GameState | null {
  try {
    const raw = localStorage.getItem(KEYS.AUTOSAVE);
    if (!raw) return null;
    return JSON.parse(raw) as GameState;
  } catch {
    return null;
  }
}

export function loadSaveSlots(): SaveSlot[] {
  try {
    const raw = localStorage.getItem(KEYS.SLOTS);
    if (!raw) return [];
    return JSON.parse(raw) as SaveSlot[];
  } catch {
    return [];
  }
}

export function writeSaveSlot(slot: SaveSlot): SaveSlot[] {
  const slots = loadSaveSlots().filter((s) => s.slotId !== slot.slotId);
  const updated = [slot, ...slots].sort((a, b) =>
    a.slotId.localeCompare(b.slotId)
  );
  try {
    localStorage.setItem(KEYS.SLOTS, JSON.stringify(updated));
  } catch {
    // ignore
  }
  return updated;
}

export function deleteSaveSlot(slotId: string): SaveSlot[] {
  const updated = loadSaveSlots().filter((s) => s.slotId !== slotId);
  try {
    localStorage.setItem(KEYS.SLOTS, JSON.stringify(updated));
  } catch {
    // ignore
  }
  return updated;
}

export function formatPersianDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}
