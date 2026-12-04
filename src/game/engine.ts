import {
  BusinessId,
  ChoiceCondition,
  DayOfWeek,
  GameState,
  LocationId,
  NpcId,
  NpcRoutineResult,
  PrologueOriginId,
  QuestStatus,
  SceneObjectHotspot,
  StateEffect,
  TimeOfDay,
  WeatherType,
  WorldEventDefinition,
} from './types';
import {
  BUSINESS_DEFINITIONS,
  LOCATION_LIST,
  LOCATION_WEATHER_CONTEXT,
  LOCATIONS,
  NPC_LIST,
  NPCS,
  PLAYER_TITLES,
  QUEST_DEFINITIONS,
  TIME_ORDER,
  WEATHER_META,
  WEEKDAYS,
  WORLD_EVENTS,
} from './worldData';
import { ORIGIN_OPTIONS } from './prologueData';

export const WEATHER_CYCLE: WeatherType[] = ['sunny', 'cloudy', 'rainy'];

export function normalizeWeather(weather: unknown): WeatherType {
  if (weather === 'sunny' || weather === 'cloudy' || weather === 'rainy') {
    return weather;
  }
  if (weather === 'rain') return 'rainy';
  if (weather === 'breezy' || weather === 'overcast') return 'cloudy';
  return 'sunny';
}

export function getWeekdayForDay(day: number): DayOfWeek {
  const idx = ((day - 1) % WEEKDAYS.length + WEEKDAYS.length) % WEEKDAYS.length;
  return WEEKDAYS[idx];
}

export function isWeekendDay(day: number): boolean {
  const wd = getWeekdayForDay(day);
  return wd === 'Sat' || wd === 'Sun';
}

export function rollRandomWeather(
  currentWeather?: WeatherType,
  rng: () => number = Math.random,
  ensureChange: boolean = false
): WeatherType {
  const normalized = currentWeather ? normalizeWeather(currentWeather) : undefined;
  const pool =
    ensureChange && normalized
      ? WEATHER_CYCLE.filter((w) => w !== normalized)
      : WEATHER_CYCLE;
  const raw = Math.min(0.999999, Math.max(0, rng()));
  const idx = Math.floor(raw * pool.length);
  return pool[idx] ?? 'sunny';
}

export function cycleWeatherForTimeStep(
  currentWeather: WeatherType,
  rng: () => number = Math.random
): WeatherType {
  const normalized = normalizeWeather(currentWeather);
  const roll = Math.min(0.999999, Math.max(0, rng()));
  // 70% chance weather shifts randomly to one of the other two states on a period change
  if (roll < 0.7) {
    const others = WEATHER_CYCLE.filter((w) => w !== normalized);
    const subRoll = Math.min(0.999999, Math.max(0, rng()));
    return others[Math.floor(subRoll * others.length)] ?? others[0];
  }
  return normalized;
}

export function getLocationWeatherDialogueContext(
  locationId: LocationId,
  weather: WeatherType
): string {
  const normalized = normalizeWeather(weather);
  return (
    LOCATION_WEATHER_CONTEXT[locationId]?.[normalized] ??
    WEATHER_META[normalized].atmosphericNote
  );
}

export function rollWorldEventForDay(day: number): WorldEventDefinition {
  const idx = ((day - 1) * 3) % WORLD_EVENTS.length;
  return WORLD_EVENTS[idx];
}

export function calculateLevelFromXp(xp: number): number {
  let lvl = 1;
  for (const tier of PLAYER_TITLES) {
    if (xp >= tier.minXp) {
      lvl = tier.level;
    }
  }
  return lvl;
}

export function getPlayerTitle(level: number): string {
  const found = PLAYER_TITLES.find((t) => t.level === level);
  return found ? found.title : PLAYER_TITLES[0].title;
}

export function getBusinessUpgradeCost(
  businessId: BusinessId,
  currentLevel: number
): number {
  const def = BUSINESS_DEFINITIONS.find((b) => b.id === businessId);
  if (!def) return 9999;
  return def.baseCost + currentLevel * def.upgradeCostStep;
}

