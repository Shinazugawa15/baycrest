import { DialogueNode } from './types';

export const DIALOGUE_NODES: Record<string, DialogueNode> = {
  // ========================
  // OBJECTS & ACTIVITIES
  // ========================
  obj_apt_bed: {
    id: 'obj_apt_bed',
    speakerName: 'Your Studio',
    moodLabel: 'Rest & Autosave',
    text: 'The harbor breeze drifts through the window over your linen sheets. Resting until morning restores full energy, collects daily venture income, updates Baycrest’s daily events, and creates an Autosave.',
    choices: [
      {
        id: 'sleep_morning',
        label: 'Sleep until Morning (Full Energy · Collect Venture Income · Autosave)',
        effect: { restUntilMorning: true, autosaveReason: 'Rested until Morning' },
        nextNodeId: 'obj_apt_slept',
      },
      {
        id: 'power_nap',
        label: 'Take a short power nap (+35 Energy, advance time)',
        effect: { energyDelta: 35, advanceTimeSteps: 1 },
        nextNodeId: null,
      },
      {
        id: 'leave_bed',
        label: 'Stay awake for now',
        nextNodeId: null,
      },
    ],
  },
  obj_apt_slept: {
    id: 'obj_apt_slept',
    speakerName: 'Morning Sunlight',
    moodLabel: 'New Day · Autosaved',
    text: 'You wake up refreshed as fishing boats cross Baycrest Harbor below. Your energy is restored, your progress has been autosaved, and locals are beginning new daily routines.',
    choices: [{ id: 'done_sleep', label: 'Start the day', nextNodeId: null }],
  },

  obj_apt_laptop: {
    id: 'obj_apt_laptop',
    speakerName: 'Desk Laptop',
    moodLabel: 'Freelance & Research',
    text: 'Your inbox has local freelance design briefs and a neighborhood guide to Baycrest’s best spots.',
    choices: [
      {
        id: 'freelance_sprint',
        label: 'Complete a freelance layout (-25 Energy · +$40, +1 Intellect, +15 XP)',
        condition: { minEnergy: 25 },
        effect: {
          energyDelta: -25,
          moneyDelta: 40,
          intellectDelta: 1,
          reputationDelta: 2,
          xpDelta: 15,
          advanceTimeSteps: 1,
          setFlags: { checked_laptop_day1: true },
        },
        nextNodeId: 'obj_apt_laptop_done',
      },
      {
        id: 'check_leads',
        label: 'Read Baycrest city bulletin (+1 Intellect, +10 XP)',
        condition: { forbiddenFlags: ['checked_laptop_day1'] },
        effect: {
          intellectDelta: 1,
          xpDelta: 10,
          setFlags: { checked_laptop_day1: true },
        },
        nextNodeId: 'obj_apt_leads',
      },
      {
        id: 'close_laptop',
        label: 'Close laptop',
        nextNodeId: null,
      },
    ],
  },
  obj_apt_laptop_done: {
    id: 'obj_apt_laptop_done',
    speakerName: 'Desk Laptop',
    text: 'Client approved the draft right away! Payment landed in your account and your creative portfolio looks sharper.',
    choices: [{ id: 'ok', label: 'Nice', nextNodeId: null }],
  },
  obj_apt_leads: {
    id: 'obj_apt_leads',
    speakerName: 'Baycrest Local Dispatch',
    text: 'Tip: Maya at Harbor Roast Cafe is looking for help on a media pitch. Chloe at Crestview Mall is hunting vintage records for a pier shop. Open your Smartphone anytime to check NPC routines and ventures.',
    choices: [{ id: 'ok_leads', label: 'Good to know', nextNodeId: null }],
  },

  obj_apt_window: {
    id: 'obj_apt_window',
    speakerName: 'Harbor Window',
    text: 'From here you can spot Harbor Roast Cafe along the promenade, Central Park’s blossoms, and the glass towers of Apex Media—reminding you how far you still plan to climb.',
    choices: [{ id: 'close_win', label: 'Step away', nextNodeId: null }],
  },

  // CAFE
  obj_cafe_board: {
    id: 'obj_cafe_board',
    speakerName: 'Community Bulletin Board',
    moodLabel: 'Local Notice',
    text: 'Pinned beside polaroids of the pier is a bright flyer: "Apex Media seeks sharp local creatives — ask Maya about the Press Pass pitch!"',
    effectOnEnter: {
      setFlags: { read_cafe_board: true },
      questUpdates: { quest_press_pass: 'available' },
    },
    choices: [{ id: 'board_done', label: 'Pocket the flyer note', nextNodeId: null }],
  },

  obj_cafe_espresso: {
    id: 'obj_cafe_espresso',
    speakerName: 'Espresso Bar',
    moodLabel: 'Cafe Counter',
    text: 'Rich roasted beans fill the cafe with warmth. Would you like to grab a double espresso or pick up a quick shift behind the bar?',
    choices: [
      {
        id: 'buy_coffee',
        label: 'Order Harbor Espresso ($8 · +30 Energy)',
        condition: { minMoney: 8 },
        effect: { moneyDelta: -8, energyDelta: 30, autosaveReason: 'Cafe Purchase' },
        nextNodeId: null,
      },
      {
        id: 'cafe_shift',
        label: 'Cover a rush shift (-25 Energy · +$45, +2 Rep, +15 XP)',
        condition: { minEnergy: 25 },
        effect: {
          energyDelta: -25,
          moneyDelta: 45,
          reputationDelta: 2,
          charmDelta: 1,
          xpDelta: 15,
          advanceTimeSteps: 1,
        },
        nextNodeId: null,
      },
      {
        id: 'cafe_leave',
        label: 'Maybe later',
        nextNodeId: null,
      },
    ],
  },

  // PARK
  obj_park_fountain: {
    id: 'obj_park_fountain',
    speakerName: 'Stone Wishing Fountain',
    text: 'Clear water cascades into the carved basin while cherry petals drift across the path.',
    choices: [
      {
        id: 'toss_coin',
        label: 'Toss a lucky coin ($2 · +2 Reputation, +1 Charm)',
        condition: { minMoney: 2 },
        effect: { moneyDelta: -2, reputationDelta: 2, charmDelta: 1, xpDelta: 8 },
        nextNodeId: null,
      },
      {
        id: 'walk_away_fountain',
        label: 'Enjoy the breeze and step back',
        nextNodeId: null,
      },
    ],
  },

  obj_park_herbs: {
    id: 'obj_park_herbs',
    speakerName: 'Botanical Flowerbed',
    moodLabel: 'Coastal Garden',
    text: 'Wild sea-fennel, sweet basil, and coastal rosemary thrive along the sunny stone border—just the kind of aromatics Chef Marco uses at Bistro Sol.',
    choices: [
      {
        id: 'pick_herbs',
        label: 'Gather fresh coastal herbs for Bistro Sol',
        condition: { forbiddenFlags: ['collected_park_herbs'] },
        effect: {
          setFlags: { collected_park_herbs: true },
          addItems: ['Fresh Coastal Herbs'],
          questUpdates: { quest_bistro_tasting: 'active' },
          xpDelta: 10,
        },
        nextNodeId: 'obj_park_herbs_got',
      },
      {
        id: 'leave_herbs',
        label: 'Leave the flowerbed undisturbed',
        nextNodeId: null,
      },
    ],
  },
  obj_park_herbs_got: {
    id: 'obj_park_herbs_got',
    speakerName: 'Botanical Flowerbed',
    text: 'You bundle the fragrant herbs neatly. Bring them to Chef Marco whenever you spot him on his daily routine.',
    choices: [{ id: 'herbs_ok', label: 'Put herbs in bag', nextNodeId: null }],
  },

  obj_park_bench: {
    id: 'obj_park_bench',
    speakerName: 'Lakeside Path & Bench',
    text: 'The paved trail loops right beside the bay water.',
    choices: [
      {
        id: 'park_jog',
        label: 'Go for a brisk lakeside jog (-20 Energy · +1 Fitness, +12 XP)',
        condition: { minEnergy: 20 },
        effect: { energyDelta: -20, fitnessDelta: 1, xpDelta: 12, advanceTimeSteps: 1 },
        nextNodeId: null,
      },
      {
        id: 'park_rest',
        label: 'Sit and sketch on the bench (+15 Energy, +1 Intellect)',
        effect: { energyDelta: 15, intellectDelta: 1, xpDelta: 8, advanceTimeSteps: 1 },
        nextNodeId: null,
      },
      {
        id: 'park_cancel',
        label: 'Keep exploring',
        nextNodeId: null,
      },
    ],
  },

  // MALL
  obj_mall_boutique: {
    id: 'obj_mall_boutique',
    speakerName: 'Atrium Gift & Vinyl Boutique',
    text: 'Shelves gleam with artisan candles, coastal prints, and a tucked-away crate of classic 1970s soul & surf vinyl records.',
    choices: [
      {
        id: 'buy_vinyl_crate',
        label: 'Buy Rare Surf-Soul Vinyl ($35 · Quest Item for Chloe)',
        condition: { minMoney: 35, forbiddenFlags: ['bought_vintage_vinyl'] },
        effect: {
          moneyDelta: -35,
          setFlags: { bought_vintage_vinyl: true },
          addItems: ['Vintage Vinyl Crate'],
          xpDelta: 15,
          autosaveReason: 'Purchased Vintage Vinyl Crate',
        },
        nextNodeId: 'obj_mall_vinyl_done',
      },
      {
        id: 'buy_espresso_gift',
        label: 'Buy Artisan Coffee Blend ($18 · +2 Charm, +1 Rep)',
        condition: { minMoney: 18 },
        effect: {
          moneyDelta: -18,
          charmDelta: 2,
          reputationDelta: 1,
          xpDelta: 10,
          autosaveReason: 'Boutique Purchase',
        },
        nextNodeId: null,
      },
      {
        id: 'mall_browse_leave',
        label: 'Just browsing',
        nextNodeId: null,
      },
    ],
  },
  obj_mall_vinyl_done: {
    id: 'obj_mall_vinyl_done',
    speakerName: 'Atrium Gift & Vinyl Boutique',
    text: 'Score! You secured the mint-condition surf-soul crate. Chloe will be thrilled when you hand this to her.',
    choices: [{ id: 'vinyl_ok', label: 'Carry the crate', nextNodeId: null }],
  },

  obj_mall_kiosk: {
    id: 'obj_mall_kiosk',
    speakerName: 'Mall Digital Directory',
    text: 'The touchscreen lists Baycrest business hours: "Bank open Morning–Afternoon · Cafes & Mall open Morning–Evening · Bistro Sol open Afternoon–Night · Rooftop open Evening–Night."',
    choices: [{ id: 'kiosk_ok', label: 'Close directory', nextNodeId: null }],
  },

  // BANK
  obj_bank_teller: {
    id: 'obj_bank_teller',
    speakerName: 'First Baycrest Teller Window',
    text: 'A brass nameplate gleams along the mahogany counter. First Baycrest Bank offers a Civic Discovery Stipend to active community contributors.',
    choices: [
      {
        id: 'claim_grant',
        label: 'Apply for Civic Innovation Stipend (10+ Rep · +$85, +25 XP)',
        condition: { minReputation: 10, forbiddenFlags: ['claimed_civic_grant'] },
        effect: {
          moneyDelta: 85,
          reputationDelta: 3,
          xpDelta: 25,
          setFlags: { claimed_civic_grant: true },
          autosaveReason: 'Claimed Civic Stipend',
        },
        nextNodeId: 'obj_bank_grant_done',
      },
      {
        id: 'bank_audit_gig',
        label: 'Help sort archival ledgers (-20 Energy · +$50, +1 Intellect, +15 XP)',
        condition: { minEnergy: 20 },
        effect: {
          energyDelta: -20,
          moneyDelta: 50,
          intellectDelta: 1,
          xpDelta: 15,
          advanceTimeSteps: 1,
        },
        nextNodeId: null,
      },
      {
        id: 'bank_leave',
        label: 'Step back from the counter',
        nextNodeId: null,
      },
    ],
  },
  obj_bank_grant_done: {
    id: 'obj_bank_grant_done',
    speakerName: 'First Baycrest Teller Window',
    text: 'Your Baycrest community standing cleared instantly! The clerk hands over a crisp $85 civic stipend voucher.',
    choices: [{ id: 'grant_ok', label: 'Thank the teller', nextNodeId: null }],
  },

  obj_bank_plaque: {
    id: 'obj_bank_plaque',
    speakerName: 'Heritage Vault Plaque',
    text: 'Engraved brass reads: "Founded 1924. Built on Baycrest’s harbor trade—investing in artists, small shops, and self-made founders."',
    choices: [{ id: 'plaque_ok', label: 'Step back', nextNodeId: null }],
  },

  // GYM
  obj_gym_workout: {
    id: 'obj_gym_workout',
    speakerName: 'Ironworks Squat & Kettlebell Rig',
    text: 'Sunbeams warm the rubber floor. Heavy iron plates and kettlebells are racked and ready.',
    choices: [
      {
        id: 'gym_heavy_set',
        label: 'Full Strength Circuit (-25 Energy · +1 Fitness, +2 Rep, +15 XP)',
        condition: { minEnergy: 25 },
        effect: {
          energyDelta: -25,
          fitnessDelta: 1,
          reputationDelta: 2,
          xpDelta: 15,
          advanceTimeSteps: 1,
        },
        nextNodeId: null,
      },
      {
        id: 'gym_stretch',
        label: 'Mobility stretch & hydration (+10 Energy)',
        effect: { energyDelta: 10, advanceTimeSteps: 1 },
        nextNodeId: null,
      },
      {
        id: 'gym_exit',
        label: 'Leave the rack',
        nextNodeId: null,
      },
    ],
  },

  obj_gym_board: {
    id: 'obj_gym_board',
    speakerName: 'Ironworks Leaderboard',
    text: 'Coach Leo’s chalk notes list weekly sprint times and a reminder: "Reach Fitness 3 and check in with Leo for an endurance upgrade!"',
    choices: [{ id: 'gym_board_ok', label: 'Got it', nextNodeId: null }],
  },

  // RESTAURANT
  obj_restaurant_table: {
    id: 'obj_restaurant_table',
    speakerName: 'Bistro Sol Dining Table',
    text: 'Warm candlelight glints off the harbor water outside the arched windows.',
    choices: [
      {
        id: 'order_dinner',
        label: 'Order Chef’s Coastal Tasting ($22 · +50 Energy, +1 Charm)',
        condition: { minMoney: 22 },
        effect: {
          moneyDelta: -22,
          energyDelta: 50,
          charmDelta: 1,
          xpDelta: 10,
          advanceTimeSteps: 1,
          autosaveReason: 'Dined at Bistro Sol',
        },
        nextNodeId: null,
      },
      {
        id: 'bistro_host_shift',
        label: 'Help seat evening guests (-25 Energy · +$55, +2 Rep, +15 XP)',
        condition: { minEnergy: 25 },
        effect: {
          energyDelta: -25,
          moneyDelta: 55,
          reputationDelta: 2,
          charmDelta: 1,
          xpDelta: 15,
          advanceTimeSteps: 1,
        },
        nextNodeId: null,
      },
      {
        id: 'bistro_leave',
        label: 'Step away',
        nextNodeId: null,
      },
    ],
  },

  obj_restaurant_bar: {
    id: 'obj_restaurant_bar',
    speakerName: 'Harbor Bar Counter',
    text: 'Sparkling citrus mocktails and cellar bottles line the backlit mahogany bar.',
    choices: [
      {
        id: 'order_mocktail',
        label: 'Grab a Blood-Orange Tonic ($10 · +25 Energy)',
        condition: { minMoney: 10 },
        effect: { moneyDelta: -10, energyDelta: 25 },
        nextNodeId: null,
      },
      {
        id: 'bar_leave',
        label: 'Leave bar',
        nextNodeId: null,
      },
    ],
  },

  // OFFICE (UNLOCKABLE)
  obj_office_work: {
    id: 'obj_office_work',
    speakerName: 'Apex Editorial Workstation',
    text: 'Dual studio monitors frame the harbor skyline. Victoria’s creative brief queue is open.',
    choices: [
      {
        id: 'office_campaign',
        label: 'Lead a Baycrest Media Sprint (-30 Energy · +$90, +1 Intellect, +4 Rep, +25 XP)',
        condition: { minEnergy: 30 },
        effect: {
          energyDelta: -30,
          moneyDelta: 90,
          intellectDelta: 1,
          reputationDelta: 4,
          xpDelta: 25,
          advanceTimeSteps: 1,
        },
        nextNodeId: null,
      },
      {
        id: 'office_leave',
        label: 'Step away from desk',
        nextNodeId: null,
      },
    ],
  },

  obj_office_board: {
    id: 'obj_office_board',
    speakerName: 'Strategy Whiteboard',
    text: 'Sketches map Baycrest’s Summer Coastal Showcase—linking Harbor Roast, Boardwalk Records, and the Skyline Rooftop Mixer.',
    choices: [{ id: 'office_board_ok', label: 'Step back', nextNodeId: null }],
  },

  // BUSINESS SHOP (UNLOCKABLE)
  obj_shop_counter: {
    id: 'obj_shop_counter',
    speakerName: 'Boardwalk Records Counter',
    text: 'Vintage turntables hum softly while ocean sunlight sparkles across the pier planks.',
    choices: [
      {
        id: 'shop_shift',
        label: 'Run the pier shop register (-25 Energy · +$75, +1 Charm, +3 Rep, +20 XP)',
        condition: { minEnergy: 25 },
        effect: {
          energyDelta: -25,
          moneyDelta: 75,
          charmDelta: 1,
          reputationDelta: 3,
          xpDelta: 20,
          advanceTimeSteps: 1,
        },
        nextNodeId: null,
      },
      {
        id: 'shop_leave',
        label: 'Keep browsing',
        nextNodeId: null,
      },
    ],
  },

  obj_shop_surfboard: {
    id: 'obj_shop_surfboard',
    speakerName: 'Pier Surfboard Rack',
    text: 'Salt air and warm cedar planks make the South Pier feel timeless.',
    choices: [
      {
        id: 'pier_breathe',
        label: 'Take in the ocean breeze (+15 Energy)',
        effect: { energyDelta: 15, advanceTimeSteps: 1 },
        nextNodeId: null,
      },
      {
        id: 'pier_back',
        label: 'Step back',
        nextNodeId: null,
      },
    ],
  },

  // ROOFTOP (UNLOCKABLE)
  obj_rooftop_telescope: {
    id: 'obj_rooftop_telescope',
    speakerName: 'Brass Bay Telescope',
    text: 'Through the brass lens, every district of Baycrest—from your tiny Westside studio to the South Pier—glows beneath the skyline.',
    choices: [
      {
        id: 'admire_view',
        label: 'Survey your future empire (+2 Reputation, +1 Intellect, +15 XP)',
        effect: { reputationDelta: 2, intellectDelta: 1, xpDelta: 15 },
        nextNodeId: null,
      },
      {
        id: 'tel_leave',
        label: 'Step back',
        nextNodeId: null,
      },
    ],
  },

  obj_rooftop_mixer: {
    id: 'obj_rooftop_mixer',
    speakerName: 'Skyline VIP Terrace',
    text: 'Founders, artists, and city leaders gather around the lantern-lit teak sofas.',
    choices: [
      {
        id: 'host_mixer',
        label: 'Network at the VIP Mixer (-20 Energy · +5 Rep, +2 Charm, +$55, +30 XP)',
        condition: { minEnergy: 20 },
        effect: {
          energyDelta: -20,
          reputationDelta: 5,
          charmDelta: 2,
          moneyDelta: 55,
          xpDelta: 30,
          advanceTimeSteps: 1,
        },
        nextNodeId: null,
      },
      {
        id: 'mixer_leave',
        label: 'Step away',
        nextNodeId: null,
      },
    ],
  },

  // ========================
  // NPC CONVERSATIONS
  // ========================

  // MAYA
  npc_maya_start: {
    id: 'npc_maya_start',
    speakerName: 'Maya Lin',
    speakerNpcId: 'maya',
    moodLabel: 'Warm & Enthusiastic',
    expression: 'warm',
    gestureLabel: 'Waves warmly with her notebook',
    text: 'Hey! Always good seeing you around town. Between shifts and shooting street portraits around Baycrest, I’m keeping an eye out for great stories.',
    effectOnEnter: {
      npcDelta: { npcId: 'maya', markTalked: true },
    },
    choices: [
      {
        id: 'maya_quest_help',
        label: 'Ask about her Apex Media photo pitch',
        condition: { forbiddenFlags: ['maya_pitch_helped'] },
        nextNodeId: 'npc_maya_pitch',
      },
      {
        id: 'maya_compliment',
        label: 'Compliment her harbor photo composition (+Affection, +Trust, +10 XP)',
        effect: {
          npcDelta: {
            npcId: 'maya',
            affection: 8,
            trust: 6,
            addMemory: 'Appreciated her coastal photography eye.',
          },
          charmDelta: 1,
          xpDelta: 10,
        },
        nextNodeId: 'npc_maya_flattered',
      },
      {
        id: 'maya_espresso_chat',
        label: 'Swap neighborhood tips over coffee (+Trust, +Reputation, +10 XP)',
        effect: {
          npcDelta: {
            npcId: 'maya',
            affection: 4,
            trust: 7,
            addMemory: 'Swapped insider Baycrest tips together.',
          },
          reputationDelta: 2,
          xpDelta: 10,
        },
        nextNodeId: 'npc_maya_tips',
      },
      {
        id: 'maya_bye',
        label: 'Catch you later, Maya',
        nextNodeId: null,
      },
    ],
  },
  npc_maya_pitch: {
    id: 'npc_maya_pitch',
    speakerName: 'Maya Lin',
    speakerNpcId: 'maya',
    moodLabel: 'Excited',
    expression: 'excited',
    gestureLabel: 'Spreads contact sheets across the table',
    text: 'I’ve been building a photo essay of Baycrest’s waterfront, and Victoria Sterling from Apex Media wants a layout partner! If you help me organize the contact sheet, I can put your name on the guest list for Apex Media Offices.',
    effectOnEnter: {
      questUpdates: { quest_press_pass: 'active' },
    },
    choices: [
      {
        id: 'maya_sort_photos',
        label: 'Help sort the contact sheet (-15 Energy · Unlocks Apex Media Offices!)',
        condition: { minEnergy: 15 },
        effect: {
          energyDelta: -15,
          moneyDelta: 60,
          reputationDelta: 6,
          intellectDelta: 1,
          xpDelta: 45,
          npcDelta: {
            npcId: 'maya',
            affection: 12,
            trust: 15,
            addMemory: 'Helped Maya assemble the Harbor Pitch contact sheet.',
          },
          setFlags: { maya_pitch_helped: true },
          unlockLocations: ['office'],
          questUpdates: { quest_press_pass: 'completed' },
          addItems: ['Apex Press Pass'],
          autosaveReason: 'Completed The Harbor Pitch',
        },
        nextNodeId: 'npc_maya_unlocked_office',
      },
      {
        id: 'maya_later',
        label: 'I’ll come back once I have a bit more energy',
        nextNodeId: null,
      },
    ],
  },
  npc_maya_unlocked_office: {
    id: 'npc_maya_unlocked_office',
    speakerName: 'Maya Lin',
    speakerNpcId: 'maya',
    moodLabel: 'Grateful',
    expression: 'happy',
    gestureLabel: 'Hands over a laminated Apex Press Pass',
    text: 'You have a sharp eye for pacing! Here—Victoria cleared an Apex Press Pass for you. Apex Media Offices in Skyline Tower is officially open on your city map!',
    choices: [{ id: 'maya_yay', label: 'Can’t wait to check out Apex Offices!', nextNodeId: null }],
  },
  npc_maya_flattered: {
    id: 'npc_maya_flattered',
    speakerName: 'Maya Lin',
    speakerNpcId: 'maya',
    moodLabel: 'Smiling',
    expression: 'happy',
    gestureLabel: 'Tucks a loose strand behind her ear',
    text: 'Really? Thank you! Most people rush right past the pier boats without noticing the reflections. It means a lot coming from you.',
    choices: [{ id: 'maya_end_1', label: 'Anytime, Maya', nextNodeId: null }],
  },
  npc_maya_tips: {
    id: 'npc_maya_tips',
    speakerName: 'Maya Lin',
    speakerNpcId: 'maya',
    moodLabel: 'Friendly',
    expression: 'warm',
    gestureLabel: 'Leans in with a conspiratorial smile',
    text: 'Pay attention to the weather and day of the week—locals switch up their hangouts when rain rolls in or weekends hit. Check your Smartphone Contacts app anytime to track routines!',
    choices: [{ id: 'maya_end_2', label: 'Thanks for the insider tip!', nextNodeId: null }],
  },

  // COACH LEO
  npc_leo_start: {
    id: 'npc_leo_start',
    speakerName: 'Coach Leo Vance',
    speakerNpcId: 'leo',
    moodLabel: 'Energetic',
    expression: 'excited',
    gestureLabel: 'Adjusts his training watch',
    text: 'Looking sharp! Consistency beats intensity every single day in Baycrest. How’s your conditioning coming along?',
    effectOnEnter: {
      npcDelta: { npcId: 'leo', markTalked: true },
    },
    choices: [
      {
        id: 'leo_quest_check',
        label: 'Check in on the Morning Stride challenge (Fitness 3+)',
        condition: { minFitness: 3, forbiddenFlags: ['leo_challenge_done'] },
        effect: {
          setFlags: { leo_challenge_done: true },
          reputationDelta: 5,
          energyDelta: 20,
          xpDelta: 40,
          npcDelta: {
            npcId: 'leo',
            affection: 10,
            trust: 15,
            addMemory: 'Completed Coach Leo’s Fitness 3 endurance standard.',
          },
          questUpdates: { quest_iron_discipline: 'completed' },
          autosaveReason: 'Completed Morning Stride',
        },
        nextNodeId: 'npc_leo_proud',
      },
      {
        id: 'leo_quest_start',
        label: 'Ask about his training challenge',
        condition: { forbiddenFlags: ['leo_challenge_done'] },
        effect: {
          questUpdates: { quest_iron_discipline: 'active' },
        },
        nextNodeId: 'npc_leo_explain',
      },
      {
        id: 'leo_sparring',
        label: 'Ask for quick posture & breathwork tips (-15 Energy · +1 Fitness, +Trust)',
        condition: { minEnergy: 15 },
        effect: {
          energyDelta: -15,
          fitnessDelta: 1,
          xpDelta: 12,
          npcDelta: {
            npcId: 'leo',
            affection: 6,
            trust: 8,
            addMemory: 'Practiced breathwork and posture drills together.',
          },
        },
        nextNodeId: 'npc_leo_tips',
      },
      {
        id: 'leo_bye',
        label: 'See you around, Coach',
        nextNodeId: null,
      },
    ],
  },
  npc_leo_explain: {
    id: 'npc_leo_explain',
    speakerName: 'Coach Leo Vance',
    speakerNpcId: 'leo',
    expression: 'focused',
    gestureLabel: 'Points toward the lakeside track',
    text: 'Hit the trail in Central Park or train at Ironworks Gym until your Fitness reaches 3. Once you hit that mark, come talk to me for a permanent +20 Max Energy upgrade!',
    choices: [{ id: 'leo_ok_ex', label: 'Challenge accepted', nextNodeId: null }],
  },
  npc_leo_proud: {
    id: 'npc_leo_proud',
    speakerName: 'Coach Leo Vance',
    speakerNpcId: 'leo',
    moodLabel: 'Impressed',
    expression: 'impressed',
    gestureLabel: 'Offers a firm congratulatory fist bump',
    text: 'Look at that stamina—Fitness 3 achieved! Here’s my recovery protocol. Your Max Energy just jumped by +20 so you can outwork every room in Baycrest.',
    choices: [{ id: 'leo_ok_pr', label: 'Thanks, Coach Leo!', nextNodeId: null }],
  },
  npc_leo_tips: {
    id: 'npc_leo_tips',
    speakerName: 'Coach Leo Vance',
    speakerNpcId: 'leo',
    expression: 'happy',
    gestureLabel: 'Demonstrates upright shoulder alignment',
    text: 'Keep your shoulders relaxed and breathe into your ribs. Strong posture changes how people read you when you’re pitching deals.',
    choices: [{ id: 'leo_ok_tp', label: 'Appreciate the tip', nextNodeId: null }],
  },

  // CHLOE
  npc_chloe_start: {
    id: 'npc_chloe_start',
    speakerName: 'Chloe Mercer',
    speakerNpcId: 'chloe',
    moodLabel: 'Upbeat',
    expression: 'happy',
    gestureLabel: 'Adjusts the vintage headphones around her neck',
    text: 'Hey hey! Have you heard the acoustics by the South Pier lately? I’m SO close to reopening Boardwalk Records & Curios!',
    effectOnEnter: {
      npcDelta: { npcId: 'chloe', markTalked: true },
    },
    choices: [
      {
        id: 'chloe_deliver_vinyl',
        label: 'Hand Chloe the Vintage Vinyl Crate! (Unlocks Boardwalk Shop)',
        condition: {
          requiredFlags: ['bought_vintage_vinyl'],
          forbiddenFlags: ['boardwalk_unlocked'],
        },
        effect: {
          setFlags: { boardwalk_unlocked: true },
          removeItems: ['Vintage Vinyl Crate'],
          unlockLocations: ['business_shop'],
          reputationDelta: 7,
          charmDelta: 2,
          xpDelta: 50,
          npcDelta: {
            npcId: 'chloe',
            affection: 15,
            trust: 14,
            addMemory: 'Helped Chloe reopen Boardwalk Records & Curios.',
          },
          questUpdates: { quest_boardwalk_vinyl: 'completed' },
          autosaveReason: 'Completed Boardwalk Revival',
        },
        nextNodeId: 'npc_chloe_unlocked',
      },
      {
        id: 'chloe_ask_quest',
        label: 'Ask what she needs to open Boardwalk Records',
        condition: { forbiddenFlags: ['boardwalk_unlocked'] },
        effect: {
          questUpdates: { quest_boardwalk_vinyl: 'active' },
        },
        nextNodeId: 'npc_chloe_quest_info',
      },
      {
        id: 'chloe_music_chat',
        label: 'Talk coastal indie music & vintage pressings (+Affection, +1 Charm, +10 XP)',
        effect: {
          charmDelta: 1,
          xpDelta: 10,
          npcDelta: {
            npcId: 'chloe',
            affection: 8,
            trust: 5,
            addMemory: 'Bonded over rare 70s surf-soul pressings.',
          },
        },
        nextNodeId: 'npc_chloe_vibe',
      },
      {
        id: 'chloe_bye',
        label: 'Catch you later, Chloe',
        nextNodeId: null,
      },
    ],
  },
  npc_chloe_quest_info: {
    id: 'npc_chloe_quest_info',
    speakerName: 'Chloe Mercer',
    speakerNpcId: 'chloe',
    expression: 'excited',
    gestureLabel: 'Points enthusiastically toward the Mall Boutique',
    text: 'The Gift & Vinyl Boutique in Crestview Mall has a mint 1970s Surf-Soul crate for $35. Grab that crate for me and we can open Boardwalk Records & Curios on the pier!',
    choices: [{ id: 'chloe_q_ok', label: 'I’ll check the Mall Boutique', nextNodeId: null }],
  },
  npc_chloe_unlocked: {
    id: 'npc_chloe_unlocked',
    speakerName: 'Chloe Mercer',
    speakerNpcId: 'chloe',
    moodLabel: 'Thrilled',
    expression: 'excited',
    gestureLabel: 'Hugs the record crate in delight',
    text: 'NO WAY, you actually found the Surf-Soul pressing! Boardwalk Records & Curios is officially open on your city map—and you can even invest in our label via your Smartphone Ventures app!',
    choices: [{ id: 'chloe_un_ok', label: 'See you on the pier!', nextNodeId: null }],
  },
  npc_chloe_vibe: {
    id: 'npc_chloe_vibe',
    speakerName: 'Chloe Mercer',
    speakerNpcId: 'chloe',
    expression: 'warm',
    gestureLabel: 'Taps out a rhythm on her wrist',
    text: 'Yes! Warm analog basslines + ocean breeze is an undefeated combo. You’ve got genuinely great taste.',
    choices: [{ id: 'chloe_v_ok', label: 'Always down to swap playlists', nextNodeId: null }],
  },

  // ARTHUR
  npc_arthur_start: {
    id: 'npc_arthur_start',
    speakerName: 'Arthur Pendelton',
    speakerNpcId: 'arthur',
    moodLabel: 'Composed',
    expression: 'thoughtful',
    gestureLabel: 'Adjusts his spectacles thoughtfully',
    text: 'Good to see you. Baycrest rewards founders who build real trust before chasing headlines. What brings you by today?',
    effectOnEnter: {
      npcDelta: { npcId: 'arthur', markTalked: true },
    },
    choices: [
      {
        id: 'arthur_rooftop_check',
        label: 'Inquire about the Skyline Rooftop Lounge (20+ Reputation)',
        condition: { minReputation: 20, forbiddenFlags: ['rooftop_unlocked'] },
        effect: {
          setFlags: { rooftop_unlocked: true },
          unlockLocations: ['rooftop'],
          addItems: ['Skyline Lounge Key'],
          xpDelta: 60,
          npcDelta: {
            npcId: 'arthur',
            affection: 8,
            trust: 15,
            addMemory: 'Earned Arthur’s endorsement for the Skyline Penthouse.',
          },
          questUpdates: { quest_rooftop_gala: 'completed' },
          autosaveReason: 'Unlocked Skyline Rooftop Lounge',
        },
        nextNodeId: 'npc_arthur_rooftop',
      },
      {
        id: 'arthur_advice',
        label: 'Ask for financial & venture strategy (+1 Intellect, +Trust, +10 XP)',
        effect: {
          intellectDelta: 1,
          xpDelta: 10,
          npcDelta: {
            npcId: 'arthur',
            affection: 4,
            trust: 8,
            addMemory: 'Discussed capital compounding and local stakes.',
          },
        },
        nextNodeId: 'npc_arthur_wisdom',
      },
      {
        id: 'arthur_bye',
        label: 'Have a pleasant day, Arthur',
        nextNodeId: null,
      },
    ],
  },
  npc_arthur_rooftop: {
    id: 'npc_arthur_rooftop',
    speakerName: 'Arthur Pendelton',
    speakerNpcId: 'arthur',
    moodLabel: 'Pleased',
    expression: 'impressed',
    gestureLabel: 'Slides an engraved brass keycard across',
    text: 'Your reputation across Baycrest speaks for itself. Please accept this Skyline Lounge Key—the rooftop terrace above Skyline Tower is now open to you.',
    choices: [{ id: 'arthur_r_ok', label: 'Thank you kindly, Arthur', nextNodeId: null }],
  },
  npc_arthur_wisdom: {
    id: 'npc_arthur_wisdom',
    speakerName: 'Arthur Pendelton',
    speakerNpcId: 'arthur',
    expression: 'focused',
    gestureLabel: 'Folds his hands attentively',
    text: 'Wealth compounds when you shift from trading hours to owning equity. Open the Ventures app on your Smartphone to buy stakes in Baycrest shops—they’ll pay you every morning.',
    choices: [{ id: 'arthur_w_ok', label: 'Sound counsel', nextNodeId: null }],
  },

  // CHEF MARCO
  npc_marco_start: {
    id: 'npc_marco_start',
    speakerName: 'Chef Marco Bellini',
    speakerNpcId: 'marco',
    moodLabel: 'Passionate',
    expression: 'warm',
    gestureLabel: 'Gestures expressively with both hands',
    text: 'Benvenuto! Every day in the harbor kitchen is a new symphony—deliveries at dawn, park herbs before lunch, and a full dining room by sunset.',
    effectOnEnter: {
      npcDelta: { npcId: 'marco', markTalked: true },
    },
    choices: [
      {
        id: 'marco_give_herbs',
        label: 'Deliver Fresh Coastal Herbs from Central Park (+$55, +Trust, +Rep, +40 XP)',
        condition: {
          requiredFlags: ['collected_park_herbs'],
          forbiddenFlags: ['marco_herbs_delivered'],
        },
        effect: {
          setFlags: { marco_herbs_delivered: true },
          removeItems: ['Fresh Coastal Herbs'],
          moneyDelta: 55,
          reputationDelta: 6,
          xpDelta: 40,
          npcDelta: {
            npcId: 'marco',
            affection: 12,
            trust: 14,
            addMemory: 'Supplied fresh Central Park herbs for Bistro Sol’s signature dish.',
          },
          questUpdates: { quest_bistro_tasting: 'completed' },
          autosaveReason: 'Completed Garden to Harbor',
        },
        nextNodeId: 'npc_marco_herbs_thanks',
      },
      {
        id: 'marco_ask_herbs',
        label: 'Ask if the kitchen needs any fresh ingredients',
        condition: { forbiddenFlags: ['marco_herbs_delivered'] },
        effect: {
          questUpdates: { quest_bistro_tasting: 'active' },
        },
        nextNodeId: 'npc_marco_need_herbs',
      },
      {
        id: 'marco_taste',
        label: 'Discuss coastal cooking & wine pairings (+Affection, +1 Charm, +10 XP)',
        effect: {
          charmDelta: 1,
          xpDelta: 10,
          npcDelta: {
            npcId: 'marco',
            affection: 8,
            trust: 6,
            addMemory: 'Talked Mediterranean flavor pairings with Marco.',
          },
        },
        nextNodeId: 'npc_marco_chat',
      },
      {
        id: 'marco_bye',
        label: 'Keep up the great service, Chef',
        nextNodeId: null,
      },
    ],
  },
  npc_marco_need_herbs: {
    id: 'npc_marco_need_herbs',
    speakerName: 'Chef Marco Bellini',
    speakerNpcId: 'marco',
    expression: 'excited',
    gestureLabel: 'Counts off herbs on his fingers',
    text: 'Ah, yes! The botanical flowerbed beside the stone fountain in Baycrest Central Park grows wild sea-fennel and rosemary. Bring me a bundle and I’ll pay you handsomely!',
    choices: [{ id: 'marco_nh_ok', label: 'I’ll check Central Park', nextNodeId: null }],
  },
  npc_marco_herbs_thanks: {
    id: 'npc_marco_herbs_thanks',
    speakerName: 'Chef Marco Bellini',
    speakerNpcId: 'marco',
    moodLabel: 'Delighted',
    expression: 'happy',
    gestureLabel: 'Inhales the fresh rosemary aroma with a grin',
    text: 'Magnifico! Smell that fresh rosemary and sea-fennel—tonight’s seabass special is saved! Here is $55 for your trouble, my friend.',
    choices: [{ id: 'marco_ht_ok', label: 'Glad to help, Chef', nextNodeId: null }],
  },
  npc_marco_chat: {
    id: 'npc_marco_chat',
    speakerName: 'Chef Marco Bellini',
    speakerNpcId: 'marco',
    expression: 'warm',
    gestureLabel: 'Pats his chef coat proudly',
    text: 'Cooking is storytelling with salt and heat. Remember—Bistro Sol opens full dining from Afternoon through Night, while mornings are for prep and park foraging.',
    choices: [{ id: 'marco_c_ok', label: 'Count on it', nextNodeId: null }],
  },

  // VICTORIA
  npc_victoria_start: {
    id: 'npc_victoria_start',
    speakerName: 'Victoria Sterling',
    speakerNpcId: 'victoria',
    moodLabel: 'Poised',
    expression: 'focused',
    gestureLabel: 'Glances up smoothly from her tablet',
    text: 'I’ve been hearing your name around Baycrest. Good work travels fast in a coastal city—especially when you know how to show up.',
    effectOnEnter: {
      npcDelta: { npcId: 'victoria', markTalked: true },
    },
    choices: [
      {
        id: 'vic_rooftop_invite',
        label: 'Ask about the Skyline Rooftop Lounge (20+ Reputation)',
        condition: { minReputation: 20, forbiddenFlags: ['rooftop_unlocked'] },
        effect: {
          setFlags: { rooftop_unlocked: true },
          unlockLocations: ['rooftop'],
          addItems: ['Skyline Lounge Key'],
          xpDelta: 60,
          npcDelta: {
            npcId: 'victoria',
            affection: 12,
            trust: 14,
            addMemory: 'Invited you into Baycrest’s Skyline Rooftop circle.',
          },
          questUpdates: { quest_rooftop_gala: 'completed' },
          autosaveReason: 'Unlocked Skyline Rooftop Lounge',
        },
        nextNodeId: 'npc_victoria_rooftop_yes',
      },
      {
        id: 'vic_rooftop_hint',
        label: 'Ask how to earn an invitation to Skyline Rooftop',
        condition: { forbiddenFlags: ['rooftop_unlocked'] },
        effect: {
          questUpdates: { quest_rooftop_gala: 'active' },
        },
        nextNodeId: 'npc_victoria_rooftop_not_yet',
      },
      {
        id: 'vic_pitch',
        label: 'Share creative ideas for Baycrest’s summer showcase (+Trust, +1 Intellect, +12 XP)',
        effect: {
          intellectDelta: 1,
          reputationDelta: 3,
          xpDelta: 12,
          npcDelta: {
            npcId: 'victoria',
            affection: 6,
            trust: 9,
            addMemory: 'Pitched standout ideas for Baycrest’s summer campaign.',
          },
        },
        nextNodeId: 'npc_victoria_impressed',
      },
      {
        id: 'vic_bye',
        label: 'Until next time, Victoria',
        nextNodeId: null,
      },
    ],
  },
  npc_victoria_rooftop_yes: {
    id: 'npc_victoria_rooftop_yes',
    speakerName: 'Victoria Sterling',
    speakerNpcId: 'victoria',
    moodLabel: 'Approving',
    expression: 'impressed',
    gestureLabel: 'Presents a matte-black Skyline Keycard',
    text: '20 Reputation earned—and well deserved. Here is your Skyline Lounge Key. Meet me at the Rooftop Lounge in the evening or night overlooking the harbor.',
    choices: [{ id: 'vic_ry_ok', label: 'See you at the Skyline Rooftop', nextNodeId: null }],
  },
  npc_victoria_rooftop_not_yet: {
    id: 'npc_victoria_rooftop_not_yet',
    speakerName: 'Victoria Sterling',
    speakerNpcId: 'victoria',
    expression: 'thoughtful',
    gestureLabel: 'Traces the skyline view thoughtfully',
    text: 'Build your Reputation to 20 by helping locals, taking shifts, or acquiring business stakes—then speak with Arthur or me for your Skyline Rooftop pass.',
    choices: [{ id: 'vic_rny_ok', label: 'I’ll build up my standing', nextNodeId: null }],
  },
  npc_victoria_impressed: {
    id: 'npc_victoria_impressed',
    speakerName: 'Victoria Sterling',
    speakerNpcId: 'victoria',
    expression: 'warm',
    gestureLabel: 'Nods slowly with genuine interest',
    text: 'Concise, grounded, and visually memorable. Keep bringing that discipline to Baycrest and you won’t stay a newcomer for long.',
    choices: [{ id: 'vic_imp_ok', label: 'Appreciate the feedback', nextNodeId: null }],
  },
};
