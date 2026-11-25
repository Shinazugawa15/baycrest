import { useCallback, useEffect, useState } from 'react';
import { CityMap } from './components/CityMap';
import { DialogueModal } from './components/DialogueModal';
import { GameGuideModal } from './components/GameGuideModal';
import { GameHud } from './components/GameHud';
import { LocationScene } from './components/LocationScene';
import { PrologueCutscene } from './components/PrologueCutscene';
import { PhoneAppTab, SmartphoneModal } from './components/SmartphoneModal';
import { TitleScreen } from './components/TitleScreen';
import { DIALOGUE_NODES } from './game/dialogues';
import {
  advanceTimeState,
  applyPrologueOrigin,
  applyStateEffect,
  createInitialGameState,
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
  const [muted, setMuted] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [sceneToast, setSceneToast] = useState<string | null>(null);

  const refreshSaveMetadata = useCallback(() => {
    const storage = getBrowserStorage();
    setSaveSlots(listSaveSlots(storage));
    setMostRecentSave(getMostRecentSaveSlot(storage));
  }, []);

  const performAutosave = useCallback(
    (nextState: GameState, reason: string) => {
      const storage = getBrowserStorage();
      saveToSlot(storage, 'autosave', nextState, reason);
      refreshSaveMetadata();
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

  const showToast = useCallback((msg: string | null) => {
    if (!msg) return;
    setSceneToast(msg);
    window.setTimeout(() => {
      setSceneToast((prev) => (prev === msg ? null : prev));
    }, 3400);
  }, []);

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
      setGameState((prev) => {
        const next = applyPrologueOrigin(prev, originId);
        performAutosave(next, 'Completed Story Prologue');
        return next;
      });
      showToast('Journey begun · Progress autosaved');
    },
    [performAutosave, showToast]
  );

  const handleSkipPrologue = useCallback(() => {
    soundFx.playTravel();
    setGameState((prev) => {
      const next: GameState = {
        ...prev,
        currentScreen: 'map',
      };
      performAutosave(next, 'Entered Baycrest');
      return next;
    });
  }, [performAutosave]);

  const handleSaveSlot = useCallback(
    (slotId: SaveSlotId) => {
      soundFx.playSuccess();
      const storage = getBrowserStorage();
      saveToSlot(storage, slotId, gameState, 'Manual Save');
      refreshSaveMetadata();
      showToast(`Saved to ${SAVE_SLOT_LABELS[slotId]}`);
    },
    [gameState, refreshSaveMetadata, showToast]
  );

  const handleLoadSlot = useCallback(
    (slotId: SaveSlotId) => {
      const storage = getBrowserStorage();
      const loaded = loadFromSlot(storage, slotId);
      if (!loaded) return;
      soundFx.playTravel();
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
      performAutosave(result.nextState, result.message);
      showToast(`${result.message} · Autosaved`);
    },
    [gameState, performAutosave, showToast]
  );

  const handleSelectLocation = useCallback(
    (locationId: LocationId) => {
      soundFx.playTravel();
      setActiveDialogueId(null);
      runScreenTransition((prev) => travelToLocation(prev, locationId));
    },
    [runScreenTransition]
  );

  const handleReturnToMap = useCallback(() => {
    soundFx.playTap();
    setActiveDialogueId(null);
    setDialogueBanner(null);
    runScreenTransition((prev) => returnToCityMap(prev));
  }, [runScreenTransition]);

  const handleAdvanceTime = useCallback(() => {
    soundFx.playTap();
    if (gameState.timeOfDay === 'night') {
      showToast('Night stays until you sleep · Rest & Sleep at Your Apartment for Morning');
      return;
    }
    const nextState = advanceTimeState(gameState, 1);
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
  }, [gameState, showToast]);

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
      openDialogueNode(hotspot.dialogueStartNodeId);
    },
    [openDialogueNode]
  );

  const handleSelectChoice = useCallback(
    (choice: DialogueChoice) => {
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

      setGameState((prev) => {
        let next = applyStateEffect(prev, effect);
        if (choice.nextNodeId && DIALOGUE_NODES[choice.nextNodeId]?.effectOnEnter) {
          next = applyStateEffect(next, DIALOGUE_NODES[choice.nextNodeId].effectOnEnter);
        }
        if (shouldAutosave) {
          performAutosave(next, autosaveReason);
        }
        return next;
      });

      if (choice.nextNodeId && DIALOGUE_NODES[choice.nextNodeId]) {
        setDialogueBanner(
          shouldAutosave && summary
            ? `${summary} · Autosaved`
            : shouldAutosave
            ? 'Progress autosaved'
            : summary
        );
        setActiveDialogueId(choice.nextNodeId);
      } else {
        setActiveDialogueId(null);
        setDialogueBanner(null);
        const toastMsg =
          shouldAutosave && summary
            ? `${summary} · Autosaved`
            : shouldAutosave
            ? `${autosaveReason} · Autosaved`
            : summary;
        if (toastMsg) {
          showToast(toastMsg);
        }
      }
    },
    [performAutosave, showToast]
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

  if (gameState.currentScreen === 'title') {
    return (
      <>
        <TitleScreen
          mostRecentSave={mostRecentSave}
          saveSlots={saveSlots}
          isGuideOpen={guideOpen}
          onContinueMostRecent={handleContinueMostRecent}
          onNewGame={handleNewGame}
          onOpenGuide={() => {
            soundFx.playTap();
            setGuideOpen(true);
          }}
          onLoadSlot={handleLoadSlot}
          onDeleteSlot={handleDeleteSlot}
        />
        {guideOpen && (
          <GameGuideModal
            state={gameState}
            onClose={() => {
              soundFx.playTap();
              setGuideOpen(false);
            }}
          />
        )}
      </>
    );
  }

  if (gameState.currentScreen === 'prologue') {
    return (
      <PrologueCutscene
        onSelectOrigin={handleSelectOrigin}
        onSkipPrologue={handleSkipPrologue}
      />
    );
  }

  const activeDialogueNode = activeDialogueId
    ? DIALOGUE_NODES[activeDialogueId]
    : null;

  return (
    <div className="h-dvh w-screen overflow-hidden flex flex-col bg-slate-950 text-slate-50 select-none">
      <GameHud
        state={gameState}
        muted={muted}
        musicEnabled={musicEnabled}
        onReturnToMap={handleReturnToMap}
        onAdvanceTime={handleAdvanceTime}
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
        className={`relative flex-1 flex flex-col overflow-hidden transition-all duration-150 ease-out ${
          isTransitioning ? 'opacity-0 scale-[0.985]' : 'opacity-100 scale-100'
        }`}
      >
        {gameState.currentScreen === 'map' ? (
          <CityMap state={gameState} onSelectLocation={handleSelectLocation} />
        ) : (
          <LocationScene
            state={gameState}
            onTalkToNpc={handleTalkToNpc}
            onInteractObject={handleInteractObject}
          />
        )}

        {/* Lightweight Action Result Toast */}
        {sceneToast && !activeDialogueNode && !phoneOpen && !guideOpen && (
          <div
            role="status"
            aria-live="polite"
            className="pointer-events-none fixed bottom-20 left-1/2 -translate-x-1/2 z-30 px-4 py-2 rounded-xl bg-slate-950/95 border border-amber-400/50 text-amber-200 text-xs sm:text-sm font-medium shadow-2xl whitespace-nowrap"
          >
            {sceneToast}
          </div>
        )}
      </main>

      {/* Visual Novel Dialogue Overlay */}
      {activeDialogueNode && (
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
      )}

      {/* In-Game Smartphone Overlay (Save/Load, Ventures, Stories, Routines, Profile) */}
      {phoneOpen && (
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
      )}

      {/* Game Guide & Content Encyclopedia Overlay */}
      {guideOpen && (
        <GameGuideModal
          state={gameState}
          onClose={() => {
            soundFx.playTap();
            setGuideOpen(false);
          }}
        />
      )}
    </div>
  );
}
