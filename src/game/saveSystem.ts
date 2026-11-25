import {
  GameState,
  SavedGameRecord,
  SaveSlotId,
  SaveSlotSummary,
} from './types';
import { LOCATIONS } from './worldData';
import {
  calculateNetWorth,
  calculateProgressPercent,
  getPlayerTitle,
  getWeekdayForDay,
  normalizeWeather,
} from './engine';

export interface StorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const SAVE_PREFIX = 'baycrest_chronicles_slot_v2_';

export const SAVE_SLOT_LABELS: Record<SaveSlotId, string> = {
  autosave: 'Autosave',
  slot_1: 'Save Slot 1',
  slot_2: 'Save Slot 2',
  slot_3: 'Save Slot 3',
};

export const ALL_SAVE_SLOTS: SaveSlotId[] = ['autosave', 'slot_1', 'slot_2', 'slot_3'];

function getSlotKey(slotId: SaveSlotId): string {
  return `${SAVE_PREFIX}${slotId}`;
}

export function getBrowserStorage(): StorageAdapter | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function hasExistingSave(
  storage: StorageAdapter | null,
  slotId: SaveSlotId
): boolean {
  if (!storage) return false;
  try {
    return storage.getItem(getSlotKey(slotId)) !== null;
  } catch {
    return false;
  }
}

export function saveToSlot(
  storage: StorageAdapter | null,
  slotId: SaveSlotId,
  state: GameState,
  reason: string
): SavedGameRecord | null {
  if (!storage) return null;
  const sanitizedState: GameState = {
    ...state,
    currentScreen: state.currentScreen === 'prologue' ? 'map' : state.currentScreen,
  };
  const record: SavedGameRecord = {
    version: 2,
    slotId,
    savedAtIso: new Date().toISOString(),
    reason,
    state: sanitizedState,
  };
  try {
    storage.setItem(getSlotKey(slotId), JSON.stringify(record));
    return record;
  } catch {
    return null;
  }
}

export function loadFromSlot(
  storage: StorageAdapter | null,
  slotId: SaveSlotId
): SavedGameRecord | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(getSlotKey(slotId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedGameRecord;
    if (!parsed || !parsed.state || !parsed.state.stats || !parsed.state.relationships) {
      return null;
    }
    return {
      ...parsed,
      state: {
        ...parsed.state,
        weather: normalizeWeather(parsed.state.weather),
      },
    };
  } catch {
    return null;
  }
}

export function deleteSaveSlot(
  storage: StorageAdapter | null,
  slotId: SaveSlotId
): void {
  if (!storage) return;
  try {
    storage.removeItem(getSlotKey(slotId));
  } catch {
    // Ignore storage removal errors
  }
}

export function summarizeSaveSlot(
  storage: StorageAdapter | null,
  slotId: SaveSlotId
): SaveSlotSummary {
  const record = loadFromSlot(storage, slotId);
  if (!record) {
    return {
      slotId,
      label: SAVE_SLOT_LABELS[slotId],
      exists: false,
    };
  }
  const s = record.state;
  const locName = LOCATIONS[s.currentLocation]?.name ?? s.currentLocation;

  return {
    slotId,
    label: SAVE_SLOT_LABELS[slotId],
    exists: true,
    savedAtIso: record.savedAtIso,
    day: s.day,
    weekday: getWeekdayForDay(s.day),
    timeOfDay: s.timeOfDay,
    level: s.stats.level,
    playerTitle: getPlayerTitle(s.stats.level),
    locationName: locName,
    money: s.stats.money,
    netWorth: calculateNetWorth(s),
    progressPercent: calculateProgressPercent(s),
    reason: record.reason,
  };
}

export function listSaveSlots(storage: StorageAdapter | null): SaveSlotSummary[] {
  return ALL_SAVE_SLOTS.map((slotId) => summarizeSaveSlot(storage, slotId));
}

export function getMostRecentSaveSlot(
  storage: StorageAdapter | null
): SaveSlotSummary | null {
  const summaries = listSaveSlots(storage).filter((s) => s.exists && s.savedAtIso);
  if (summaries.length === 0) return null;
  summaries.sort((a, b) => (b.savedAtIso ?? '').localeCompare(a.savedAtIso ?? ''));
  return summaries[0];
}
