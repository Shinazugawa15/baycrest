# Baycrest Chronicles — Game Design Document

**Version:** 0.1 · **Updated:** 2026-12-04 · [Features](#feature-index) · [Decisions](#decisions) · [Change log](#change-log)

## Summary

Baycrest Chronicles is a story-driven visual novel and city-life simulation about a self-made newcomer trying to shape a coastal city. The player meets local characters, builds trust through branching conversations, takes on community quests, and invests in neighborhood businesses. The current game is open-ended: its progress score rewards unlocking districts, finishing quests, and growing ventures; a final story ending is not defined in the current code.

| | |
|---|---|
| Genre and camera | 2D point-and-click city exploration with visual novel dialogue scenes |
| Audience | [ASSUMPTION] Players who enjoy character-led stories and relaxed life/economy sims; exact age rating is undecided. |
| Platforms and input | Mobile-targeted Android in landscape; PC is the main development and test environment; Windows desktop via Electron; web development build via Vite. Touch or mouse selects map locations, characters, and scene objects. Enter begins from the title screen. |
| Session | [ASSUMPTION] Short visits can cover a few interactions; longer play spans multiple in-game days. There is no session timer. |
| Engine | React + TypeScript + Vite; Capacitor Android wrapper; Electron desktop wrapper. |
| Scope | Existing playable prototype/MVP foundation. Release scope and deadline are undecided. |
| References | Visual novel dialogue presentation and story-driven RPG city exploration are the style targets; no specific reference game has been selected. |

## Pillars

1. **A neighborhood that lives on its own clock.** Characters move through schedules, weather, and local events, so exploration is about choosing where and when to go.
2. **Relationships open doors.** Conversations and actions change affection, trust, memories, stats, and access to later opportunities.
3. **Build from a small start.** Spend limited money and energy on work, community goals, and ventures that can generate future income.
4. **Story characters belong in the scene.** Show transparent character sprites directly over location art, without portrait cards, frames, or image backdrops.

## Core loop

```text
Choose a district or scene hotspot → meet a character / do an activity → choose dialogue or spend resources
→ gain stats, trust, items, money, or quest progress → unlock locations and ventures → rest into a new day
```

- **Seconds:** Tap/click a location, NPC, or hotspot; read a compact dialogue scene; choose an available response or close the interaction.
- **Minutes:** Balance time and energy across daily activities, advance quests, improve relationships, and unlock the three gated locations.
- **Session and between sessions:** Sleep advances the day, restores energy, resets daily talk flags, rolls weather and a world event, and pays passive business income. Autosave and three manual slots let the player resume later.
- **Progress target:** The current completion score weights unlocked locations at 30%, completed quests at 40%, and owned business levels at 30%. It is a progress target, not a narrative ending.

## Story and setting

The player grew up near Baycrest's shipping harbor, worked night shifts, and arrives in the city with a small studio lease, an old laptop, and $45. A prologue introduces the goal of building a place in the city and asks the player to choose a starting motivation: creative media, hospitality/community, or venture building. The choice grants a small stat/resource boost and gives one local a personal memory of the introduction.

Baycrest is a coastal city of local cafes, parks, retail, finance, fitness, hospitality, media, and waterfront nightlife. Its story tension is between outside development and locally rooted businesses. The player's route is to earn credibility, connect neighborhood operators, and grow from newcomer toward a self-made city builder.

### Character roster

| Character | Role | Personality / story function |
|---|---|---|
| Maya Lin | Harbor Roast head barista and photographer | Warm, observant creative; introduces the local media/community opportunity. |
| Coach Leo Vance | Ironworks Gym founder | Disciplined mentor; ties training and energy growth to persistence. |
| Victoria Sterling | Apex Media creative director | Strategic industry gatekeeper; represents access to the city's media network. |
| Chloe Mercer | Indie curator and vinyl shop owner | Playful music obsessive; leads the Boardwalk Records revival. |
| Arthur Pendelton | First Baycrest Bank branch manager | Measured civic mentor; connects trust and reputation to local grants. |
| Chef Marco Bellini | Bistro Sol chef-owner | Passionate hospitality operator; connects local sourcing and community ties. |

## Screens and flow

`Title → Prologue/origin choice → City map ↔ Location scene ↔ Dialogue / activity → City map → Sleep/new day`

- **Title:** Continue, start a new story, load a save, open the guide, or view credits.
- **Prologue:** Short story beats establish the protagonist and origin choice.
- **City map:** Select unlocked districts, inspect the day/time/weather HUD, and open phone/menu systems.
- **Location scene:** Scene background, live NPC sprites, and clickable objects/activities; dialogue interface overlays the scene.
- **Phone and guide:** Access save, quest, player, relationship, and guide information.

## Direction and player experience

- **Visuals:** Illustrated coastal locations with scene-integrated transparent PNG character sprites. Scale sprites to the landscape scene and keep them visually above the location background. Do not add portrait cards, frames, borders, or generated backdrops around character art.
- **Dialogue UI:** Keep the conversation and choices compact and readable. The desired presentation has no internal scrolling in character conversations; fit the panel to the available landscape viewport. The prologue currently has separate overflow behavior, so confirm whether the same no-scroll rule applies to it.
- **Mobile layout:** Android is locked to landscape. The game still needs to fit small, medium, and large phones and different landscape aspect ratios without clipping sprites, text, or choices.
- **Audio and atmosphere:** Sunny, cloudy, and rainy conditions change scene mood; ambient audio and tap feedback support the scene and interface.
- **Accessibility:** [ASSUMPTION] Maintain readable contrast and touch-sized controls; no formal accessibility or localization target has been set yet.

## Feature index

| Feature | Status | Scope | Summary | Docs |
|---|---|---|---|---|
| City exploration and day cycle | implemented | MVP | Visit ten locations, meet NPCs on schedules, and progress through four daily periods and changing weather. | [design](features/city-exploration/design.md) |
| Dialogue and relationships | implemented | MVP | Branching choices react to stats, flags, inventory, and trust; conversations record relationship changes and memories. | [design](features/dialogue-relationships/design.md) |
| Venture progression | implemented | MVP | Complete five local quests, grow player stats, unlock districts, and acquire or upgrade five businesses. | [design](features/venture-progression/design.md) |
| Visual novel presentation | implemented | MVP | Render character-only transparent sprites over scenes and place the dialogue interface above them. | — |
| Save/load and return flow | implemented | MVP | Keep autosave and three manual save slots; let players continue, load, and return to title. | — |
| Mobile and desktop packaging | implemented | MVP | Develop/test on PC; package Android landscape builds and Windows desktop builds. | — |

## Milestones

1. **M1 — Playable city loop (current codebase):** Start the story, choose an origin, explore locations, talk and perform activities, advance a day, save/load, and build ventures. Complete when a new player can play that loop on PC and an Android landscape build without a blocker.
2. **M2 — Content and device pass:** Expand/finish story content and validate the responsive dialogue/sprite presentation across representative Android sizes and aspect ratios. [ASSUMPTION] Final content scope is still open.

## Decisions

| ID | Date | Decision | Alternatives considered | Why | Affects |
|---|---|---|---|---|---|
| D-001 | 2026-12-04 | Character art is displayed as transparent scene sprites without portrait containers. | Portrait cards, framed portraits, scene-only sprites. | User requirement: characters should feel integrated with the location instead of presented as profile UI. | [Visual novel presentation](#direction-and-player-experience) |
| D-002 | 2026-12-04 | Android gameplay is landscape-oriented. | Adaptive portrait/landscape orientation. | User requirement: the game should stay landscape on phones. | Mobile and desktop packaging |
| D-003 | 2026-12-04 | Character dialogue should fit the viewport without internal scrolling. | Scrollable dialogue panel. | User requirement: conversations should be visible without scrolling. | Dialogue and relationships |
| D-004 | 2026-12-04 | Keep PC development/testing and Android output in the same project. | Android-only workflow. | User requirement: test on PC before exporting the Android APK. | Mobile and desktop packaging |

## Open questions

- **Assumptions to confirm:** Intended age rating/audience, average play session, release scope, and whether the no-scroll dialogue rule also applies to prologue story cards.
- **Risks:** Character/text fit across phone aspect ratios has not been exhaustively proven. Confirm the target device matrix and test before calling the mobile presentation complete.
- **Story:** Decide whether the open-ended progress score is the intended long-term goal or whether the game should have a final chapter/ending.

## Change log

**0.1 (2026-12-04):** First GDD draft compiled from the current game code and product requirements.
