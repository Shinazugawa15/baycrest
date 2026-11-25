import {
  calculateDailyPassiveIncome,
  calculateNetWorth,
  calculateProgressPercent,
  isLocationUnlocked,
} from './engine';
import { GameState, LocationId } from './types';
import { BUSINESS_DEFINITIONS, LOCATION_LIST, QUEST_DEFINITIONS } from './worldData';

export type GuideCategoryId = 'gameplay' | 'content';

export type GuideSectionId =
  | 'getting_started'
  | 'walkthrough'
  | 'stats_tracker'
  | 'goal_tracker'
  | 'jobs'
  | 'faq'
  | 'characters'
  | 'locations'
  | 'minigames'
  | 'items'
  | 'achievements'
  | 'cookie_jar'
  | 'easter_eggs';

export interface GuideNavItem {
  id: GuideSectionId;
  category: GuideCategoryId;
  label: string;
  subtitle: string;
}

export const GUIDE_CATEGORIES: Array<{
  id: GuideCategoryId;
  heading: string;
  description: string;
}> = [
  {
    id: 'gameplay',
    heading: 'GAMEPLAY',
    description:
      'Essential mechanics, step-by-step progression, live career tracking, and answers for building your Baycrest empire.',
  },
  {
    id: 'content',
    heading: 'CONTENT',
    description:
      'Complete compendium of Baycrest locals, coastal districts, interactive activities, items, milestones, and hidden secrets.',
  },
];

export const GUIDE_NAV_ITEMS: GuideNavItem[] = [
  // GAMEPLAY
  {
    id: 'getting_started',
    category: 'gameplay',
    label: 'Getting Started',
    subtitle: 'Controls, time periods, energy & first steps',
  },
  {
    id: 'walkthrough',
    category: 'gameplay',
    label: 'Walkthrough',
    subtitle: 'District unlocks & storyline quest guide',
  },
  {
    id: 'stats_tracker',
    category: 'gameplay',
    label: 'Stats Tracker',
    subtitle: 'Live wealth, XP level & personal attributes',
  },
  {
    id: 'goal_tracker',
    category: 'gameplay',
    label: 'Goal Tracker',
    subtitle: 'Self-made milestones from $45 to billionaire',
  },
  {
    id: 'jobs',
    category: 'gameplay',
    label: 'Jobs',
    subtitle: 'Active shifts, freelance sprints & passive ventures',
  },
  {
    id: 'faq',
    category: 'gameplay',
    label: 'F.A.Q.',
    subtitle: 'Schedules, weather shifts, hours & saves',
  },
  // CONTENT
  {
    id: 'characters',
    category: 'content',
    label: 'Characters',
    subtitle: 'Baycrest residents, live routines & memories',
  },
  {
    id: 'locations',
    category: 'content',
    label: 'Locations',
    subtitle: 'All ten coastal districts & opening hours',
  },
  {
    id: 'minigames',
    category: 'content',
    label: 'Minigames',
    subtitle: 'Hands-on activities, circuits & skill shifts',
  },
  {
    id: 'items',
    category: 'content',
    label: 'Items',
    subtitle: 'Passes, collectibles & quest inventory',
  },
  {
    id: 'achievements',
    category: 'content',
    label: 'Achievements',
    subtitle: 'Career honors & relationship benchmarks',
  },
  {
    id: 'cookie_jar',
    category: 'content',
    label: 'Cookie Jar',
    subtitle: 'Bonus discoveries & hidden city interactions',
  },
  {
    id: 'easter_eggs',
    category: 'content',
    label: 'Easter Eggs',
    subtitle: 'Coastal lore, callbacks & subtle details',
  },
];

export interface JobGuideEntry {
  id: string;
  title: string;
  locationId: LocationId;
  hotspotLabel: string;
  energyCost: number;
  payLabel: string;
  statGain: string;
  requirement: string;
}