export function calculateDailyPassiveIncome(state: GameState): number {
  let total = 0;
  for (const def of BUSINESS_DEFINITIONS) {
    const level = state.businesses[def.id] ?? 0;
    if (level > 0) {
      total += def.dailyIncomeBase * level;
    }
  }
  return total;
}

export function calculateNetWorth(state: GameState): number {
  let businessValuation = 0;
  for (const def of BUSINESS_DEFINITIONS) {
    const level = state.businesses[def.id] ?? 0;
    for (let i = 0; i < level; i++) {
      businessValuation += def.baseCost + i * def.upgradeCostStep;
    }
  }
  return state.stats.money + businessValuation;
}

export function calculateProgressPercent(state: GameState): number {
  const defaultUnlockedCount = LOCATION_LIST.filter((loc) => loc.unlockedByDefault).length;
  const unlockableTotal = Math.max(1, LOCATION_LIST.length - defaultUnlockedCount);
  const newlyUnlocked = Math.max(0, state.unlockedLocations.length - defaultUnlockedCount);

  const totalQuests = QUEST_DEFINITIONS.length;
  const totalBusinessLevels = BUSINESS_DEFINITIONS.reduce((acc, b) => acc + b.maxLevel, 0);

  const unlockedScore = newlyUnlocked / unlockableTotal;
  const completedQuests = Object.values(state.quests).filter((q) => q === 'completed').length;
  const questScore = completedQuests / totalQuests;
  const ownedLevels = Object.values(state.businesses).reduce(
    (acc, lvl) => acc + (lvl ?? 0),
    0
  );
  const businessScore = ownedLevels / totalBusinessLevels;

  const weighted = unlockedScore * 0.3 + questScore * 0.4 + businessScore * 0.3;
  return Math.min(100, Math.round(weighted * 100));
}

export function createInitialGameState(): GameState {
  const defaultUnlocked = LOCATION_LIST.filter((loc) => loc.unlockedByDefault).map(
    (loc) => loc.id
  );
  const day1Event = rollWorldEventForDay(1);

  return {
    day: 1,
    timeOfDay: 'morning',
    weather: 'sunny',
    chapter: 1,
    prologueOrigin: null,
    currentScreen: 'title',
    currentLocation: 'apartment',
    stats: {
      money: 45,
      energy: 100,
      maxEnergy: 100,
      reputation: 4,
      charm: 1,
      fitness: 1,
      intellect: 1,
      xp: 0,
      level: 1,
    },
    relationships: {
      maya: {
        affection: 10,
        trust: 10,
        met: false,
        talkedToday: false,
        conversationCount: 0,
        lastMetDay: 0,
        memories: [],
      },
      leo: {
        affection: 5,
        trust: 5,
        met: false,
        talkedToday: false,
        conversationCount: 0,
        lastMetDay: 0,
        memories: [],
      },
      victoria: {
        affection: 0,
        trust: 5,
        met: false,
        talkedToday: false,
        conversationCount: 0,
        lastMetDay: 0,
        memories: [],
      },
      chloe: {
        affection: 10,
        trust: 8,
        met: false,
        talkedToday: false,
        conversationCount: 0,
        lastMetDay: 0,
        memories: [],
      },
      arthur: {
        affection: 5,
        trust: 10,
        met: false,
        talkedToday: false,
        conversationCount: 0,
        lastMetDay: 0,
        memories: [],
      },
      marco: {
        affection: 8,
        trust: 8,
        met: false,
        talkedToday: false,
        conversationCount: 0,
        lastMetDay: 0,
        memories: [],
      },
    },
    unlockedLocations: defaultUnlocked,
    businesses: {},
    flags: {},
    inventory: [],
    quests: {
      quest_press_pass: 'available',
      quest_boardwalk_vinyl: 'available',
      quest_rooftop_gala: 'available',
      quest_bistro_tasting: 'available',
      quest_iron_discipline: 'available',
    },
    visitedLocations: ['apartment'],
    activeWorldEventId: day1Event.id,
    recentLog: ['Arrived at your Westside studio with $45 and big ambitions.'],
  };
}

