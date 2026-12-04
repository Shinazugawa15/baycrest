# Save/load and return flow

**Status:** implemented · **Updated:** 2026-12-04 · [GDD](../../GDD.md)

Players can leave and resume a local game using one autosave and three manual save slots. Saves stay in the browser storage used by the current app instance; there is no cloud sync or cross-device transfer.

## Rules

1. Starting a new story opens the prologue. Choosing an origin or skipping the prologue writes an autosave.
2. Autosaves happen after sleeping, completing a quest, unlocking a location, receiving an item from dialogue, or when a dialogue effect explicitly requests one.
3. The in-game phone provides manual save, load, and delete actions for three manual slots. Overwriting an occupied slot requires confirmation.
4. The title screen can continue the most recent available save, start a new story, or load an available slot.
5. Version 2 save records include the game state, slot, save time, and reason. Loading normalizes stored weather values and returns the player to the map or saved scene.
6. Saves are local to the browser/WebView profile and are not backed up to a server. Clearing app/browser data can remove them.

## History

- 2026-12-04: Documented the current save slots and return flow from `src/game/saveSystem.ts`, `src/App.tsx`, `src/components/SmartphoneModal.tsx`, and `src/components/TitleScreen.tsx`.
