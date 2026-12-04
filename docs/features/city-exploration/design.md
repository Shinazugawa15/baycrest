# City exploration and day cycle

**Status:** implemented · **Updated:** 2026-12-04 · [GDD](../../GDD.md)

The player chooses a Baycrest district from a point-and-click map, then explores its scene and interacts with present characters or hotspots. This serves the living-neighborhood pillar: location, time, weather, and local activity provide reasons to choose where to go.

## Rules

1. The city contains ten locations. Seven are available at the start; Apex Media Offices, Boardwalk Records & Curios, and Skyline Rooftop Lounge unlock through story/quest progress.
2. Selecting an unlocked destination opens its location scene. The map provides the return route between scenes.
3. Time advances through morning, afternoon, evening, and night when an activity or dialogue effect advances it. Night stays active until the player sleeps.
4. Sleeping advances one day, restores energy to its maximum, resets the daily conversation flags, selects the next weather/event, and adds passive business income.
5. Weather is sunny, cloudy, or rainy. On a time-period change, there is a 70% chance it shifts to one of the other two states; otherwise it stays the same. Character routines are selected by time and can also depend on weekday/weekend and weather.
6. One of five world events is active each day. Events follow a deterministic five-day rotation and point the player toward a location/opportunity; the event changes when the player sleeps into the next day.

## Numbers

| Name | Value | Unit | What to watch in playtests |
|---|---:|---|---|
| Locations | 10 total; 7 initially unlocked | districts | Whether the three unlocks arrive at a satisfying pace. |
| Time periods | 4 | periods per day | Whether activities create meaningful time choices. |
| Weather states | 3 | states | Whether scene changes remain readable and varied. |
| World events | 5 | events in a deterministic daily rotation | Whether events make players visit a wider set of locations. |

## Locations

Your Apartment; Harbor Roast Cafe; Baycrest Central Park; Crestview Mall; First Baycrest Bank; Ironworks Gym; Bistro Sol; Apex Media Offices; Boardwalk Records & Curios; Skyline Rooftop Lounge.

## Edge cases

- Locked locations cannot be entered until their unlock condition is met.
- Night cannot roll into morning by ordinary time advancement; the player must use the rest/sleep action.
- Character availability can vary with schedule, so a character may be elsewhere or off duty.

## History

- 2026-12-04: Documented the current map, daily cycle, weather, and schedule design from `src/game/worldData.ts` and `src/game/engine.ts`.
