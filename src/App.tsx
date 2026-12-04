import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { TitleScreen } from './components/TitleScreen';
import { CreditsPage } from './components/CreditsPage';
import type { PhoneAppTab } from './components/SmartphoneModal';
import { DIALOGUE_NODES } from './game/dialogues';
import {
  advanceTimeState,
  applyPrologueOrigin,
  applyStateEffect,
  canApplyChoiceEffect,
  canSelectChoice,
  createInitialGameState,
  isLocationOpen,
  purchaseOrUpgradeBusiness,
  returnToCityMap,
  travelToLocation,
} from './game/engine';
import {
  deleteSaveSlot,
  getBrowserStorage,
  getMostRecentSaveSlot,
  listSaveSlots,
  loadFromSlot,
  SAVE_SLOT_LABELS,
  saveToSlot,
} from './game/saveSystem';
import { soundFx } from './game/sound';
import { CITY_MAP_IMAGE, LOCATION_IMAGES } from './game/assets';
import { getImageRequestUrl, preloadImage, preloadImageWithRetry } from './game/imageCache';
import {
  BusinessId,
  DialogueChoice,
  GameState,
  LocationId,
  NpcId,
  PrologueOriginId,
  SaveSlotId,
  SaveSlotSummary,
  SceneObjectHotspot,
  StateEffect,
} from './game/types';
import { LOCATIONS, TIME_META, WEATHER_META } from './game/worldData';

const DialogueModal = lazy(() =>
  import('./components/DialogueModal').then((module) => ({ default: module.DialogueModal }))
);
const GameGuideModal = lazy(() =>
  import('./components/GameGuideModal').then((module) => ({ default: module.GameGuideModal }))
);
const PrologueCutscene = lazy(() =>
  import('./components/PrologueCutscene').then((module) => ({ default: module.PrologueCutscene }))
);
const SmartphoneModal = lazy(() =>
  import('./components/SmartphoneModal').then((module) => ({ default: module.SmartphoneModal }))
);
const CityMap = lazy(() =>
  import('./components/CityMap').then((module) => ({ default: module.CityMap }))
);
const GameHud = lazy(() =>
  import('./components/GameHud').then((module) => ({ default: module.GameHud }))
);
const LocationScene = lazy(() =>
  import('./components/LocationScene').then((module) => ({ default: module.LocationScene }))
);

const LoadingScreen = () => (
  <div className="baycrest-app h-dvh w-screen grid place-items-center bg-[#081f2d] text-[#b9f3e4] text-sm">
    Loading Baycrest…
  </div>
);

const NIGHT_CLOSED_LOCATIONS: LocationId[] = [
  'bank',
  'mall',
  'office',
  'rooftop',
  'gym',
];

function summarizeEffect(effect?: StateEffect): string | null {
  if (!effect) return null;
  const parts: string[] = [];
  if (effect.moneyDelta) {
    parts.push(
      effect.moneyDelta > 0 ? `+$${effect.moneyDelta}` : `-$${Math.abs(effect.moneyDelta)}`
    );
  }
  if (effect.energyDelta) {
    parts.push(
      effect.energyDelta > 0
        ? `+${effect.energyDelta} Energy`
        : `${effect.energyDelta} Energy`
    );
  }
  if (effect.reputationDelta) parts.push(`+${effect.reputationDelta} Reputation`);
  if (effect.charmDelta) parts.push(`+${effect.charmDelta} Charm`);
  if (effect.fitnessDelta) parts.push(`+${effect.fitnessDelta} Fitness`);
  if (effect.intellectDelta) parts.push(`+${effect.intellectDelta} Intellect`);
  if (effect.xpDelta) parts.push(`+${effect.xpDelta} XP`);
  if (effect.npcDelta?.affection) parts.push(`+${effect.npcDelta.affection} Affection`);
  if (effect.npcDelta?.trust) parts.push(`+${effect.npcDelta.trust} Trust`);
  if (effect.unlockLocations && effect.unlockLocations.length > 0) {
    const names = effect.unlockLocations
      .map((id) => LOCATIONS[id]?.name ?? id)
      .join(', ');
    parts.push(`Unlocked: ${names}`);
  }
  return parts.length > 0 ? parts.join(' · ') : null;
}

