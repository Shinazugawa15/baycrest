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

Open the local URL printed by Vite (normally `http://localhost:3000`). In development, the page shows the game inside a mobile landscape preview so the PC layout matches the Android presentation. Click locations, characters, and objects to interact. Press **Enter** on the title screen to begin.

## Build for Android

Requirements: Node.js with npm, a JDK, and the Android SDK. Android Studio is recommended for installing and managing the SDK and for installing the APK on a connected Android device.

```bash
npm install
npm run android:apk
```

This creates the **debug APK** at:

```text
android/app/build/outputs/apk/debug/Baycrest.apk
```

The mobile build uses these tools in sequence:

1. **Vite** bundles the React and TypeScript game into `dist/` with `npm run build`.
2. **Capacitor 8** copies the web build into the Android project with `cap copy android`.
3. **Gradle Wrapper** compiles the Android project and packages the debug APK with `assembleDebug`.
4. **Android SDK and JDK** provide the Android platform and Java build tools required by Gradle.

The `npm run android:apk` script runs all three build steps for you. To refresh the Android project configuration as well as copy the web build, use `npm run android:sync`.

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

## Push changes to GitHub

Use **Git** to commit project changes and push them to the configured **GitHub** remote. Sign in with GitHub or configure an SSH key before pushing.

```bash
git add README.md
git commit -m "Document Android build and GitHub workflow"
git push origin main
```

For an existing checkout, teammates can get the latest changes with:

```bash
git pull origin main
```

Do not put GitHub passwords, access tokens, or private keys in this README or the repository.

## Tech stack

React, TypeScript, and Vite power the game UI and web build. Capacitor packages the Android app, and Electron packages the Windows desktop app.
