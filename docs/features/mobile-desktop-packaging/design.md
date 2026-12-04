# Mobile and desktop packaging

**Status:** implemented · **Updated:** 2026-12-04 · [GDD](../../GDD.md)

The game shares its React/TypeScript implementation across the web build, Android app, and Windows desktop app. Capacitor wraps the web build for Android; Electron runs and packages it for Windows.

## Android

1. Android gameplay is locked to landscape orientation.
2. Vite creates the production web assets in `dist/`.
3. Capacitor 8 copies the web assets into the Android project.
4. The Gradle Wrapper builds the Android debug APK. The exact command, requirements, and output path are in the [README](../../../README.md).

## Windows desktop

1. Electron runs the Vite app in a desktop window.
2. `npm run dist` builds the web assets and packages the Windows installer and portable app into `release/`.

## History

- 2026-12-04: Documented the current platform targets and packaging flow from `package.json`, `capacitor.config.json`, `android/`, and `electron/main.cjs`.
