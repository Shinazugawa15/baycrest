# Baycrest Chronicles

Baycrest Chronicles is an offline visual novel and city exploration game. Meet locals, choose how conversations unfold, explore the coastal city, and build your own story.

See the [Game Design Document](docs/GDD.md) for the current game context, systems, design decisions, and open questions.

## Features

- Explore Baycrest from a point-and-click city map and visit locations around town.
- Meet six characters with daily routines and branching conversations.
- Manage time, energy, money, relationships, quests, and businesses.
- Save and resume your progress with autosave and manual save slots.
- Play on desktop or on Android in landscape orientation.

## Run on PC

Requirements: Node.js and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:3000`). Click locations, characters, and objects to interact. Press **Enter** on the title screen to begin.

## Build for Android

Requirements: Android Studio and a configured Android SDK/JDK.

```bash
npm install
npm run android:apk
```

The debug APK is created at `android/app/build/outputs/apk/debug/Baycrest.apk`. APKs and Android build output are generated locally and are not stored in Git.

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