export const JOB_GUIDE_LIST: JobGuideEntry[] = [
  {
    id: 'job_freelance',
    title: 'Freelance Design Layout',
    locationId: 'apartment',
    hotspotLabel: 'Desk Laptop',
    energyCost: 25,
    payLabel: '+$40',
    statGain: '+1 Intellect · +2 Rep · +15 XP',
    requirement: '25 Energy',
  },
  {
    id: 'job_cafe',
    title: 'Harbor Roast Rush Shift',
    locationId: 'cafe',
    hotspotLabel: 'Espresso Counter',
    energyCost: 25,
    payLabel: '+$45',
    statGain: '+1 Charm · +2 Rep · +15 XP',
    requirement: '25 Energy',
  },
  {
    id: 'job_bank',
    title: 'Civic Ledger Audit',
    locationId: 'bank',
    hotspotLabel: 'Teller Counter',
    energyCost: 25,
    payLabel: '+$55',
    statGain: '+1 Intellect · +2 Rep · +18 XP',
    requirement: '25 Energy · Daytime Hours',
  },
  {
    id: 'job_bistro',
    title: 'Bistro Sol Host & Service',
    locationId: 'restaurant',
    hotspotLabel: 'Chef’s Tasting Table',
    energyCost: 25,
    payLabel: '+$60',
    statGain: '+1 Charm · +3 Rep · +18 XP',
    requirement: '25 Energy',
  },
  {
    id: 'job_boardwalk',
    title: 'Boardwalk Vinyl Clerk Shift',
    locationId: 'business_shop',
    hotspotLabel: 'Vinyl Crates & Counter',
    energyCost: 25,
    payLabel: '+$70',
    statGain: '+1 Charm · +3 Rep · +22 XP',
    requirement: 'Unlock Boardwalk Records & Curios',
  },
  {
    id: 'job_office',
    title: 'Apex Media Editorial Sprint',
    locationId: 'office',
    hotspotLabel: 'Editorial Workstation',
    energyCost: 30,
    payLabel: '+$85',
    statGain: '+1 Intellect · +4 Rep · +25 XP',
    requirement: 'Unlock Apex Media Offices',
  },
  {
    id: 'job_rooftop',
    title: 'Skyline VIP Networking Mixer',
    locationId: 'rooftop',
    hotspotLabel: 'VIP Networking Sofa',
    energyCost: 20,
    payLabel: '+$40',
    statGain: '+2 Charm · +5 Rep · +25 XP',
    requirement: 'Unlock Skyline Rooftop Lounge',
  },
];

export interface MinigameActivityEntry {
  id: string;
  title: string;
  locationId: LocationId;
  category: string;
  description: string;
  rewardSummary: string;
}

export const MINIGAME_ACTIVITIES: MinigameActivityEntry[] = [
  {
    id: 'mg_freelance',
    title: 'Studio Layout Sprint',
    locationId: 'apartment',
    category: 'Creative Hustle',
    description:
      'Deliver sharp editorial mockups from your Westside studio desk before evening deadlines.',
    rewardSummary: '+$40 · +1 Intellect · +15 XP',
  },
  {
    id: 'mg_espresso',
    title: 'Morning Espresso Rush',
    locationId: 'cafe',
    category: 'Service Timing',
    description:
      'Pull shots and serve regulars during Harbor Roast’s morning and afternoon rush.',
    rewardSummary: '+$45 · +1 Charm · +15 XP',
  },
  {
    id: 'mg_ironworks',
    title: 'Kettlebell & Squat Conditioning',
    locationId: 'gym',
    category: 'Athletic Training',
    description:
      'Complete Coach Leo’s progressive strength circuit to unlock higher Max Energy stamina.',
    rewardSummary: '+1 Fitness · +15 XP',
  },
  {
    id: 'mg_jog',
    title: 'Lakeside Tempo Run',
    locationId: 'park',
    category: 'Endurance',
    description:
      'Run the scenic Central Park bayfront loop or sketch by the fountain for mental clarity.',
    rewardSummary: '+1 Fitness or +1 Intellect',
  },
  {
    id: 'mg_crates',
    title: 'Rare Vinyl Crate Digging',
    locationId: 'business_shop',
    category: 'Curation',
    description:
      'Catalog classic 1970s coastal soul pressings and host South Pier music collectors.',
    rewardSummary: '+$70 · +1 Charm · +22 XP',
  },
  {
    id: 'mg_editorial',
    title: 'Skyline Creative Briefs',
    locationId: 'office',
    category: 'Media Strategy',
    description:
      'Pitch campaign storyboards on Apex Media’s glass-walled strategy desks.',
    rewardSummary: '+$85 · +1 Intellect · +25 XP',
  },
];

export interface ItemCatalogEntry {
  name: string;
  source: string;
  purpose: string;
}