export default function App() {
  const [gameState, setGameState] = useState<GameState>(() => {
    const storage = getBrowserStorage();
    const params = new URLSearchParams(window.location.search);
    const recent = getMostRecentSaveSlot(storage);

    if (params.get('autostart') === '1') {
      if (recent) {
        const loaded = loadFromSlot(storage, recent.slotId);
        if (loaded) {
          return {
            ...loaded.state,
            currentScreen:
              loaded.state.currentScreen === 'scene' ? 'scene' : 'map',
          };
        }
      }
      return { ...createInitialGameState(), currentScreen: 'map' };
    }

    return createInitialGameState();
  });
  const gameStateRef = useRef(gameState);
  gameStateRef.current = gameState;

  const [saveSlots, setSaveSlots] = useState<SaveSlotSummary[]>(() =>
    listSaveSlots(getBrowserStorage())
  );
  const [mostRecentSave, setMostRecentSave] = useState<SaveSlotSummary | null>(() =>
    getMostRecentSaveSlot(getBrowserStorage())
  );

  const [activeDialogueId, setActiveDialogueId] = useState<string | null>(null);
  const [dialogueBanner, setDialogueBanner] = useState<string | null>(null);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [phoneTab, setPhoneTab] = useState<PhoneAppTab>('quests');
  const [guideOpen, setGuideOpen] = useState(false);
  const [creditsOpen, setCreditsOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const locationLoadLock = useRef(false);
  const [isAdvancingTime, setIsAdvancingTime] = useState(false);
  const [isTimeBlackout, setIsTimeBlackout] = useState(false);
  const timeAdvanceLock = useRef(false);
  const [backgroundRefresh, setBackgroundRefresh] = useState<{
    src: string;
    key: number;
    retrySeed: number;
  } | null>(null);
  const [resolvedBackgroundUrl, setResolvedBackgroundUrl] = useState<string | null>(null);
  const [sceneToast, setSceneToast] = useState<string | null>(null);

  const refreshSaveMetadata = useCallback(() => {
    const storage = getBrowserStorage();
    setSaveSlots(listSaveSlots(storage));
    setMostRecentSave(getMostRecentSaveSlot(storage));
  }, []);

  const performAutosave = useCallback(
    (nextState: GameState, reason: string) => {
      const storage = getBrowserStorage();
      const saved = saveToSlot(storage, 'autosave', nextState, reason);
      refreshSaveMetadata();
      return saved !== null;
    },
    [refreshSaveMetadata]
  );

  // Sync document.body.dataset.state for shell inspection
  useEffect(() => {
    document.body.dataset.state =
      gameState.currentScreen === 'title' ? 'title' : 'playing';
  }, [gameState.currentScreen]);

  // Escape key closes overlays
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (guideOpen) {
          setGuideOpen(false);
        } else if (activeDialogueId) {
          setActiveDialogueId(null);
          setDialogueBanner(null);
        } else if (phoneOpen) {
          setPhoneOpen(false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeDialogueId, guideOpen, phoneOpen]);

  useEffect(() => {
    const persistCurrentRun = () => {
      const current = gameStateRef.current;
      if (current.currentScreen === 'prologue' || current.currentScreen === 'title') return;
      const storage = getBrowserStorage();
      saveToSlot(storage, 'autosave', current, 'App backgrounded');
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') persistCurrentRun();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pagehide', persistCurrentRun);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pagehide', persistCurrentRun);
    };
  }, []);

  const showToast = useCallback((msg: string | null) => {
    if (!msg) return;
    setSceneToast(msg);
    window.setTimeout(() => {
      setSceneToast((prev) => (prev === msg ? null : prev));
    }, 3400);
  }, []);

  const currentBackgroundSrc = gameState.currentScreen === 'title' || gameState.currentScreen === 'map'
    ? CITY_MAP_IMAGE
    : gameState.currentScreen === 'scene'
    ? LOCATION_IMAGES[gameState.currentLocation]
    : null;
  const currentBackgroundUrl = currentBackgroundSrc
    ? getImageRequestUrl(
        currentBackgroundSrc,
        backgroundRefresh?.src === currentBackgroundSrc ? backgroundRefresh.key : 0,
        backgroundRefresh?.src === currentBackgroundSrc ? backgroundRefresh.retrySeed : 0
      )
    : null;

  useEffect(() => {
    if (!currentBackgroundSrc || !currentBackgroundUrl) {
      setResolvedBackgroundUrl(null);
      return;
    }

    let active = true;
    setResolvedBackgroundUrl(null);
    void preloadImageWithRetry(currentBackgroundUrl, 0).then((attempt) => {
      if (!active) return;
      if (attempt !== null && attempt > 0 && currentBackgroundSrc) {
        setBackgroundRefresh({ src: currentBackgroundSrc, key: 0, retrySeed: attempt });
      }
      // After exhausting retries, show SafeImage's visible fallback instead of
      // holding the whole screen behind a permanent loading gate.
      setResolvedBackgroundUrl(currentBackgroundUrl);
      if (attempt === null) {
        showToast('A background image is unavailable. The scene fallback is shown; revisit to retry.');
      }
    });
    return () => {
      active = false;
    };
  }, [currentBackgroundSrc, currentBackgroundUrl, showToast]);

  const runScreenTransition = useCallback((updater: (prev: GameState) => GameState) => {
    setIsTransitioning(true);
    window.setTimeout(() => {
      setGameState(updater);
      setIsTransitioning(false);
    }, 150);
  }, []);

  const handleContinueMostRecent = useCallback(() => {
    const storage = getBrowserStorage();
    const recent = getMostRecentSaveSlot(storage);
    soundFx.playTravel();
    soundFx.startAmbientMusic();
    setMusicEnabled(true);
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    if (recent) {
      const loaded = loadFromSlot(storage, recent.slotId);
      if (loaded) {
        setGameState({
          ...loaded.state,
          currentScreen:
            loaded.state.currentScreen === 'scene' ? 'scene' : 'map',
        });
        showToast(`Resumed ${recent.label}`);
        return;
      }
    }
    setGameState({ ...createInitialGameState(), currentScreen: 'prologue' });
  }, [showToast]);

  const handleNewGame = useCallback(() => {
    soundFx.playTravel();
    soundFx.startAmbientMusic();
    setMusicEnabled(true);
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    const fresh: GameState = {
      ...createInitialGameState(),
      currentScreen: 'prologue',
    };
    setActiveDialogueId(null);
    setDialogueBanner(null);
    setPhoneOpen(false);
    setGameState(fresh);
  }, []);

  const handleSelectOrigin = useCallback(
    (originId: PrologueOriginId) => {
      soundFx.playSuccess();
      const next = applyPrologueOrigin(gameState, originId);
      setGameState(next);
      showToast(performAutosave(next, 'Completed Story Prologue')
        ? 'Journey begun · Progress autosaved'
        : 'Journey begun · Autosave failed. Use a manual save and check browser storage.');
    },
    [gameState, performAutosave, showToast]
  );

  const handleSkipPrologue = useCallback(() => {
    soundFx.playTravel();
    const next: GameState = { ...gameState, currentScreen: 'map' };
    setGameState(next);
    if (!performAutosave(next, 'Entered Baycrest')) {
      showToast('Autosave failed. Check browser storage before closing the game.');
    }
  }, [gameState, performAutosave, showToast]);

  const handleSaveSlot = useCallback(
    (slotId: SaveSlotId) => {
      soundFx.playSuccess();
      const storage = getBrowserStorage();
      const saved = saveToSlot(storage, slotId, gameState, 'Manual Save');
      refreshSaveMetadata();
      showToast(saved
        ? `Saved to ${SAVE_SLOT_LABELS[slotId]}`
        : `Could not save to ${SAVE_SLOT_LABELS[slotId]}. Check browser storage and try again.`);
    },
    [gameState, refreshSaveMetadata, showToast]
  );

  const handleLoadSlot = useCallback(
    (slotId: SaveSlotId) => {
      const storage = getBrowserStorage();
      const loaded = loadFromSlot(storage, slotId);
      if (!loaded) return;
      soundFx.playTravel();
      soundFx.startAmbientMusic();
      setMusicEnabled(true);
      setActiveDialogueId(null);
      setDialogueBanner(null);
      setPhoneOpen(false);
      setGameState({
        ...loaded.state,
        currentScreen:
          loaded.state.currentScreen === 'scene' ? 'scene' : 'map',
      });
      showToast(`Loaded ${SAVE_SLOT_LABELS[slotId]}`);
    },
    [showToast]
  );

  const handleDeleteSlot = useCallback(
    (slotId: SaveSlotId) => {
      const storage = getBrowserStorage();
      deleteSaveSlot(storage, slotId);
      refreshSaveMetadata();
      soundFx.playTap();
    },
    [refreshSaveMetadata]
  );

  const handleBuyOrUpgradeBusiness = useCallback(
    (businessId: BusinessId) => {
      const result = purchaseOrUpgradeBusiness(gameState, businessId);
      if (!result.ok) {
        soundFx.playTap();
        showToast(result.message);
        return;
      }
      soundFx.playSuccess();
      setGameState(result.nextState);
      showToast(performAutosave(result.nextState, result.message)
        ? `${result.message} · Autosaved`
        : `${result.message} · Autosave failed. Use a manual save.`);
    },
    [gameState, performAutosave, showToast]
  );

  const handleSelectLocation = useCallback(
    async (locationId: LocationId) => {
      if (locationLoadLock.current) return;
      if (
        gameState.timeOfDay === 'night' &&
        NIGHT_CLOSED_LOCATIONS.includes(locationId)
      ) {
        soundFx.playTap();
        showToast(`It is late at ${LOCATIONS[locationId].name} · Come back tomorrow`);
        return;
      }
      soundFx.playTravel();
      setActiveDialogueId(null);
      locationLoadLock.current = true;
      setIsLoadingLocation(true);
      try {
        const src = LOCATION_IMAGES[locationId];
        const loadedAttempt = await preloadImageWithRetry(src, 0);
        if (loadedAttempt === null) {
          showToast('This scene could not be loaded. Check available storage and tap the location to retry.');
          return;
        }

        // A retry may have succeeded through a cache-busted URL. Pass that same
        // URL variant to SafeImage so it reuses the decoded browser cache entry.
        setBackgroundRefresh({ src, key: 0, retrySeed: loadedAttempt });
        runScreenTransition((prev) => travelToLocation(prev, locationId));
      } finally {
        locationLoadLock.current = false;
        setIsLoadingLocation(false);
      }
    },
    [gameState.timeOfDay, runScreenTransition, showToast]
  );

  const handleReturnToMap = useCallback(() => {
    soundFx.playTap();
    setActiveDialogueId(null);
    setDialogueBanner(null);
    runScreenTransition((prev) => returnToCityMap(prev));
  }, [runScreenTransition]);

  const handleReturnToTitle = useCallback(() => {
    soundFx.playTap();
    setPhoneOpen(false);
    setGuideOpen(false);
    setCreditsOpen(false);
    setActiveDialogueId(null);
    setDialogueBanner(null);
    const nextState = { ...gameState, currentScreen: 'title' as const };
    setGameState(nextState);
    if (!performAutosave(nextState, 'Returned to title')) {
      showToast('Autosave failed. Use a manual save before leaving the game.');
    }
  }, [gameState, performAutosave, showToast]);

  const handleAdvanceTime = useCallback(() => {
    if (timeAdvanceLock.current) return;
    soundFx.playTap();
    if (gameState.timeOfDay === 'night') {
      showToast('Night stays until you sleep · Rest & Sleep at Your Apartment for Morning');
      return;
    }
    timeAdvanceLock.current = true;
    setIsAdvancingTime(true);

    // Confirm the image actually rendered by the scene. Only cache-bust/retry
    // when the visible image is missing, so normal Wait clicks reuse the bitmap.
    const sceneImage = gameState.currentScreen === 'map'
      ? CITY_MAP_IMAGE
      : LOCATION_IMAGES[gameState.currentLocation];
    const visibleBackground = document.querySelector<HTMLImageElement>(
      'img[data-game-background="true"]'
    );
    const visibleBackgroundReady = Boolean(
      visibleBackground?.complete && visibleBackground.naturalWidth > 0
    );
    const refreshKey = backgroundRefresh?.src === sceneImage
      ? backgroundRefresh.key + 1
      : 1;
    const minimumTransition = new Promise<void>((resolve) => window.setTimeout(resolve, 450));
    const visibleBackgroundSrc = visibleBackground?.currentSrc || visibleBackground?.src;
    const imageReady = visibleBackgroundReady && visibleBackgroundSrc
      ? preloadImage(visibleBackgroundSrc).then(() => 0).catch(() => null)
      : preloadImageWithRetry(sceneImage, refreshKey);

    void Promise.all([minimumTransition, imageReady]).then(([, retrySeed]) => {
      if (retrySeed === null) {
        timeAdvanceLock.current = false;
        setIsAdvancingTime(false);
        showToast('The background is still loading · Tap Wait to retry');
        return;
      }

      // Briefly cover the scene before applying the new lighting/weather state.
      setIsTimeBlackout(true);
      window.setTimeout(() => {
        const nextState = advanceTimeState(gameState, 1);
        if (!visibleBackgroundReady) {
          setBackgroundRefresh({ src: sceneImage, key: refreshKey, retrySeed });
        }
        setGameState(nextState);
        if (nextState.weather !== gameState.weather) {
          showToast(
            `${TIME_META[nextState.timeOfDay].label} · Weather changed to ${WEATHER_META[nextState.weather].label}`
          );
        } else {
          showToast(
            `${TIME_META[nextState.timeOfDay].label} · Dynamic NPC routines updated`
          );
        }
        window.setTimeout(() => setIsTimeBlackout(false), 240);
        window.setTimeout(() => {
          timeAdvanceLock.current = false;
          setIsAdvancingTime(false);
        }, 450);
      }, 350);
    });
  }, [backgroundRefresh, gameState, showToast]);

  const openDialogueNode = useCallback((nodeId: string) => {
    const node = DIALOGUE_NODES[nodeId];
    if (!node) return;
    soundFx.playTap();
    if (node.effectOnEnter) {
      setGameState((prev) => applyStateEffect(prev, node.effectOnEnter));
    }
    setDialogueBanner(null);
    setActiveDialogueId(nodeId);
  }, []);

  const handleTalkToNpc = useCallback(
    (npcId: NpcId) => {
      openDialogueNode(`npc_${npcId}_start`);
    },
    [openDialogueNode]
  );

  const handleInteractObject = useCallback(
    (hotspot: SceneObjectHotspot) => {
      if (
        gameState.currentScreen !== 'scene' ||
        !isLocationOpen(gameState.currentLocation, gameState.timeOfDay)
      ) {
        showToast('This location is closed right now. Come back during its opening hours.');
        return;
      }
      openDialogueNode(hotspot.dialogueStartNodeId);
    },
    [gameState.currentLocation, gameState.currentScreen, gameState.timeOfDay, openDialogueNode, showToast]
  );

  const handleSelectChoice = useCallback(
    (choice: DialogueChoice) => {
      const activeNode = activeDialogueId ? DIALOGUE_NODES[activeDialogueId] : undefined;
      if (
        activeNode?.id.startsWith('obj_') &&
        !isLocationOpen(gameState.currentLocation, gameState.timeOfDay)
      ) {
        setActiveDialogueId(null);
        setDialogueBanner(null);
        showToast('This location has closed. The activity was not completed.');
        return;
      }
      const availability = canSelectChoice(gameState, choice.condition);
      if (!availability.allowed) {
        showToast(availability.reason ?? 'This choice is no longer available.');
        return;
      }
      const effectAvailability = canApplyChoiceEffect(gameState, choice.effect);
      if (!effectAvailability.allowed) {
        showToast(effectAvailability.reason ?? 'This action is no longer available.');
        return;
      }
      const effect = choice.effect;
      if (
        effect?.unlockLocations?.length ||
        effect?.restUntilMorning ||
        effect?.autosaveReason
      ) {
        soundFx.playSuccess();
      } else {
        soundFx.playTap();
      }

      const summary = summarizeEffect(effect);
      const shouldAutosave = Boolean(
        effect?.restUntilMorning ||
          effect?.autosaveReason ||
          effect?.unlockLocations?.length ||
          (effect?.questUpdates &&
            Object.values(effect.questUpdates).includes('completed')) ||
          (effect?.addItems && effect.addItems.length > 0)
      );

      const autosaveReason =
        effect?.autosaveReason ||
        (effect?.restUntilMorning
          ? 'Rested until morning'
          : effect?.unlockLocations?.length
          ? `Unlocked ${LOCATIONS[effect.unlockLocations[0]]?.name ?? 'district'}`
          : effect?.questUpdates &&
            Object.values(effect.questUpdates).includes('completed')
          ? 'Completed story milestone'
          : 'Major milestone');

      let next = applyStateEffect(gameState, effect);
      if (choice.nextNodeId && DIALOGUE_NODES[choice.nextNodeId]?.effectOnEnter) {
        next = applyStateEffect(next, DIALOGUE_NODES[choice.nextNodeId].effectOnEnter);
      }
      setGameState(next);
      const autosaved = shouldAutosave ? performAutosave(next, autosaveReason) : false;

      if (choice.nextNodeId && DIALOGUE_NODES[choice.nextNodeId]) {
        setDialogueBanner(
          shouldAutosave && autosaved && summary
            ? `${summary} · Autosaved`
            : shouldAutosave && !autosaved
            ? 'Autosave failed. Use a manual save and check browser storage.'
            : shouldAutosave
            ? 'Progress autosaved'
            : summary
        );
        setActiveDialogueId(choice.nextNodeId);
      } else {
        setActiveDialogueId(null);
        setDialogueBanner(null);
        const toastMsg =
          shouldAutosave && autosaved && summary
            ? `${summary} · Autosaved`
            : shouldAutosave && !autosaved
            ? `${autosaveReason} · Autosave failed. Use a manual save.`
            : shouldAutosave
            ? `${autosaveReason} · Autosaved`
            : summary;
        if (toastMsg) {
          showToast(toastMsg);
        }
      }
    },
    [activeDialogueId, gameState, performAutosave, showToast]
  );

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      soundFx.setMuted(next);
      if (next) {
        setMusicEnabled(false);
      }
      return next;
    });
  }, []);

  const handleToggleMusic = useCallback(() => {
    setMusicEnabled((prev) => {
      const next = !prev;
      if (next) {
        if (muted) {
          soundFx.setMuted(false);
          setMuted(false);
        }
        soundFx.startAmbientMusic();
      } else {
        soundFx.stopAmbientMusic();
      }
      return next;
    });
  }, [muted]);

  if (currentBackgroundUrl && resolvedBackgroundUrl !== currentBackgroundUrl) {
    return <LoadingScreen />;
  }

  if (gameState.currentScreen === 'title') {
    return (
      <>
        <TitleScreen
          mostRecentSave={mostRecentSave}
          saveSlots={saveSlots}
          isGuideOpen={guideOpen || creditsOpen}
          onContinueMostRecent={handleContinueMostRecent}
          onNewGame={handleNewGame}
          onOpenGuide={() => {
            soundFx.playTap();
            setGuideOpen(true);
          }}
          onOpenCredits={() => {
            soundFx.playTap();
            setCreditsOpen(true);
          }}
          onLoadSlot={handleLoadSlot}
          onDeleteSlot={handleDeleteSlot}
        />
        {guideOpen && (
          <Suspense fallback={<LoadingScreen />}>
            <GameGuideModal
              state={gameState}
              onClose={() => {
                soundFx.playTap();
                setGuideOpen(false);
              }}
            />
          </Suspense>
        )}
        {creditsOpen && <CreditsPage onClose={() => { soundFx.playTap(); setCreditsOpen(false); }} />}
      </>
    );
  }

  if (gameState.currentScreen === 'prologue') {
    return (
      <Suspense fallback={<LoadingScreen />}>
        <PrologueCutscene
          onSelectOrigin={handleSelectOrigin}
          onSkipPrologue={handleSkipPrologue}
        />
      </Suspense>
    );
  }

  const activeDialogueNode = activeDialogueId
    ? DIALOGUE_NODES[activeDialogueId]
    : null;
  const activeBackgroundSrc = gameState.currentScreen === 'map'
    ? CITY_MAP_IMAGE
    : LOCATION_IMAGES[gameState.currentLocation];
  const activeBackgroundRefresh = backgroundRefresh?.src === activeBackgroundSrc
    ? backgroundRefresh
    : null;

  return (
    <Suspense fallback={<LoadingScreen />}>
      <div data-current-screen={gameState.currentScreen} data-dialogue-open={activeDialogueNode ? 'true' : 'false'} style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)', paddingLeft: 'env(safe-area-inset-left)', paddingRight: 'env(safe-area-inset-right)' }} className="baycrest-app h-dvh w-full max-w-full overflow-hidden flex flex-col bg-slate-950 text-slate-50 select-none">
      <GameHud
        state={gameState}
        muted={muted}
        musicEnabled={musicEnabled}
        onReturnToMap={handleReturnToMap}
        onReturnToTitle={handleReturnToTitle}
        onAdvanceTime={handleAdvanceTime}
        isTimeAdvancing={isAdvancingTime}
        onOpenGuide={() => {
          soundFx.playTap();
          setGuideOpen(true);
        }}
        onOpenPhone={() => {
          soundFx.playTap();
          refreshSaveMetadata();
          setPhoneTab('save');
          setPhoneOpen(true);
        }}
        onToggleMute={handleToggleMute}
        onToggleMusic={handleToggleMusic}
      />

      {/* Smooth Scene Transition Wrapper */}
      <main
        aria-busy={isAdvancingTime || isLoadingLocation}
          className={`relative flex-1 flex flex-col overflow-hidden transition-all duration-150 ease-out ${
          isAdvancingTime || isLoadingLocation ? 'pointer-events-none' : ''
        } ${
          isTransitioning ? 'opacity-0 scale-[0.985]' : 'opacity-100 scale-100'
        }`}
      >
        {gameState.currentScreen === 'map' ? (
        <CityMap
          state={gameState}
          onSelectLocation={handleSelectLocation}
          backgroundReloadKey={activeBackgroundRefresh?.key ?? 0}
          backgroundRetrySeed={activeBackgroundRefresh?.retrySeed ?? 0}
        />
        ) : (
          <LocationScene
            state={gameState}
            activeSpeakerNpcId={activeDialogueNode?.speakerNpcId}
            onTalkToNpc={handleTalkToNpc}
            onInteractObject={handleInteractObject}
            backgroundReloadKey={activeBackgroundRefresh?.key ?? 0}
            backgroundRetrySeed={activeBackgroundRefresh?.retrySeed ?? 0}
          />
        )}

        {isLoadingLocation && (
          <div role="status" className="absolute inset-0 z-30 grid place-items-center bg-slate-950/75 text-sm font-medium text-amber-200">
            Loading scene…
          </div>
        )}

        {/* Lightweight Action Result Toast */}
        {sceneToast && !activeDialogueNode && !phoneOpen && !guideOpen && (
          <div
            role="status"
            aria-live="polite"
            className="pointer-events-none fixed bottom-[max(5rem,calc(env(safe-area-inset-bottom)+4.5rem))] left-1/2 -translate-x-1/2 z-30 w-[calc(100%-2rem)] max-w-md px-4 py-2 rounded-xl bg-slate-950/95 border border-amber-400/50 text-amber-200 text-xs sm:text-sm font-medium shadow-2xl text-center break-words"
          >
            {sceneToast}
          </div>
        )}
      </main>

      {/* Visual Novel Dialogue Overlay */}
      {activeDialogueNode && (
        <Suspense fallback={null}>
          <DialogueModal
            node={activeDialogueNode}
            state={gameState}
            feedbackBanner={dialogueBanner}
            onSelectChoice={handleSelectChoice}
            onClose={() => {
              soundFx.playTap();
              setActiveDialogueId(null);
              setDialogueBanner(null);
            }}
          />
        </Suspense>
      )}

      {/* In-Game Smartphone Overlay (Save/Load, Ventures, Stories, Routines, Profile) */}
      {phoneOpen && (
        <Suspense fallback={<LoadingScreen />}>
          <SmartphoneModal
            state={gameState}
            saveSlots={saveSlots}
            initialTab={phoneTab}
            musicEnabled={musicEnabled}
            muted={muted}
            onClose={() => {
              soundFx.playTap();
              setPhoneOpen(false);
            }}
            onOpenGuide={() => {
              soundFx.playTap();
              setPhoneOpen(false);
              setGuideOpen(true);
            }}
            onToggleMusic={handleToggleMusic}
            onSaveSlot={handleSaveSlot}
            onLoadSlot={handleLoadSlot}
            onDeleteSlot={handleDeleteSlot}
            onBuyOrUpgradeBusiness={handleBuyOrUpgradeBusiness}
            onResetGame={handleNewGame}
          />
        </Suspense>
      )}

      {/* Game Guide & Content Encyclopedia Overlay */}
      {guideOpen && (
        <Suspense fallback={<LoadingScreen />}>
          <GameGuideModal
            state={gameState}
            onClose={() => {
              soundFx.playTap();
              setGuideOpen(false);
            }}
          />
        </Suspense>
      )}
      <div
        aria-hidden="true"
        className={`fixed inset-0 z-[100] grid place-items-center bg-black transition-opacity duration-200 ${
          isTimeBlackout ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <span className="text-xs font-medium tracking-wide text-slate-400">Time passing…</span>
      </div>
      </div>
    </Suspense>
  );
}