export function isLocationUnlocked(locationId: LocationId, state: GameState): boolean {
  return state.unlockedLocations.includes(locationId);
}

export function isLocationOpen(locationId: LocationId, timeOfDay: TimeOfDay): boolean {
  const loc = LOCATIONS[locationId];
  if (!loc) return false;
  return loc.openTimes.includes(timeOfDay);
}

function deterministicHash(seedText: string): number {
  let h = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    h ^= seedText.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Resolves a dynamic daily routine for an NPC based on day, weekday, weather,
 * story unlocks, reputation, and deterministic per-day variation so NPCs
 * perform varied activities rather than repeating the exact same spot every day.
 */
export function resolveNpcRoutine(npcId: NpcId, state: GameState): NpcRoutineResult {
  const npc = NPCS[npcId];

  // Night is a true end-of-day state: NPCs return home and are no longer
  // present in public locations until the next morning.
  if (state.timeOfDay === 'night') {
    return {
      location: null,
      activity: 'At home for the night',
      pose: 'sleeping',
      mood: 'neutral',
      isAway: true,
      variationNote: 'Home for the night',
    };
  }

  const rawOptions = npc.routines[state.timeOfDay] ?? [];
  const weekend = isWeekendDay(state.day);
  const weather = normalizeWeather(state.weather);

  const eligible = rawOptions.filter((opt) => {
    if (opt.weekendOnly && !weekend) return false;
    if (opt.weekdayOnly && weekend) return false;
    if (opt.weatherFilter && !opt.weatherFilter.includes(weather)) return false;
    if (opt.minReputation !== undefined && state.stats.reputation < opt.minReputation) {
      return false;
    }
    return true;
  });

  const pool = eligible.length > 0 ? eligible : rawOptions;

  // Deterministic weighted pick keyed on (day, timeOfDay, npcId, weather)
  const weightedPool: typeof pool = [];
  for (const opt of pool) {
    const w = opt.weight ?? 1;
    for (let i = 0; i < w; i++) {
      weightedPool.push(opt);
    }
  }

  const hash = deterministicHash(
    `${npcId}:${state.day}:${state.timeOfDay}:${weather}`
  );
  const chosen = weightedPool[hash % weightedPool.length] ?? pool[0];

  if (!chosen) {
    return {
      location: 'cafe',
      activity: 'Taking a short break',
      pose: 'standing',
      mood: 'neutral',
      isAway: false,
    };
  }

  // Occasional realistic off-site absence / late arrival (~12% on Day >= 2, never all NPCs at once)
  if (state.day >= 2 && hash % 19 === 0 && chosen.pose !== 'sleeping') {
    return {
      location: null,
      activity: 'Running an out-of-town errand (returns next period)',
      pose: 'walking',
      mood: 'neutral',
      isAway: true,
      variationNote: 'Temporarily away from Baycrest',
    };
  }

  // Check if primary routine location is unlocked (and open, or prep-allowed)
  let resolvedLocation: LocationId | null = chosen.location;
  if (!isLocationUnlocked(resolvedLocation, state)) {
    if (chosen.fallbackLocation && isLocationUnlocked(chosen.fallbackLocation, state)) {
      resolvedLocation = chosen.fallbackLocation;
    } else {
      resolvedLocation = 'cafe';
    }
  }

  // Rainy-day adaptation: outdoor routines shift indoors if needed
  if (
    weather === 'rainy' &&
    resolvedLocation === 'park' &&
    chosen.weatherFilter === undefined
  ) {
    resolvedLocation = 'cafe';
  }

  if (chosen.pose === 'sleeping' && resolvedLocation === 'apartment') {
    return {
      location: null,
      activity: chosen.activity,
      pose: 'sleeping',
      mood: chosen.mood,
      isAway: true,
      variationNote: 'Off duty for the night',
    };
  }

  return {
    location: resolvedLocation,
    activity: chosen.activity,
    pose: chosen.pose,
    mood: chosen.mood,
    isAway: false,
  };
}

export function getNpcLocation(npcId: NpcId, state: GameState): LocationId | null {
  return resolveNpcRoutine(npcId, state).location;
}

export function getNpcsAtLocation(locationId: LocationId, state: GameState): NpcId[] {
  return NPC_LIST.filter((npc) => getNpcLocation(npc.id, state) === locationId).map(
    (npc) => npc.id
  );
}

export function getVisibleHotspots(
  locationId: LocationId,
  state: GameState
): SceneObjectHotspot[] {
  const loc = LOCATIONS[locationId];
  if (!loc) return [];
  return loc.hotspots.filter((spot) => {
    if (spot.minTimeOfDay && !spot.minTimeOfDay.includes(state.timeOfDay)) {
      return false;
    }
    return true;
  });
}

export function canApplyChoiceEffect(
  state: GameState,
  effect?: StateEffect
): { allowed: boolean; reason?: string } {
  if (
    state.timeOfDay === 'night' &&
    effect?.advanceTimeSteps &&
    effect.advanceTimeSteps > 0 &&
    !effect.restUntilMorning
  ) {
    return { allowed: false, reason: 'The day has ended. Rest at your apartment to continue.' };
  }
  return { allowed: true };
}

export function getLocationEventIndicator(
  locationId: LocationId,
  state: GameState
): { hasQuest: boolean; hasWorldEvent: boolean; npcCount: number; isOpen: boolean } {
  const open = isLocationOpen(locationId, state.timeOfDay);
  if (!isLocationUnlocked(locationId, state)) {
    return { hasQuest: false, hasWorldEvent: false, npcCount: 0, isOpen: false };
  }

  const npcsHere = getNpcsAtLocation(locationId, state);
  const loc = LOCATIONS[locationId];
  const worldEvent = WORLD_EVENTS.find((e) => e.id === state.activeWorldEventId);
  const hasWorldEvent = worldEvent?.locationId === locationId;

  const hasImportantObject = loc.hotspots.some(
    (spot) => spot.importantFlag && !state.flags[spot.importantFlag]
  );

  const hasNpcQuestReady = npcsHere.some((npcId) => {
    if (npcId === 'maya' && !state.flags['maya_pitch_helped']) return true;
    if (npcId === 'chloe' && !state.flags['boardwalk_unlocked']) {
      return (
        Boolean(state.flags['bought_vintage_vinyl']) ||
        state.quests['quest_boardwalk_vinyl'] !== 'completed'
      );
    }
    if (npcId === 'marco' && !state.flags['marco_herbs_delivered']) {
      return (
        Boolean(state.flags['collected_park_herbs']) ||
        state.quests['quest_bistro_tasting'] === 'available'
      );
    }
    if (npcId === 'leo' && !state.flags['leo_challenge_done']) {
      return (
        state.stats.fitness >= 3 || state.quests['quest_iron_discipline'] === 'available'
      );
    }
    if (
      (npcId === 'victoria' || npcId === 'arthur') &&
      !state.flags['rooftop_unlocked'] &&
      state.stats.reputation >= 20
    ) {
      return true;
    }
    return false;
  });

  return {
    hasQuest: hasNpcQuestReady || hasImportantObject,
    hasWorldEvent,
    npcCount: npcsHere.length,
    isOpen: open,
  };
}

export function canSelectChoice(
  state: GameState,
  condition?: ChoiceCondition
): { allowed: boolean; reason?: string } {
  if (!condition) return { allowed: true };

  if (condition.minMoney !== undefined && state.stats.money < condition.minMoney) {
    return { allowed: false, reason: `Requires $${condition.minMoney}` };
  }
  if (condition.minEnergy !== undefined && state.stats.energy < condition.minEnergy) {
    return { allowed: false, reason: `Requires ${condition.minEnergy} Energy` };
  }
  if (
    condition.minReputation !== undefined &&
    state.stats.reputation < condition.minReputation
  ) {
    return { allowed: false, reason: `Requires ${condition.minReputation} Reputation` };
  }
  if (condition.minCharm !== undefined && state.stats.charm < condition.minCharm) {
    return { allowed: false, reason: `Requires ${condition.minCharm} Charm` };
  }
  if (condition.minFitness !== undefined && state.stats.fitness < condition.minFitness) {
    return { allowed: false, reason: `Requires ${condition.minFitness} Fitness` };
  }
  if (
    condition.minIntellect !== undefined &&
    state.stats.intellect < condition.minIntellect
  ) {
    return { allowed: false, reason: `Requires ${condition.minIntellect} Intellect` };
  }
  if (condition.minNpcTrust) {
    const rel = state.relationships[condition.minNpcTrust.npcId];
    if (!rel || rel.trust < condition.minNpcTrust.value) {
      return {
        allowed: false,
        reason: `Requires ${condition.minNpcTrust.value} Trust`,
      };
    }
  }
  if (condition.requiredFlags) {
    for (const flag of condition.requiredFlags) {
      if (!state.flags[flag]) {
        return { allowed: false, reason: 'Prerequisite not yet met' };
      }
    }
  }
  if (condition.forbiddenFlags) {
    for (const flag of condition.forbiddenFlags) {
      if (state.flags[flag]) {
        return { allowed: false, reason: 'Already completed' };
      }
    }
  }
  if (condition.requiredItems) {
    for (const item of condition.requiredItems) {
      if (!state.inventory.includes(item)) {
        return { allowed: false, reason: `Requires ${item}` };
      }
    }
  }

  return { allowed: true };
}

export function advanceTimeState(
  state: GameState,
  steps: number = 1,
  rng: () => number = Math.random
): GameState {
  if (steps <= 0) return state;

  const currentIdx = TIME_ORDER.indexOf(state.timeOfDay);
  const maxIdx = TIME_ORDER.length - 1;
  if (currentIdx >= maxIdx) {
    // Night does not rotate to Morning until the player sleeps
    return state;
  }

  const nextIdx = Math.min(maxIdx, currentIdx + steps);
  if (nextIdx === currentIdx) return state;

  const nextWeather = cycleWeatherForTimeStep(state.weather, rng);

  return {
    ...state,
    timeOfDay: TIME_ORDER[nextIdx],
    weather: nextWeather,
  };
}

export function restUntilNextMorning(
  state: GameState,
  rng: () => number = Math.random
): GameState {
  const nextDay = state.day + 1;
  const nextWeather = rollRandomWeather(state.weather, rng, false);
  const nextEvent = rollWorldEventForDay(nextDay);
  const passiveIncome = calculateDailyPassiveIncome(state);

  const nextRelationships = { ...state.relationships };
  for (const id of Object.keys(nextRelationships) as NpcId[]) {
    nextRelationships[id] = {
      ...nextRelationships[id],
      talkedToday: false,
    };
  }

  const logEntry =
    passiveIncome > 0
      ? `Day ${nextDay} (${getWeekdayForDay(nextDay)}): Rested & earned +$${passiveIncome} passive venture income (${WEATHER_META[nextWeather].label}).`
      : `Day ${nextDay} (${getWeekdayForDay(nextDay)}): Woke up refreshed (${WEATHER_META[nextWeather].label}).`;

  return {
    ...state,
    day: nextDay,
    timeOfDay: 'morning',
    weather: nextWeather,
    activeWorldEventId: nextEvent.id,
    stats: {
      ...state.stats,
      energy: state.stats.maxEnergy,
      money: state.stats.money + passiveIncome,
    },
    relationships: nextRelationships,
    recentLog: [logEntry, ...state.recentLog].slice(0, 10),
  };
}

export function applyStateEffect(
  state: GameState,
  effect?: StateEffect,
  rng: () => number = Math.random
): GameState {
  if (!effect) return state;

  let next: GameState = {
    ...state,
    stats: { ...state.stats },
    relationships: { ...state.relationships },
    unlockedLocations: [...state.unlockedLocations],
    businesses: { ...state.businesses },
    flags: { ...state.flags },
    inventory: [...state.inventory],
    quests: { ...state.quests },
    recentLog: [...state.recentLog],
  };

  if (effect.moneyDelta) {
    next.stats.money = Math.max(0, next.stats.money + effect.moneyDelta);
  }
  if (effect.energyDelta) {
    next.stats.energy = Math.max(
      0,
      Math.min(next.stats.maxEnergy, next.stats.energy + effect.energyDelta)
    );
  }
  if (effect.reputationDelta) {
    next.stats.reputation = Math.max(0, next.stats.reputation + effect.reputationDelta);
  }
  if (effect.charmDelta) {
    next.stats.charm += effect.charmDelta;
  }
  if (effect.fitnessDelta) {
    next.stats.fitness += effect.fitnessDelta;
  }
  if (effect.intellectDelta) {
    next.stats.intellect += effect.intellectDelta;
  }
  if (effect.xpDelta) {
    next.stats.xp += effect.xpDelta;
    next.stats.level = calculateLevelFromXp(next.stats.xp);
  }

  if (effect.npcDelta) {
    const {
      npcId,
      affection = 0,
      trust = 0,
      markTalked,
      addMemory,
    } = effect.npcDelta;
    const prev = next.relationships[npcId];
    const updatedMemories =
      addMemory && !prev.memories.includes(addMemory)
        ? [...prev.memories, addMemory]
        : prev.memories;

    next.relationships[npcId] = {
      affection: Math.max(0, Math.min(100, prev.affection + affection)),
      trust: Math.max(0, Math.min(100, prev.trust + trust)),
      met: true,
      talkedToday: markTalked ? true : prev.talkedToday,
      conversationCount: markTalked ? prev.conversationCount + 1 : prev.conversationCount,
      lastMetDay: markTalked ? next.day : prev.lastMetDay,
      memories: updatedMemories,
    };
  }

  if (effect.setFlags) {
    for (const [k, v] of Object.entries(effect.setFlags)) {
      next.flags[k] = v;
    }
    if (effect.setFlags['leo_challenge_done'] && !state.flags['leo_challenge_done']) {
      next.stats.maxEnergy += 20;
      next.stats.energy = Math.min(next.stats.maxEnergy, next.stats.energy + 20);
    }
  }

  if (effect.addItems) {
    for (const item of effect.addItems) {
      if (!next.inventory.includes(item)) {
        next.inventory.push(item);
      }
    }
  }

  if (effect.removeItems) {
    next.inventory = next.inventory.filter(
      (item) => !effect.removeItems!.includes(item)
    );
  }

  if (effect.unlockLocations) {
    for (const locId of effect.unlockLocations) {
      if (!next.unlockedLocations.includes(locId)) {
        next.unlockedLocations.push(locId);
        const locName = LOCATIONS[locId]?.name ?? locId;
        next.recentLog = [`Unlocked new district: ${locName}!`, ...next.recentLog].slice(
          0,
          10
        );
      }
    }
    // Advance chapter as districts unlock
    next.chapter = Math.max(next.chapter, next.unlockedLocations.length - 6);
  }

  if (effect.questUpdates) {
    for (const [qId, status] of Object.entries(effect.questUpdates)) {
      const current = next.quests[qId] as QuestStatus | undefined;
      if (current === 'completed') continue;
      next.quests[qId] = status;
    }
  }

  if (effect.restUntilMorning) {
    next = restUntilNextMorning(next, rng);
  } else if (effect.advanceTimeSteps && effect.advanceTimeSteps > 0) {
    next = advanceTimeState(next, effect.advanceTimeSteps, rng);
  }

  return next;
}

export function applyPrologueOrigin(
  state: GameState,
  originId: PrologueOriginId
): GameState {
  const option = ORIGIN_OPTIONS.find((o) => o.id === originId);
  if (!option) return state;

  let next = applyStateEffect(state, option.effect);
  if (originId === 'venture') {
    next = {
      ...next,
      stats: {
        ...next.stats,
        maxEnergy: next.stats.maxEnergy + 15,
        energy: next.stats.maxEnergy + 15,
      },
    };
  }

  return {
    ...next,
    prologueOrigin: originId,
    currentScreen: 'map',
    recentLog: [
      `Started your Baycrest journey as a ${option.title}.`,
      ...next.recentLog,
    ].slice(0, 10),
  };
}

export function purchaseOrUpgradeBusiness(
  state: GameState,
  businessId: BusinessId
): { nextState: GameState; ok: boolean; message: string } {
  const def = BUSINESS_DEFINITIONS.find((b) => b.id === businessId);
  if (!def) {
    return { nextState: state, ok: false, message: 'Venture not found.' };
  }
  if (!isLocationUnlocked(def.locationId, state)) {
    return {
      nextState: state,
      ok: false,
      message: `Unlock ${LOCATIONS[def.locationId].name} first.`,
    };
  }
  if (state.stats.reputation < def.requiredReputation) {
    return {
      nextState: state,
      ok: false,
      message: `Requires ${def.requiredReputation} Reputation.`,
    };
  }

  const currentLevel = state.businesses[businessId] ?? 0;
  if (currentLevel >= def.maxLevel) {
    return { nextState: state, ok: false, message: 'Venture is at max tier.' };
  }

  const cost = getBusinessUpgradeCost(businessId, currentLevel);
  if (state.stats.money < cost) {
    return { nextState: state, ok: false, message: `Requires $${cost}.` };
  }

  const newLevel = currentLevel + 1;
  const nextXp = state.stats.xp + 45;
  const nextState: GameState = {
    ...state,
    stats: {
      ...state.stats,
      money: state.stats.money - cost,
      reputation: state.stats.reputation + 3,
      xp: nextXp,
      level: calculateLevelFromXp(nextXp),
    },
    businesses: {
      ...state.businesses,
      [businessId]: newLevel,
    },
    recentLog: [
      `${currentLevel === 0 ? 'Acquired' : 'Upgraded'} ${def.name} (Tier ${newLevel})!`,
      ...state.recentLog,
    ].slice(0, 10),
  };

  return {
    nextState,
    ok: true,
    message: `${currentLevel === 0 ? 'Acquired' : 'Upgraded'} ${def.name} to Tier ${newLevel}!`,
  };
}

export function getNpcGreetingContext(npcId: NpcId, state: GameState): string {
  const rel = state.relationships[npcId];
  const routine = resolveNpcRoutine(npcId, state);
  const weather = normalizeWeather(state.weather);
  const weatherLabel = WEATHER_META[weather].label.toLowerCase();

  if (!rel.met) {
    return `You spot ${NPCS[npcId].shortName} ${routine.activity.toLowerCase()} on this ${weatherLabel} ${state.timeOfDay}.`;
  }

  const parts: string[] = [];
  if (rel.trust >= 30) {
    parts.push(`${NPCS[npcId].shortName} greets you like a trusted partner`);
  } else if (rel.affection >= 20) {
    parts.push(`${NPCS[npcId].shortName} smiles warmly—happy to see you again`);
  } else {
    parts.push(`${NPCS[npcId].shortName} nods in recognition`);
  }

  if (rel.memories.length > 0) {
    parts.push(`Remembered: ${rel.memories[rel.memories.length - 1]}`);
  } else {
    parts.push(
      `Currently ${routine.activity.toLowerCase()} on this ${weatherLabel} ${state.timeOfDay}.`
    );
  }

  return parts.join(' · ');
}

export function travelToLocation(
  state: GameState,
  locationId: LocationId
): GameState {
  if (!isLocationUnlocked(locationId, state)) {
    return state;
  }

  const visited = state.visitedLocations.includes(locationId)
    ? state.visitedLocations
    : [...state.visitedLocations, locationId];

  return {
    ...state,
    currentScreen: 'scene',
    currentLocation: locationId,
    visitedLocations: visited,
  };
}

export function returnToCityMap(state: GameState): GameState {
  return {
    ...state,
    currentScreen: 'map',
  };
}