export const ITEM_CATALOG: ItemCatalogEntry[] = [
  {
    name: 'Apex Press Pass',
    source: 'Maya Lin (The Harbor Pitch)',
    purpose: 'Grants permanent access to Apex Media Offices in Skyline Tower.',
  },
  {
    name: 'Vintage Vinyl Crate',
    source: 'Crestview Mall Boutique ($35)',
    purpose: 'Deliver to Chloe Mercer to reopen Boardwalk Records & Curios.',
  },
  {
    name: 'Fresh Coastal Herbs',
    source: 'Baycrest Central Park Flowerbed',
    purpose: 'Deliver to Chef Marco Bellini for Bistro Sol’s tasting menu.',
  },
  {
    name: 'VIP Rooftop Pass',
    source: 'Victoria Sterling or Arthur Pendelton (20+ Rep)',
    purpose: 'Unlocks the exclusive Skyline Rooftop Lounge above the harbor.',
  },
  {
    name: 'Artisan Coffee Blend',
    source: 'Crestview Mall Boutique ($18)',
    purpose: 'Boosts Charm and Reputation when browsing downtown gifts.',
  },
];

export interface FaqEntry {
  q: string;
  a: string;
}

export const FAQ_ENTRIES: FaqEntry[] = [
  {
    q: 'Why do NPCs appear in different places on different mornings?',
    a: 'Every Baycrest resident follows a dynamic schedule influenced by the day of the week, time period, coastal weather (such as Coastal Rain moving park visitors indoors), story unlocks, and occasional out-of-town errands.',
  },
  {
    q: 'How do I advance past Night, restore Energy, and collect business income?',
    a: 'Night does not rotate to Morning automatically. Visit Your Apartment and interact with Rest & Sleep to sleep until Morning—sleeping begins the next day, refills 100% Energy, collects passive daily income from owned ventures, rolls a new World Event, and Autosaves.',
  },
  {
    q: 'Can I still visit a district when it is After Hours?',
    a: 'Yes. Operating hours indicate peak business and teller availability, while unlocked districts remain accessible for exploration and catching locals who stay late.',
  },
  {
    q: 'How do multiple save slots and Autosave work?',
    a: 'Baycrest Chronicles maintains 1 dedicated Autosave slot plus 3 manual Save Slots via your Smartphone or Title Screen. Overwriting an occupied slot always asks for confirmation first.',
  },
  {
    q: 'How do I reach Self-Made Billionaire status?',
    a: 'Complete neighborhood quests to unlock all 10 districts, build Reputation and Relationships, acquire all 5 Baycrest Ventures and upgrade them to Tier 3, and raise your XP level to Level 6.',
  },
];

export interface GuideTrackerItem {
  id: string;
  title: string;
  detail: string;
  completed: boolean;
}

export function evaluateGoals(state: GameState): GuideTrackerItem[] {
  const ownedVentureCount = Object.values(state.businesses).filter(
    (lvl) => (lvl ?? 0) > 0
  ).length;
  const completedQuests = Object.values(state.quests).filter(
    (q) => q === 'completed'
  ).length;

  return [
    {
      id: 'goal_origin',
      title: 'Define Your Self-Made Origin',
      detail: 'Complete the cinematic prologue and choose your starting drive.',
      completed: state.prologueOrigin !== null,
    },
    {
      id: 'goal_capital',
      title: 'Build Seed Capital ($200+ Net Worth)',
      detail: `Current Net Worth: $${calculateNetWorth(state)}`,
      completed: calculateNetWorth(state) >= 200,
    },
    {
      id: 'goal_venture',
      title: 'Acquire Your First Baycrest Venture',
      detail: `Owned ventures: ${ownedVentureCount}/${BUSINESS_DEFINITIONS.length}`,
      completed: ownedVentureCount >= 1,
    },
    {
      id: 'goal_rep',
      title: 'Earn Citywide Credibility (20+ Reputation)',
      detail: `Current Reputation: ${state.stats.reputation}/20`,
      completed: state.stats.reputation >= 20,
    },
    {
      id: 'goal_districts',
      title: 'Unlock All 10 Baycrest Districts',
      detail: `Unlocked: ${state.unlockedLocations.length}/${LOCATION_LIST.length}`,
      completed: state.unlockedLocations.length >= LOCATION_LIST.length,
    },
    {
      id: 'goal_quests',
      title: 'Complete All 5 Signature Storylines',
      detail: `Completed: ${completedQuests}/${QUEST_DEFINITIONS.length}`,
      completed: completedQuests >= QUEST_DEFINITIONS.length,
    },
    {
      id: 'goal_tycoon',
      title: 'Reach Level 6 (Self-Made Billionaire)',
      detail: `Current Level: ${state.stats.level} · Progress: ${calculateProgressPercent(state)}%`,
      completed: state.stats.level >= 6,
    },
  ];
}

