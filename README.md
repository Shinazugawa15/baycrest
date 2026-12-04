# Baycrest Chronicles

Baycrest Chronicles is an offline visual novel and city exploration game. Meet locals, choose how conversations unfold, explore the coastal city, and build your own story.

See the [Game Design Document](docs/GDD.md) for the current game context, systems, design decisions, and open questions.

## Features

- Explore Baycrest from a point-and-click city map and visit locations around town.
- Meet six characters with daily routines and branching conversations.
- Manage time, energy, money, relationships, quests, and businesses.
- Save and resume your progress with autosave and manual save slots.
- Play on desktop or on Android in landscape orientation.

## Find project information

| If you need... | Read... |
| --- | --- |
| Game overview, story, character roster and images, core loop, art direction, tools, decisions, and open questions | [Game Design Document](docs/GDD.md) |
| Locations, time of day, weather, NPC schedules, and daily events | [City exploration and day cycle](docs/features/city-exploration/design.md) |
| Dialogue choices, relationship values, and prologue origins | [Dialogue and relationships](docs/features/dialogue-relationships/design.md) |
| Quests, player levels, businesses, costs, and income | [Venture progression](docs/features/venture-progression/design.md) |
| Scene art, character sprites, and dialogue presentation | [Visual novel presentation](docs/features/visual-novel-presentation/design.md) |
| Autosave, manual slots, loading, and local save limits | [Save/load and return flow](docs/features/save-load-return-flow/design.md) |
| Android and Windows build flow | [Mobile and desktop packaging](docs/features/mobile-desktop-packaging/design.md) |
| QA findings and verified coverage | [QA report](docs/QA_REPORT.md) |
| Game rules/data, screens/components, or images | `src/game/`, `src/components/`, or `src/assets/images/` |

## Run on PC

Requirements: Node.js and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:3000`). Click locations, characters, and objects to interact. Press **Enter** on the title screen to begin.

## Build for Android

Requirements: Android SDK and JDK. Android Studio is recommended for installing and managing the SDK.

```bash
npm install
npm run android:apk
```

This creates the **debug APK** at:

```text
android/app/build/outputs/apk/debug/Baycrest.apk
```

That is the generated build path in this project; Git ignores that build output. If the file is missing, run the command above to create it again.

The final Android APK for submission is included in [`Baycrest-Final-Release/`](Baycrest-Final-Release/) as [`Baycrest-Chronicles-Final.apk`](Baycrest-Final-Release/Baycrest-Chronicles-Final.apk). Copy that APK to an Android phone to install it. Keep **Install unknown apps** enabled for the app used to open the APK if Android asks.

## Build for Windows

```bash
npm install
npm run dist
```

The Windows installer and portable build are written to `release/`.

## Project commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server for PC testing. |
| `npm run electron:dev` | Run the desktop game in Electron. |
| `npm run lint` | Check TypeScript types. |
| `npm test` | Run the game engine tests. |
| `npm run build` | Create the web production build in `dist/`. |
| `npm run android:apk` | Build the Android debug APK. |
| `npm run dist` | Build Windows installer and portable packages. |

## Tech stack

React, TypeScript, and Vite power the game UI and web build. Capacitor packages the Android app, and Electron packages the Windows desktop app.
