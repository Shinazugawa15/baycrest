# Baycrest Chronicles — QA & Android Compatibility Report

**Audit date:** 2026-12-04

**Scope:** Current workspace source, web build, debug APK, available automated tests, and the connected TECNO LH8n Android phone.
**Overall status:** **Not ready to claim full QA sign-off.** Source fixes for the Night progression exploit, save validation/reporting, and package configuration are in place. Engine tests, TypeScript checks, production build, and debug APK build pass. Physical-device instrumentation, tablets, low-end phones, and sustained performance remain unverified.

## 1. Critical issues

### C1 — Repeatable Night actions award unlimited progression

**Status: Reproduced before fix; regression covered after fix.** `advanceTimeState()` intentionally leaves the game at Night. Baycrest Central Park is open 24 hours, so its activity hotspot remains available; selecting its time-advancing action repeatedly could grant rewards while the clock stayed at Night.

Reproduction: set a scene state to Baycrest Central Park at Night, then select `park_rest` 20 times. The isolated repro produced **+160 XP and +20 Intellect with Energy still at 100 on the same Night**. The game now rejects choice effects that advance time during Night unless the action is the explicit rest-until-morning action. Regression test covers the rejected reward effect and allowed rest action.

Relevant code: [`engine.ts`](../src/game/engine.ts#L406), [`engine.ts`](../src/game/engine.ts#L539), [`dialogues.ts`](../src/game/dialogues.ts#L200).

**Fix applied:** revalidate choice conditions and Night action rules in the app handler; time-advancing reward actions are blocked at Night, while sleep remains available. One engine regression test covers the rule. Full UI automation across each job/activity path remains recommended.

## 2. Major issues

### M1 — The connected Android test fails on the real device

**Status: Build corrected; device run intentionally pending.** The sample instrumentation assertion expected `com.getcapacitor.app`; the actual app id is `com.baycrest.chronicles`. The assertion now checks the app id and launcher intent. Building the instrumentation APK exposed duplicate Kotlin compatibility classes in the Cordova test variant; the obsolete `kotlin-stdlib-jdk7/jdk8` copies are now excluded, and `assembleDebugAndroidTest` succeeds. The instrumentation test was not installed or rerun on the connected phone after the prior run coincided with the app disappearing and an apparent save rollback.

After this task, ADB could no longer find the installed Baycrest package and the launcher had no Baycrest activity. Reinstalling the built APK restored the app. The title screen now reports **Continue · Day 2**, whereas a screenshot before the instrumentation run showed **Day 14**. The exact cause of this save mismatch is unconfirmed; the previous save must be treated as potentially lost or rolled back.

Relevant code: [`ExampleInstrumentedTest.java`](../android/app/src/androidTest/java/com/getcapacitor/myapp/ExampleInstrumentedTest.java#L24), [`build.gradle`](../android/app/build.gradle#L7).

### M2 — Large-screen orientation behavior is not covered

The app targets API 36 and declares `screenOrientation="landscape"`. The manifest now declares `android:appCategory="game"`, and the merged debug manifest contains both declarations. A real Android 16 large-screen device is still required to verify orientation and resized/split-screen behavior. [Android 16 behavior changes](https://developer.android.com/about/versions/16/behavior-changes-16) describe the API 36 large-screen rule.

Relevant configuration: [`AndroidManifest.xml`](../android/app/src/main/AndroidManifest.xml#L18), [`variables.gradle`](../android/variables.gradle#L4).

### M3 — Save failures can be reported as successful

`saveToSlot()` can return `null` when storage is unavailable or quota is exceeded. Autosave callers now check the result and show a failure message instead of claiming success. Manual saves also report write failure. The game now attempts an autosave on `visibilitychange` to hidden and `pagehide`; failures during those lifecycle callbacks cannot be surfaced reliably before suspension.

Relevant code: [`saveSystem.ts`](../src/game/saveSystem.ts#L58), [`App.tsx`](../src/App.tsx#L166), [`App.tsx`](../src/App.tsx#L302).

### M4 — APK includes a large extra copy of source images

The Vite build previously copied all of `src/assets` into `dist/src/assets` in addition to imported assets under `dist/assets`. That copy plugin has been removed after checking for root-relative `/src/assets` references. The current production build has no `dist/src/assets` directory and emits **19,629,756 bytes** under `dist/assets`. The rebuilt debug APK is **46,003,663 bytes (~43.9 MiB)**. The APK size reduction is about **123 KB**, so most APK size comes from included app/runtime assets and native libraries; this change removes the redundant web output but does not materially shrink the APK.

Relevant code: [`vite.config.ts`](../vite.config.ts#L21). Verify every root-relative asset reference before removing the copy step.

### M5 — Save records are only weakly validated on load

`loadFromSlot()` now requires version 2, the requested slot id, a valid timestamp, expected game state fields, valid locations/screens/time/weather, finite stats, relationship records, and correct array/object shapes. Invalid or partial records are rejected and legacy weather labels are still normalized. Tests cover stale version, mismatched slot, missing quest data, and malformed JSON. No automatic recovery/backup slot exists for a rejected record.

Relevant code: [`saveSystem.ts`](../src/game/saveSystem.ts#L84).

## 3. Minor issues and polish

- Character assets are half-body cutouts cropped around the thighs/waist. Scene anchors can align the sprite’s lower edge, but the art contains no feet, so true foot-to-floor grounding and natural full-body occlusion cannot be verified or achieved with the current sprites. The gym phone capture showed the crop clearly.
- Dialogue, guide, smartphone, district picker, and title load dialogs now move focus in, trap Tab/Shift+Tab, and restore focus to the opener. Credits already had a trap. Keyboard Escape handling is partial; Android system Back behavior was not verified.
- The viewport no longer disables pinch zoom. Enlarged-text layout and browser/WebView zoom behavior still need accessibility testing.
- The game guide now states that saves remain in the current browser/device; no cross-device sync or manual export exists.
- System fonts are used rather than bundled fonts. Fallback text rendered on the tested phone, but TalkBack and multilingual/long-string layout were not audited.
- Procedural Web Audio is used; no packaged music/SFX files were found. Audio playback and interruption/resume behavior were not verified on hardware.

## 4. Android-specific issues

- **Build/install:** after fixes, `npm run android:apk` completed, then the APK was updated with `adb install -r` and opened on the connected TECNO LH8n (Android 14 / API 34, 480 dpi, physical 1080×2460). Title, Continue → Day 3 Apartment, apartment scene, laptop dialogue open/close, and in-game phone/save screen were checked. The app process remained alive after closing the overlay. No reward choices or save/delete actions were made during this smoke test. This is a short one-device check, not broad compatibility validation.
- **Target range:** minimum SDK is 24 and target SDK is 36. API 35/36 behavior was not tested on device. Android 15+ enforces edge-to-edge for apps targeting API 35+, so system-bar/safe-area behavior still needs validation on those versions. [Android edge-to-edge guidance](https://developer.android.com/develop/ui/views/layout/edge-to-edge).
- **Instrumentation:** package assertion corrected and launcher-intent assertion added. Instrumentation was not rerun on the phone because its previous run coincided with the installed app disappearing and a save changing from Day 14 to Day 2. Cause remains unconfirmed, so device install/save preservation is not verified. Android local unit task completes, but its existing assertion is only the template `2 + 2 == 4` and does not test game behavior.
- **Back button, app background/resume, process death, keyboard/IME, TalkBack, permissions, and offline launch:** not verified end-to-end.
- **Install signing:** validated only as a debug APK. Release signing, release minification, and a release APK/AAB were not validated.

## 5. Performance issues

- **Confirmed packaging cost:** the debug APK is about 44 MiB, with an additional 22.6 MB source-asset tree copied into the build beside the imported asset bundle. Remove unused duplicates or document the references that require them, then compare the rebuilt APK.
- Scene backgrounds are approximately 0.8–1.2 MB each and transparent character sprites approximately 1.1–1.7 MB each before packaging. The app preloads the destination background and decodes it before navigation; this helps avoid blank transitions but may cost time and memory on low-end hardware.
- A shared image-promise map retains cache entries for the life of the page. Normal scene count is small, but retry/cache-busting URLs can add entries; repeated failure/retry behavior was not profiled.
- No sustained FPS, frame-time, memory-growth, battery, thermal, or low-end-device benchmark was run. Do not infer performance stability from a successful launch or a single screenshot.

## 6. Compatibility issues and limits

- **Observed device:** one TECNO LH8n phone, Android 14/API 34, landscape. One phone is not representative of low-end, mid-range, high-end, foldable, or tablet devices.
- **Aspect ratios:** attempts to capture a 16:9–21:9 size sweep were invalid: the instrumentation task had returned the phone to its launcher, so the screenshots captured the home screen rather than Baycrest. The overrides were reset to the phone’s physical size. Those ratios are therefore **not verified**.
- **Portrait/tablet/split screen:** not verified. The manifest requests landscape; Android 16 large-screen behavior requires a real tablet/window-size test.
- **Touch rendering:** the game was navigated on the phone through the map to Ironworks Gym and Coach Leo’s dialogue. This confirms that those paths rendered and accepted taps on that device only. It does not verify every screen or every hotspot.
- **Visual assets:** Vite’s production build included the imported scene and character image assets. All locations and asset files were statically inspected, but every asset was not opened in every state/device configuration.

## 7. Recommended fixes, in priority order

1. **Verify the Night guard through UI automation.** Engine regression covers action rules; automate Park Rest, gym, jobs, and other time-advancing rewards end-to-end.
2. **Add a save recovery path.** Invalid saves are rejected and failed saves are reported, but there is no backup or migration UI for recoverable older data.
3. **Run corrected Android instrumentation on a disposable device/profile.** Add WebView-ready, navigation, and lifecycle checks; do not use a personal save for destructive lifecycle tests.
4. **Verify the Android tablet orientation contract.** The manifest now marks this as a game; test Android 16 at ≥600dp in landscape, portrait, and resized/split-screen windows.
5. **Measure APK contents and profile device performance.** The duplicate Vite source tree is gone, but the APK remains about 43.9 MiB; profile image decode and memory on a low-end phone.
6. **Add UI automation for menus, dialogs, all scene transitions, save overwrite/load/delete, and time/progression.** Use a disposable test profile/slot so tests never touch a player’s save.
7. **Profile a low-end Android phone.** Record startup/scene decode times, frame-time percentiles, peak/steady memory, and repeated scene/retry memory growth.
8. **Finish input/accessibility review.** Test Android Back, TalkBack, focus movement/restoration, safe areas, text enlargement, and longer/localized labels.
9. **Create and verify full-body character sprites** before claiming feet are grounded or full-body scaling/occlusion is complete.

## 8. Test coverage

| System | Status | Evidence / remaining work |
|---|---|---|
| TypeScript compile/lint | **Passed** | `npm run lint` completed with no type errors. |
| Web production build | **Passed** | `npm run build` completed; imported images emitted and `dist/src/assets` is absent. |
| Android debug APK build | **Passed** | `npm run android:apk` completed; 46,003,663-byte debug APK. |
| Engine unit suite | **Passed, narrow coverage** | `npm test`: 14/14 tests pass. Includes Night reward guard and malformed/unavailable save cases, plus existing initial state, travel, NPC schedule/time, prologue origin, one quest unlock, one venture purchase/passive income, in-memory save/load, weather, events, and guide trackers. |
| Night activity economy | **Passed in engine rule; UI partial** | Regression verifies time-advancing rewards are rejected at Night while rest is allowed. Full hotspot/dialogue UI flows are not automated. |
| Android local unit task | **Partial pass** | `testDebugUnitTest` succeeds; the current Android test remains the template `2 + 2` assertion. |
| Android instrumentation APK build | **Passed** | `assembleDebugAndroidTest` builds after package assertion and Kotlin duplicate-class fixes. It was not installed or run on a device. |
| Android connected instrumentation | **Could not verify after fix** | Test now expects `com.baycrest.chronicles` and checks a launcher intent. Not rerun on the connected personal phone due the prior unexplained app disappearance/save rollback. |
| Main menu/navigation | **Partial** | Post-fix phone smoke checked title, Continue, apartment scene, and overlay open/close. New Story, credits, all menu paths, and every return route were not exhaustively exercised. |
| Core loop, jobs, ventures, upgrades, unlocks | **Partial** | Unit tests cover one business purchase/passive income and one story unlock. Full economy, max tiers, reward replay, and all unlock routes were not exhaustively tested. |
| Quests/story branches | **Partial** | One Maya unlock path covered in engine tests; all branch outcomes and soft-lock states were not traversed. |
| Location and hotspot navigation | **Partial** | Map→Gym and the Leo interaction were phone checked. All 10 locations, failed image recovery, after-hours entry, and rapid transition races were not exhaustively tested. |
| Dialogue presentation and choices | **Partial** | Post-fix laptop dialogue opened and closed on phone. Choice execution/replay, every branch, Android Back, and all portrait/small-window layouts were not verified. |
| Save/load/autosave | **Partial** | Engine tests verify multi-slot save/load, reject malformed/version/slot mismatches, and verify write failures are returned. After update install, Continue loaded the Day 3 autosave and the in-game Save & Load panel displayed the same Day 3 Apartment state. Autosaves now report failure and save on background/pagehide. Earlier Day 14 → Day 2 change after instrumentation remains unexplained. Manual save, overwrite confirmation, delete, process death, and background/resume remain unverified on-device. |
| Asset integrity | **Partial** | Build emits bundled assets; source assets inspected. Repeated failure fallback, every image at runtime, transparency on several GPUs, and all screen states not tested. |
| Rapid taps / repeated screen switching | **Partial** | Source contains locks for time advance and location loading. Stress/rapid-input sequence was not completed on-device. |
| Android rendering/input | **Partial** | Touch navigation and scene/dialogue rendering checked on one Android 14 phone. Audio, TalkBack, Android Back, keyboard/IME, and API 35/36 were not checked. |
| 16:9–21:9, portrait, tablets, split screen | **Could not verify** | The attempted ratio screenshots captured the launcher after instrumentation returned home, so they are excluded as evidence. No tablet was available. |
| Performance/FPS/memory/battery | **Could not verify** | APK/asset sizes were measured; sustained profiling was not performed. |
| Release APK signing/packaging | **Could not verify** | Only the debug APK build/install path was checked. |

**Release recommendation:** Core source fixes and build validation are complete, but do not claim full QA sign-off. Corrected instrumentation remains device-unverified; large-screen behavior, actual save lifecycle, accessibility, low-end performance, and broad aspect-ratio coverage are still release gates.
