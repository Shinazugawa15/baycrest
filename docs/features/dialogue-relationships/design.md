# Dialogue and relationships

**Status:** implemented · **Updated:** 2026-12-04 · [GDD](../../GDD.md)

Conversations let the player decide how to approach Baycrest's locals. Choices can require money, energy, reputation, personal stats, flags, items, or a trust threshold, then change resources, relationships, memories, quest state, time, or location access. This serves the relationships-open-doors pillar.

## Rules

1. A conversation presents one speaker, dialogue text, and available choices. A choice may continue to another dialogue node or end the interaction.
2. A choice is gated by its declared conditions; unavailable choices show why they cannot be selected.
3. Choice effects update the game state: stats, inventory, flags, NPC relationship values, quests, unlocked locations, and/or time.
4. Affection and trust are tracked per character on a 0–100 range. Relationship records also keep whether the player has met the NPC, daily talk state, conversation count, last met day, and remembered events.
5. NPC greetings can reflect relationship state: trust at 30+ produces a trusted-partner greeting; otherwise affection at 20+ produces a warm greeting; otherwise the NPC recognizes the player.
6. Character sprites stay in the location scene above its background. Dialogue UI sits above the scene; character art has no card, border, frame, or backdrop.
7. Keep character conversations compact and non-scrolling on landscape screens. The prologue is a separate flow and needs an explicit decision on whether it shares this constraint.

## Starting relationship values

Values are **affection / trust** at a new game, before origin-choice effects:

| Character | Starting values |
|---|---:|
| Maya Lin | 10 / 10 |
| Coach Leo Vance | 5 / 5 |
| Victoria Sterling | 0 / 5 |
| Chloe Mercer | 10 / 8 |
| Arthur Pendelton | 5 / 10 |
| Chef Marco Bellini | 8 / 8 |

## Prologue origin choice

The prologue has five story beats and ends with one of three motivations:

| Origin | Starting effect |
|---|---|
| Creative Media Architect | +2 Intellect, +$20, +20 XP; Maya remembers the shared media vision. |
| Coastal Hospitality & Community | +2 Charm, +4 Reputation, +20 XP; Marco remembers the hospitality pitch. |
| Relentless Venture Builder | +2 Fitness, +15 Max Energy, +20 XP; Leo remembers the commitment. |

Each origin also adds +5 affection and +6 trust with its associated character. The baseline new game starts with $45, 100/100 energy, 4 reputation, 1 each in Charm/Fitness/Intellect, 0 XP, and level 1.

## Feel and UI

- The location and sprite remain visible behind the conversation interface.
- Dialogue text and choices should fit the phone viewport without scrolling; shrink/reflow UI spacing before allowing a conversation panel to become a scroll container.
- The text/panel must not cover so much of the character that the character's presence is lost.

## Open questions

- [ASSUMPTION] Audience and desired content rating are not specified.
- Decide whether affection is friendship-only, romance-capable, or simply a relationship meter; current mechanics use it for contextual greetings and branching state.

## History

- 2026-12-04: Documented current dialogue, origin, and relationship systems from `src/game/dialogues.ts`, `src/game/prologueData.ts`, and `src/game/engine.ts`.
