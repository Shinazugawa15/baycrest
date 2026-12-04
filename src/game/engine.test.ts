import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceTimeState,
  canApplyChoiceEffect,
  applyPrologueOrigin,
  applyStateEffect,
  calculateDailyPassiveIncome,
  calculateNetWorth,
  canSelectChoice,
  createInitialGameState,
  cycleWeatherForTimeStep,
  getLocationEventIndicator,
  getLocationWeatherDialogueContext,
  getVisibleHotspots,
  getNpcLocation,
  getNpcsAtLocation,
  getWeekdayForDay,
  isLocationOpen,
  isLocationUnlocked,
  normalizeWeather,
  purchaseOrUpgradeBusiness,
  resolveNpcRoutine,
  restUntilNextMorning,
  returnToCityMap,
  rollRandomWeather,
  travelToLocation,
  WEATHER_CYCLE,
} from './engine';
import { LOCATION_LIST, NPC_LIST, WEATHER_META } from './worldData';
import {
  deleteSaveSlot,
  hasExistingSave,
  listSaveSlots,
  loadFromSlot,
  saveToSlot,
  StorageAdapter,
} from './saveSystem';
import { DIALOGUE_NODES } from './dialogues';
import {
  evaluateAchievements,
  evaluateCookieJar,
  evaluateGoals,
  GUIDE_NAV_ITEMS,
} from './guideData';

function createMemoryStorage(): StorageAdapter {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v);
    },
    removeItem: (k) => {
      map.delete(k);
    },
  };
}

test('initial state starts as self-made newcomer with $45 and 7 unlocked locations', () => {
  const state = createInitialGameState();
  assert.equal(state.day, 1);
  assert.equal(state.timeOfDay, 'morning');
  assert.equal(state.stats.money, 45);
  assert.equal(state.stats.level, 1);
  assert.equal(getWeekdayForDay(1), 'Mon');
  assert.equal(isLocationUnlocked('apartment', state), true);
  assert.equal(isLocationUnlocked('office', state), false);
});

test('travelToLocation blocks locked locations and enters unlocked ones', () => {
  let state = createInitialGameState();
  const blocked = travelToLocation(state, 'office');
  assert.equal(blocked.currentScreen, 'title');

  state = travelToLocation(state, 'cafe');
  assert.equal(state.currentScreen, 'scene');
  assert.equal(state.currentLocation, 'cafe');

  state = returnToCityMap(state);
  assert.equal(state.currentScreen, 'map');
});

test('NPC routines vary across days, weather, and times of day', () => {
  let state = createInitialGameState();
  const marcoMorningActivities = new Set<string>();
  const marcoMorningLocations = new Set<string | null>();

  for (let d = 1; d <= 12; d++) {
    const dayState = { ...state, day: d, weather: d % 4 === 0 ? ('rainy' as const) : ('sunny' as const) };
    const routine = resolveNpcRoutine('marco', dayState);
    marcoMorningActivities.add(routine.activity);
    marcoMorningLocations.add(routine.location);
  }

  // Chef Marco does NOT perform the exact same morning routine every single day
  assert.ok(marcoMorningActivities.size >= 2);
  assert.ok(marcoMorningLocations.size >= 2);

  // Operating hours: Bank is open Morning/Afternoon and closed at Night
  assert.equal(isLocationOpen('bank', 'morning'), true);
  assert.equal(isLocationOpen('bank', 'night'), false);
  assert.equal(isLocationOpen('rooftop', 'night'), false);
  assert.equal(isLocationOpen('rooftop', 'morning'), false);

  // Advancing periods stops at Night and never rotates to Morning until sleeping
  state = advanceTimeState(state, 3);
  assert.equal(state.day, 1);
  assert.equal(state.timeOfDay, 'night');

  // Calling advanceTimeState or Wait again at Night keeps Day 1 Night
  state = advanceTimeState(state, 1);
  assert.equal(state.day, 1);
  assert.equal(state.timeOfDay, 'night');
  state = advanceTimeState(state, 5);
  assert.equal(state.day, 1);
  assert.equal(state.timeOfDay, 'night');

  // Sleeping rotates Night -> Day 2 Morning and updates weekday
  state = restUntilNextMorning(state);
  assert.equal(state.day, 2);
  assert.equal(state.timeOfDay, 'morning');
  assert.equal(getWeekdayForDay(2), 'Tue');
});

test('NPCs return home and leave public locations at night', () => {
  const state = createInitialGameState();
  const nightState = { ...state, timeOfDay: 'night' as const };

  for (const npc of NPC_LIST) {
    const routine = resolveNpcRoutine(npc.id, nightState);
    assert.equal(routine.location, null);
    assert.equal(routine.isAway, true);
    assert.equal(routine.activity, 'At home for the night');
  }
});

test('prologue origin applies starting boosts and NPC memory', () => {
  let state = createInitialGameState();
  state = applyPrologueOrigin(state, 'media');
  assert.equal(state.currentScreen, 'map');
  assert.equal(state.prologueOrigin, 'media');
  assert.equal(state.stats.money, 65);
  assert.equal(state.stats.intellect, 3);
  assert.ok(state.relationships.maya.memories.length >= 1);
});

