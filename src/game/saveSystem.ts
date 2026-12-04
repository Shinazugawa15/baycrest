import {
  GameState,
  SavedGameRecord,
  SaveSlotId,
  SaveSlotSummary,
} from './types';
import { LOCATION_LIST, LOCATIONS, NPC_LIST } from './worldData';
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

const TIME_OF_DAY_VALUES = ['morning', 'afternoon', 'evening', 'night'];
const SCREEN_VALUES = ['title', 'prologue', 'map', 'scene'];
const WEATHER_VALUES = ['sunny', 'cloudy', 'rainy', 'rain', 'breezy', 'overcast'];
const QUEST_VALUES = ['locked', 'available', 'active', 'completed'];

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isValidGameState(value: unknown): value is GameState {
  if (!isObject(value) || !isObject(value.stats) || !isObject(value.relationships)) return false;
  const state = value;
  const stats = state.stats as Record<string, unknown>;
  const relationships = state.relationships as Record<string, unknown>;
  const statKeys = ['money', 'energy', 'maxEnergy', 'reputation', 'charm', 'fitness', 'intellect', 'xp', 'level'];
  if (!statKeys.every((key) => isFiniteNumber(stats[key]) && (stats[key] as number) >= 0)) return false;
  if ((stats.energy as number) > (stats.maxEnergy as number) || (stats.level as number) < 1) return false;
  if (!Number.isInteger(state.day) || (state.day as number) < 1) return false;
  if (!TIME_OF_DAY_VALUES.includes(String(state.timeOfDay))) return false;
  if (!SCREEN_VALUES.includes(String(state.currentScreen))) return false;
  if (!LOCATION_LIST.some((location) => location.id === state.currentLocation)) return false;
  if (!WEATHER_VALUES.includes(String(state.weather))) return false;
  if (!Array.isArray(state.unlockedLocations) || !state.unlockedLocations.every((id) => LOCATION_LIST.some((loc) => loc.id === id))) return false;
  if (!Array.isArray(state.visitedLocations) || !state.visitedLocations.every((id) => LOCATION_LIST.some((loc) => loc.id === id))) return false;
  if (!Array.isArray(state.inventory) || !state.inventory.every((item) => typeof item === 'string')) return false;
  if (!Array.isArray(state.recentLog) || !state.recentLog.every((line) => typeof line === 'string')) return false;
  if (!isObject(state.businesses) || !Object.values(state.businesses).every((level) => Number.isInteger(level) && (level as number) >= 0)) return false;
  if (!isObject(state.flags) || !Object.values(state.flags).every((flag) => typeof flag === 'boolean')) return false;
  if (!isObject(state.quests) || !Object.values(state.quests).every((status) => QUEST_VALUES.includes(String(status)))) return false;
  if (state.prologueOrigin !== null && !['media', 'hospitality', 'venture'].includes(String(state.prologueOrigin))) return false;
  if (state.activeWorldEventId !== null && typeof state.activeWorldEventId !== 'string') return false;

  return NPC_LIST.every(({ id }) => {
    const relation = relationships[id];
    if (!isObject(relation)) return false;
    return (
      isFiniteNumber(relation.affection) &&
      isFiniteNumber(relation.trust) &&
      typeof relation.met === 'boolean' &&
      typeof relation.talkedToday === 'boolean' &&
      Number.isInteger(relation.conversationCount) &&
      Number.isInteger(relation.lastMetDay) &&
      Array.isArray(relation.memories) &&
      relation.memories.every((memory) => typeof memory === 'string')
    );
  });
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
    const parsed: unknown = JSON.parse(raw);
    if (
      !isObject(parsed) ||
      parsed.version !== 2 ||
      parsed.slotId !== slotId ||
      typeof parsed.savedAtIso !== 'string' ||
      Number.isNaN(Date.parse(parsed.savedAtIso)) ||
      typeof parsed.reason !== 'string' ||
      !isValidGameState(parsed.state)
    ) {
      return null;
    }
    const record = parsed as unknown as SavedGameRecord;
    return {
      ...record,
      state: {
        ...record.state,
        weather: normalizeWeather(record.state.weather),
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
