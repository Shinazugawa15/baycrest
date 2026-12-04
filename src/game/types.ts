export type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'night';

export type DayOfWeek = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

export type WeatherType = 'sunny' | 'cloudy' | 'rainy';

export type LocationId =
  | 'apartment'
  | 'cafe'
  | 'restaurant'
  | 'park'
  | 'bank'
  | 'gym'
  | 'mall'
  | 'office'
  | 'business_shop'
  | 'rooftop';

export type NpcId = 'maya' | 'leo' | 'victoria' | 'chloe' | 'arthur' | 'marco';

export type GameScreen = 'title' | 'prologue' | 'map' | 'scene';

export type AnimationPose =
  | 'standing'
  | 'walking'
  | 'sitting'
  | 'working'
  | 'drinking'
  | 'eating'
  | 'exercising'
  | 'cooking'
  | 'sleeping';

export type ExpressionMood =
  | 'neutral'
  | 'happy'
  | 'excited'
  | 'thoughtful'
  | 'focused'
  | 'warm'
  | 'impressed';

export type PrologueOriginId = 'media' | 'hospitality' | 'venture';

export type BusinessId =
  | 'roastery_stake'
  | 'vinyl_label'
  | 'apex_studio'
  | 'bistro_patio'
  | 'skyline_holding';

export type SaveSlotId = 'autosave' | 'slot_1' | 'slot_2' | 'slot_3';

export interface PlayerStats {
  money: number;
  energy: number;
  maxEnergy: number;
  reputation: number;
  charm: number;
  fitness: number;
  intellect: number;
  xp: number;
  level: number;
}

export interface NpcRelationship {
  affection: number;
  trust: number;
  met: boolean;
  talkedToday: boolean;
  conversationCount: number;
  lastMetDay: number;
  memories: string[];
}

export type QuestStatus = 'locked' | 'available' | 'active' | 'completed';

export interface QuestDefinition {
  id: string;
  title: string;
  giver: NpcId;
  summary: string;
  nextHint: string;
  rewardText: string;
}

export interface BusinessDefinition {
  id: BusinessId;
  name: string;
  locationId: LocationId;
  description: string;
  baseCost: number;
  upgradeCostStep: number;
  dailyIncomeBase: number;
  maxLevel: number;
  requiredReputation: number;
}

export interface WorldEventDefinition {
  id: string;
  title: string;
  description: string;
  locationId: LocationId;
  bonusText: string;
}

export interface NpcRoutineOption {
  location: LocationId;
  fallbackLocation?: LocationId;
  activity: string;
  pose: AnimationPose;
  mood: ExpressionMood;
  targetObjectId?: string;
  weight?: number;
  weatherFilter?: WeatherType[];
  weekendOnly?: boolean;
  weekdayOnly?: boolean;
  minReputation?: number;
}

export interface NpcRoutineResult {
  location: LocationId | null; // null if briefly away/off-duty
  activity: string;
  pose: AnimationPose;
  mood: ExpressionMood;
  isAway: boolean;
  variationNote?: string;
}

export interface StateEffect {
  moneyDelta?: number;
  energyDelta?: number;
  reputationDelta?: number;
  charmDelta?: number;
  fitnessDelta?: number;
  intellectDelta?: number;
  xpDelta?: number;
  npcDelta?: {
    npcId: NpcId;
    affection?: number;
    trust?: number;
    markTalked?: boolean;
    addMemory?: string;
  };
  setFlags?: Record<string, boolean>;
  addItems?: string[];
  removeItems?: string[];
  unlockLocations?: LocationId[];
  questUpdates?: Record<string, QuestStatus>;
  advanceTimeSteps?: number;
  restUntilMorning?: boolean;
  autosaveReason?: string;
}

export interface ChoiceCondition {
  minMoney?: number;
  minEnergy?: number;
  minReputation?: number;
  minCharm?: number;
  minFitness?: number;
  minIntellect?: number;
  requiredFlags?: string[];
  forbiddenFlags?: string[];
  requiredItems?: string[];
  minNpcTrust?: { npcId: NpcId; value: number };
}

export interface DialogueChoice {
  id: string;
  label: string;
  hint?: string;
  condition?: ChoiceCondition;
  effect?: StateEffect;
  nextNodeId: string | null;
}

export interface DialogueNode {
  id: string;
  speakerName: string;
  speakerNpcId?: NpcId;
  moodLabel?: string;
  expression?: ExpressionMood;
  gestureLabel?: string;
  text: string;
  effectOnEnter?: StateEffect;
  choices: DialogueChoice[];
}

export interface SceneObjectHotspot {
  id: string;
  kind: 'object' | 'activity';
  label: string;
  sublabel: string;
  xPercent: number;
  yPercent: number;
  icon:
    | 'bed'
    | 'laptop'
    | 'coffee'
    | 'board'
    | 'fountain'
    | 'weights'
    | 'vault'
    | 'shop'
    | 'menu'
    | 'desk'
    | 'vinyl'
    | 'telescope'
    | 'briefcase';
  dialogueStartNodeId: string;
  importantFlag?: string;
  minTimeOfDay?: TimeOfDay[];
}

export interface LocationDefinition {
  id: LocationId;
  name: string;
  district: string;
  category: string;
  description: string;
  mapX: number;
  mapY: number;
  unlockedByDefault: boolean;
  unlockRequirementLabel?: string;
  isOutdoor?: boolean;
  openTimes: TimeOfDay[];
  hoursLabel: string;
  hotspots: SceneObjectHotspot[];
  /** Scene-relative NPC foot anchors. Lower y values represent farther depth and smaller sprites. */
  npcPositions: Array<{ xPercent: number; yPercent: number }>;
}

export interface NpcDefinition {
  id: NpcId;
  name: string;
  shortName: string;
  role: string;
  personality: string;
  bio: string;
  accentColor: string;
  routines: Record<TimeOfDay, NpcRoutineOption[]>;
}

export interface GameState {
  day: number;
  timeOfDay: TimeOfDay;
  weather: WeatherType;
  chapter: number;
  prologueOrigin: PrologueOriginId | null;
  currentScreen: GameScreen;
  currentLocation: LocationId;
  stats: PlayerStats;
  relationships: Record<NpcId, NpcRelationship>;
  unlockedLocations: LocationId[];
  businesses: Partial<Record<BusinessId, number>>;
  flags: Record<string, boolean>;
  inventory: string[];
  quests: Record<string, QuestStatus>;
  visitedLocations: LocationId[];
  activeWorldEventId: string | null;
  recentLog: string[];
}

export interface SaveSlotSummary {
  slotId: SaveSlotId;
  label: string;
  exists: boolean;
  savedAtIso?: string;
  day?: number;
  weekday?: DayOfWeek;
  timeOfDay?: TimeOfDay;
  level?: number;
  playerTitle?: string;
  locationName?: string;
  money?: number;
  netWorth?: number;
  progressPercent?: number;
  reason?: string;
}

export interface SavedGameRecord {
  version: number;
  slotId: SaveSlotId;
  savedAtIso: string;
  reason: string;
  state: GameState;
}