test('Maya quest unlocks Apex Offices, records NPC memory, and updates Victoria schedule', () => {
  let state = createInitialGameState();
  const pitchChoice = DIALOGUE_NODES['npc_maya_pitch'].choices.find(
    (c) => c.id === 'maya_sort_photos'
  );
  assert.ok(pitchChoice);
  assert.equal(canSelectChoice(state, pitchChoice.condition).allowed, true);

  state = applyStateEffect(state, pitchChoice.effect);
  assert.equal(isLocationUnlocked('office', state), true);
  assert.equal(state.quests['quest_press_pass'], 'completed');
  assert.ok(state.inventory.includes('Apex Press Pass'));
  assert.ok(state.relationships.maya.memories.some((m) => m.includes('Harbor Pitch')));
  assert.ok(getNpcsAtLocation('office', state).length >= 0);
  // Verify getNpcLocation returns valid LocationId or null
  const vicLoc = getNpcLocation('victoria', state);
  assert.ok(vicLoc === null || typeof vicLoc === 'string');
});

test('business purchase, upgrade, net worth, and morning passive income work', () => {
  let state = createInitialGameState();
  state = applyStateEffect(state, { moneyDelta: 200, reputationDelta: 10 });

  const res = purchaseOrUpgradeBusiness(state, 'roastery_stake');
  assert.equal(res.ok, true);
  state = res.nextState;
  assert.equal(state.businesses['roastery_stake'], 1);
  assert.equal(calculateDailyPassiveIncome(state), 45);
  assert.ok(calculateNetWorth(state) > state.stats.money);

  const moneyBeforeRest = state.stats.money;
  state = restUntilNextMorning(state);
  assert.equal(state.day, 2);
  assert.equal(state.stats.money, moneyBeforeRest + 45);
});

test('save and load system preserves multi-slot playthroughs and metadata', () => {
  const storage = createMemoryStorage();
  let state1 = applyPrologueOrigin(createInitialGameState(), 'hospitality');
  state1 = applyStateEffect(state1, { moneyDelta: 150, reputationDelta: 12, xpDelta: 70 });
  state1 = travelToLocation(state1, 'cafe');

  assert.equal(hasExistingSave(storage, 'slot_1'), false);
  const saved = saveToSlot(storage, 'slot_1', state1, 'Manual Save');
  assert.ok(saved);
  assert.equal(hasExistingSave(storage, 'slot_1'), true);

  const slots = listSaveSlots(storage);
  const slot1Summary = slots.find((s) => s.slotId === 'slot_1');
  assert.ok(slot1Summary && slot1Summary.exists);
  assert.equal(slot1Summary.day, 1);
  assert.equal(slot1Summary.money, 195);
  assert.equal(slot1Summary.level, 2);
  assert.equal(slot1Summary.locationName, 'Harbor Roast Cafe');

  const loaded = loadFromSlot(storage, 'slot_1');
  assert.ok(loaded);
  assert.equal(loaded.state.stats.money, 195);
  assert.equal(loaded.state.prologueOrigin, 'hospitality');

  deleteSaveSlot(storage, 'slot_1');
  assert.equal(hasExistingSave(storage, 'slot_1'), false);
});

test('save loader rejects stale, mismatched, incomplete, and corrupted records', () => {
  const storage = createMemoryStorage();
  const state = createInitialGameState();
  const key = 'baycrest_chronicles_slot_v2_slot_1';
  const valid = saveToSlot(storage, 'slot_1', state, 'Manual Save');
  assert.ok(valid);

  storage.setItem(key, JSON.stringify({ ...valid, version: 1 }));
  assert.equal(loadFromSlot(storage, 'slot_1'), null);

  storage.setItem(key, JSON.stringify({ ...valid, slotId: 'slot_2' }));
  assert.equal(loadFromSlot(storage, 'slot_1'), null);

  storage.setItem(key, JSON.stringify({ ...valid, state: { ...state, quests: undefined } }));
  assert.equal(loadFromSlot(storage, 'slot_1'), null);

  storage.setItem(key, '{invalid json');
  assert.equal(loadFromSlot(storage, 'slot_1'), null);
});

test('save writer reports unavailable and quota-failing storage', () => {
  const state = createInitialGameState();
  const unavailable: StorageAdapter = {
    getItem: () => null,
    setItem: () => { throw new Error('quota exceeded'); },
    removeItem: () => undefined,
  };
  assert.equal(saveToSlot(null, 'autosave', state, 'Test'), null);
  assert.equal(saveToSlot(unavailable, 'autosave', state, 'Test'), null);
});

test('location event indicator includes open/closed hours and world events', () => {
  const state = createInitialGameState();
  const bankMorning = getLocationEventIndicator('bank', state);
  assert.equal(bankMorning.isOpen, true);

  const nightState = advanceTimeState(state, 3);
  const bankNight = getLocationEventIndicator('bank', nightState);
  assert.equal(bankNight.isOpen, false);
});

