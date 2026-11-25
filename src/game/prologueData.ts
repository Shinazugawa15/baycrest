import {
  ExpressionMood,
  LocationId,
  NpcId,
  PrologueOriginId,
  StateEffect,
} from './types';

export interface PrologueBeat {
  id: string;
  chapterTag: string;
  title: string;
  locationId: LocationId;
  cameraPreset: 'pan-left' | 'pan-right' | 'zoom-in' | 'establishing';
  speakerName: string;
  speakerNpcId?: NpcId;
  expression?: ExpressionMood;
  actorPoseLabel?: string;
  narration: string;
  dialogue?: string;
  isOriginChoice?: boolean;
}

export interface OriginOption {
  id: PrologueOriginId;
  title: string;
  subtitle: string;
  summary: string;
  effect: StateEffect;
}

export const PROLOGUE_BEATS: PrologueBeat[] = [
  {
    id: 'beat_childhood',
    chapterTag: 'Prologue · Part I',
    title: 'The Harbor Below Eastside',
    locationId: 'apartment',
    cameraPreset: 'pan-left',
    speakerName: 'Prologue',
    narration:
      'You grew up three blocks behind Baycrest’s shipping cranes, where salt rust clung to the stairwell and your parents worked double shifts just to keep the lights on. There was no trust fund, no family board seat—only a weathered notebook filled with sketches of the city skyline across the bay.',
    dialogue:
      'Every morning before high school, I watched the ferries cross toward Skyline Tower and promised myself one thing: one day I wouldn’t just watch Baycrest grow—I’d help build it.',
    actorPoseLabel: 'Sketching at the window',
  },
  {
    id: 'beat_struggle',
    chapterTag: 'Prologue · Part II',
    title: 'Forty-Five Dollars & A Fresh Lease',
    locationId: 'apartment',
    cameraPreset: 'zoom-in',
    speakerName: 'Prologue',
    narration:
      'Two years of night-shift freelance layouts and restaurant dishwashing barely covered your security deposit on a tiny Westside studio. After paying first month’s rent and utility fees this morning, your checking account sits at exactly $45—with zero safety net if things go south.',
    dialogue:
      'My old laptop hums on the desk. Rent is due again at the end of the month, and nobody in Downtown Plaza knows my name yet. Everything from here on out has to be earned.',
    actorPoseLabel: 'Checking remaining savings',
  },
  {
    id: 'beat_spark',
    chapterTag: 'Prologue · Part III',
    title: 'A Chance Spark at Harbor Roast',
    locationId: 'cafe',
    cameraPreset: 'pan-right',
    speakerName: 'Maya Lin',
    speakerNpcId: 'maya',
    expression: 'warm',
    actorPoseLabel: 'Pouring morning espresso',
    narration:
      'Earlier this week, while nursing a cheap black coffee at Harbor Roast Cafe, you noticed Maya pinning coastal contact sheets to the corkboard while Victoria Sterling from Apex Media reviewed layouts by the window.',
    dialogue:
      '“Baycrest has amazing independent bakers, indie record curators, and waterfront chefs—they just need someone sharp enough to connect the dots. Drop by whenever you’re ready to hustle.”',
  },
  {
    id: 'beat_bank_warning',
    chapterTag: 'Prologue · Part IV',
    title: 'Old Money & New Ambition',
    locationId: 'bank',
    cameraPreset: 'establishing',
    speakerName: 'Arthur Pendelton',
    speakerNpcId: 'arthur',
    expression: 'thoughtful',
    actorPoseLabel: 'Reviewing civic ledgers',
    narration:
      'Across town at First Baycrest Bank, rumors circulate about outside developers eyeing the South Pier boardwalk. Arthur Pendelton quietly champions local entrepreneurs—provided they earn community trust first.',
    dialogue:
      '“Capital follows credibility in Baycrest. Prove you can deliver for neighborhood shops, build real relationships, and the doors to Skyline Tower will open.”',
  },
  {
    id: 'beat_origin_choice',
    chapterTag: 'Prologue · Your Motivation',
    title: 'Define Your Starting Drive',
    locationId: 'rooftop',
    cameraPreset: 'zoom-in',
    speakerName: 'Your Decision',
    narration:
      'Standing on your first morning in Baycrest with $45 in your pocket and the whole coastal city ahead, what vision drives your climb from nothing toward your first empire?',
    isOriginChoice: true,
  },
];

export const ORIGIN_OPTIONS: OriginOption[] = [
  {
    id: 'media',
    title: 'Creative Media Architect',
    subtitle: '+2 Intellect · +$20 Savings · Maya remembers your portfolio',
    summary:
      'Turn sharp storytelling, design pitches, and cultural curation into a coastal media powerhouse.',
    effect: {
      intellectDelta: 2,
      moneyDelta: 20,
      xpDelta: 20,
      setFlags: { origin_media: true },
      npcDelta: {
        npcId: 'maya',
        affection: 5,
        trust: 6,
        addMemory: 'Shared your media vision during the harbor prologue.',
      },
    },
  },
  {
    id: 'hospitality',
    title: 'Coastal Hospitality & Community',
    subtitle: '+2 Charm · +4 Reputation · Marco & Arthur note your warmth',
    summary:
      'Earn people’s trust first—uniting cafés, bistros, and neighborhood storefronts under one banner.',
    effect: {
      charmDelta: 2,
      reputationDelta: 4,
      xpDelta: 20,
      setFlags: { origin_hospitality: true },
      npcDelta: {
        npcId: 'marco',
        affection: 5,
        trust: 6,
        addMemory: 'Impressed Marco with your passion for Baycrest hospitality.',
      },
    },
  },
  {
    id: 'venture',
    title: 'Relentless Venture Builder',
    subtitle: '+2 Fitness · +15 Max Energy · Coach Leo respects your grit',
    summary:
      'Outwork every room—grind early mornings, compound every dollar, and scale into real estate.',
    effect: {
      fitnessDelta: 2,
      energyDelta: 15,
      xpDelta: 20,
      setFlags: { origin_venture: true },
      npcDelta: {
        npcId: 'leo',
        affection: 5,
        trust: 6,
        addMemory: 'Pledged to outwork every obstacle from day one.',
      },
    },
  },
];