export function evaluateAchievements(state: GameState): GuideTrackerItem[] {
  const metCount = Object.values(state.relationships).filter((r) => r.met).length;
  const maxTrust = Math.max(
    ...Object.values(state.relationships).map((r) => r.trust)
  );
  const totalBusinessTiers = Object.values(state.businesses).reduce(
    (acc, t) => acc + (t ?? 0),
    0
  );

  return [
    {
      id: 'ach_explorer',
      title: 'Baycrest Walker',
      detail: 'Visit at least 5 different coastal districts.',
      completed: state.visitedLocations.length >= 5,
    },
    {
      id: 'ach_social',
      title: 'Circle of Six',
      detail: `Meet all 6 key residents across Baycrest (${metCount}/6 met).`,
      completed: metCount >= 6,
    },
    {
      id: 'ach_trusted',
      title: 'Trusted Confidant',
      detail: `Reach 25+ Trust with any Baycrest resident (Best: ${maxTrust}).`,
      completed: maxTrust >= 25,
    },
    {
      id: 'ach_athlete',
      title: 'Ironworks Discipline',
      detail: 'Complete Coach Leo’s Morning Stride stamina challenge.',
      completed: Boolean(state.flags['leo_challenge_done']),
    },
    {
      id: 'ach_founder',
      title: 'Portfolio Builder',
      detail: `Reach 3+ total Venture upgrade tiers (Current: ${totalBusinessTiers}).`,
      completed: totalBusinessTiers >= 3,
    },
    {
      id: 'ach_skyline',
      title: 'Above the Bay',
      detail: 'Earn a VIP invitation to the Skyline Rooftop Lounge.',
      completed: isLocationUnlocked('rooftop', state),
    },
    {
      id: 'ach_passive',
      title: 'Harbor Dividend',
      detail: `Generate $150+ daily passive venture income (Current: $${calculateDailyPassiveIncome(state)}/day).`,
      completed: calculateDailyPassiveIncome(state) >= 150,
    },
  ];
}

export function evaluateCookieJar(state: GameState): GuideTrackerItem[] {
  return [
    {
      id: 'cj_laptop',
      title: 'Westside Dispatch Note',
      detail: 'Read the city bulletin or complete a sprint on your Desk Laptop.',
      completed: Boolean(state.flags['checked_laptop_day1']),
    },
    {
      id: 'cj_board',
      title: 'Harbor Roast Polaroid Flyer',
      detail: 'Inspect the Community Bulletin Board inside Harbor Roast Cafe.',
      completed: Boolean(state.flags['read_cafe_board']),
    },
    {
      id: 'cj_herbs',
      title: 'Secret Rosemary & Sea-Fennel Bed',
      detail: 'Forage fresh coastal aromatics from Baycrest Central Park.',
      completed: Boolean(state.flags['collected_park_herbs']),
    },
    {
      id: 'cj_vinyl',
      title: '1970s Surf-Soul Crate',
      detail: 'Discover the tucked-away rare record crate in Crestview Mall.',
      completed: Boolean(state.flags['bought_vintage_vinyl']),
    },
    {
      id: 'cj_all_districts',
      title: 'Master Keyholder',
      detail: 'Explore all 10 locations across Westside, Midtown, and the Pier.',
      completed: state.visitedLocations.length >= LOCATION_LIST.length,
    },
  ];
}

export interface EasterEggEntry {
  id: string;
  title: string;
  locationHint: string;
  lore: string;
}

export const EASTER_EGGS: EasterEggEntry[] = [
  {
    id: 'egg_notebook',
    title: 'The Eastside Skyline Notebook',
    locationHint: 'Prologue & Harbor Window',
    lore: 'The skyline sketch from your childhood apartment faces directly toward Apex Media’s twin glass towers and the Skyline Rooftop terrace—every early morning ferry view foreshadowed the final unlockable district.',
  },
  {
    id: 'egg_rain',
    title: 'Coastal Rain Indoors Shift',
    locationHint: 'Weather System',
    lore: 'Whenever Coastal Rain rolls across Baycrest, outdoor walkers like Maya and Arthur adjust their daily routines indoors to Harbor Roast Cafe—just like a real seaside town.',
  },
  {
    id: 'egg_marco',
    title: 'Chef Marco’s Off-Duty Routine',
    locationHint: 'Bistro Sol & Rooftop',
    lore: 'Unlike static NPCs, Chef Marco shifts from morning park foraging and seafood deliveries to midday prep, evening dinner rush, and occasional late-night rooftop breaks.',
  },
  {
    id: 'egg_plaque',
    title: 'Heritage Vault Plaque',
    locationHint: 'First Baycrest Bank',
    lore: 'Arthur Pendelton’s civic lending charter dates back to Baycrest’s original timber-pier shipwrights—favoring local craftspeople over outside conglomerates.',
  },
];
