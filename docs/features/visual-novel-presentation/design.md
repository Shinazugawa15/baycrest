# Visual novel presentation

**Status:** implemented · **Updated:** 2026-12-04 · [GDD](../../GDD.md)

Baycrest presents its story through illustrated location scenes, character sprites placed in those scenes, and dialogue overlays. The character remains part of the location instead of appearing in a framed portrait card.

## Rules

1. Each location scene uses its own background art. Weather changes the scene tint and atmosphere.
2. Characters use transparent PNG sprites over the location background. Their routine determines pose, activity, and mood; tapping a character starts a conversation.
3. A quest marker appears over characters with a relevant quest interaction. The active speaker is enlarged and remains visible while the dialogue overlay is open.
4. Dialogue appears over the scene with the speaker name, text, available choices, and a close action. Choice requirements and effects are documented in [Dialogue and relationships](../dialogue-relationships/design.md).
5. The five-beat prologue uses illustrated scene backgrounds and ends with one of three origin choices. Its story panel can scroll when the viewport is too short to show all content.
6. Android runs in landscape. Sprite and dialogue fit across device sizes remain a responsive-layout requirement; the GDD records the current open device-validation question.

## Art files

- Scene backgrounds and map: `src/assets/images/`.
- Character source portraits: `src/assets/images/portrait_*.jpg`.
- Transparent in-game character sprites: `src/assets/images/characters/*.png`.

## History

- 2026-12-04: Documented the scene, sprite, dialogue, and prologue presentation from `src/components/LocationScene.tsx`, `src/components/AnimatedSceneActor.tsx`, `src/components/DialogueModal.tsx`, and `src/components/PrologueCutscene.tsx`.