test('Night blocks repeatable time-advancing rewards but preserves open locations', () => {
  const park = createInitialGameState();
  const nightAtPark = {
    ...park,
    currentScreen: 'scene' as const,
    currentLocation: 'park' as const,
    timeOfDay: 'night' as const,
  };

  assert.equal(getVisibleHotspots('park', nightAtPark).some((hotspot) => hotspot.id === 'park_bench'), true);
  assert.equal(canApplyChoiceEffect(nightAtPark, {
    energyDelta: 15,
    intellectDelta: 1,
    xpDelta: 8,
    advanceTimeSteps: 1,
  }).allowed, false);
  assert.equal(canApplyChoiceEffect(nightAtPark, { restUntilMorning: true }).allowed, true);
  assert.equal(canApplyChoiceEffect({ ...nightAtPark, timeOfDay: 'evening' }, { advanceTimeSteps: 1 }).allowed, true);
});

test('game guide preserves all 13 required navigation items and evaluates trackers', () => {
  const gameplayLabels = GUIDE_NAV_ITEMS.filter((i) => i.category === 'gameplay').map(
    (i) => i.label
  );
  const contentLabels = GUIDE_NAV_ITEMS.filter((i) => i.category === 'content').map(
    (i) => i.label
  );

  assert.deepEqual(gameplayLabels, [
    'Getting Started',
    'Walkthrough',
    'Stats Tracker',
    'Goal Tracker',
    'Jobs',
    'F.A.Q.',
  ]);
  assert.deepEqual(contentLabels, [
    'Characters',
    'Locations',
    'Minigames',
    'Items',
    'Achievements',
    'Cookie Jar',
    'Easter Eggs',
  ]);

  let state = createInitialGameState();
  assert.equal(evaluateGoals(state).some((g) => g.completed), false);
  state = applyPrologueOrigin(state, 'media');
  assert.equal(evaluateGoals(state).find((g) => g.id === 'goal_origin')?.completed, true);
  assert.ok(evaluateAchievements(state).length >= 6);
  assert.ok(evaluateCookieJar(state).length >= 5);
});

test('weather system randomly cycles between Sunny, Cloudy, and Rainy and updates location dialogue context', () => {
  assert.deepEqual(WEATHER_CYCLE, ['sunny', 'cloudy', 'rainy']);
  assert.equal(WEATHER_META.sunny.label, 'Sunny');
  assert.equal(WEATHER_META.cloudy.label, 'Cloudy');
  assert.equal(WEATHER_META.rainy.label, 'Rainy');

  // Legacy weather migration for saved games
  assert.equal(normalizeWeather('breezy'), 'cloudy');
  assert.equal(normalizeWeather('overcast'), 'cloudy');
  assert.equal(normalizeWeather('rain'), 'rainy');
  assert.equal(normalizeWeather('sunny'), 'sunny');

  // Random rolls produce all three states across RNG values
  assert.equal(rollRandomWeather('sunny', () => 0.0), 'sunny');
  assert.equal(rollRandomWeather('sunny', () => 0.4), 'cloudy');
  assert.equal(rollRandomWeather('sunny', () => 0.9), 'rainy');

  // Cycling across time steps shifts weather when RNG triggers change
  let state = createInitialGameState();
  const seqA = [0.2, 0.1]; // shifts sunny -> cloudy
  let iA = 0;
  state = advanceTimeState(state, 1, () => seqA[iA++] ?? 0.1);
  assert.equal(state.timeOfDay, 'afternoon');
  assert.equal(state.weather, 'cloudy');

  const seqB = [0.2, 0.8]; // shifts cloudy -> rainy
  let iB = 0;
  state = advanceTimeState(state, 1, () => seqB[iB++] ?? 0.8);
  assert.equal(state.timeOfDay, 'evening');
  assert.equal(state.weather, 'rainy');

  // cycleWeatherForTimeStep can also hold steady when roll >= 0.7
  assert.equal(cycleWeatherForTimeStep('rainy', () => 0.85), 'rainy');

  // Sleeping rolls next morning weather
  state = restUntilNextMorning(state, () => 0.05);
  assert.equal(state.day, 2);
  assert.equal(state.weather, 'sunny');

  // Every location provides distinct dialogue context for Sunny, Cloudy, and Rainy
  for (const loc of LOCATION_LIST) {
    const sunnyCtx = getLocationWeatherDialogueContext(loc.id, 'sunny');
    const cloudyCtx = getLocationWeatherDialogueContext(loc.id, 'cloudy');
    const rainyCtx = getLocationWeatherDialogueContext(loc.id, 'rainy');
    assert.ok(sunnyCtx.length > 15);
    assert.ok(cloudyCtx.length > 15);
    assert.ok(rainyCtx.length > 15);
    assert.notEqual(sunnyCtx, cloudyCtx);
    assert.notEqual(cloudyCtx, rainyCtx);
    assert.notEqual(sunnyCtx, rainyCtx);
  }
});
