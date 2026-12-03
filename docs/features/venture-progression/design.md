# Venture progression

**Status:** implemented · **Updated:** 2026-12-04 · [GDD](../../GDD.md)

The player turns local relationships and activities into reputation, skills, quest rewards, and business ownership. Ventures cost cash and reputation but produce passive income after sleeping; quests and district unlocks provide non-economic goals. This serves the build-from-a-small-start pillar.

## Rules

1. Activities and dialogue effects can spend or grant money, energy, reputation, Charm, Fitness, Intellect, and XP.
2. XP determines player level/title. New-game level is 1; higher levels are reached at the thresholds below.
3. Five quests connect character stories to locations, stats, inventory, and unlocks. Completing a quest can grant cash, stats, XP, trust, or access.
4. Five businesses can be acquired and upgraded up to tier 3. Each purchase requires an unlocked location, the listed reputation minimum, and enough cash.
5. Purchase price is `base cost + current tier × upgrade step`. Each owned tier pays its base daily income when the player sleeps.
6. Completion percentage weights unlocked locations at 30%, completed quests at 40%, and owned business tiers at 30%.

## Numbers

| Level | XP threshold | Title |
|---:|---:|---|
| 1 | 0 | Determined Newcomer |
| 2 | 60 | Rising Freelancer |
| 3 | 150 | Neighborhood Partner |
| 4 | 280 | Coastal Venture Owner |
| 5 | 460 | Baycrest Magnate |
| 6 | 700 | Self-Made Billionaire |

| Venture | Base cost | Upgrade step | Daily income per tier | Reputation required |
|---|---:|---:|---:|---:|
| Harbor Roast Roastery Stake | $120 | $140 | $45 | 8 |
| Boardwalk Vinyl & Merch Co. | $220 | $200 | $85 | 14 |
| Apex Media Creative Desk | $340 | $280 | $140 | 18 |
| Bistro Sol Waterfront Expansion | $520 | $400 | $220 | 24 |
| Skyline Penthouse Holdings | $900 | $650 | $420 | 30 |

## Quest set

| Quest | Character | Main goal |
|---|---|---|
| The Harbor Pitch | Maya | Organize Maya's photo essay and earn access to Apex Media Offices. |
| Boardwalk Revival | Chloe | Find a rare record crate and reopen Boardwalk Records & Curios. |
| Above the Bay | Victoria | Reach 20 Reputation and earn a Skyline Rooftop Lounge pass. |
| Garden to Harbor | Marco | Gather Central Park herbs for Bistro Sol. |
| Morning Stride | Leo | Reach 3 Fitness through jogging or gym training. |

## Edge cases

- Purchases fail without enough cash, required reputation, unlocked location, or remaining upgrade tiers.
- A completed quest cannot be completed again through an effect that attempts to replace its status.
- Daily business income is paid at sleep; it does not tick in real time.

## History

- 2026-12-04: Documented progression and economy values from `src/game/worldData.ts` and `src/game/engine.ts`.
