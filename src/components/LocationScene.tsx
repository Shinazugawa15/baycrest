import React, { useEffect, useRef, useState } from 'react';
import {
  BedDouble,
  Briefcase,
  ClipboardList,
  Clock,
  Cloud,
  CloudRain,
  Coffee,
  Compass,
  Disc,
  Dumbbell,
  Laptop,
  MessageCircle,
  Monitor,
  ShoppingBag,
  Sparkles,
  Sun,
  Telescope,
  Utensils,
  Vault,
} from 'lucide-react';
import { LOCATION_IMAGES } from '../game/assets';
import {
  getNpcsAtLocation,
  getPlayerTitle,
  getVisibleHotspots,
  getWeekdayForDay,
  isLocationOpen,
  normalizeWeather,
  resolveNpcRoutine,
} from '../game/engine';
import { GameState, NpcId, SceneObjectHotspot, WeatherType } from '../game/types';
import { LOCATIONS, NPCS, TIME_META, WEATHER_META, WORLD_EVENTS } from '../game/worldData';
import { AnimatedSceneActor } from './AnimatedSceneActor';
import { SafeImage } from './SafeImage';
import { WeatherOverlay } from './WeatherOverlay';

interface LocationSceneProps {
  state: GameState;
  activeSpeakerNpcId?: NpcId;
  onTalkToNpc: (npcId: NpcId) => void;
  onInteractObject: (hotspot: SceneObjectHotspot) => void;
  backgroundReloadKey: number;
  backgroundRetrySeed: number;
}

const SCENE_ART_WIDTH = 1376;
const SCENE_ART_HEIGHT = 768;

function mapArtPointToViewport(
  point: { xPercent: number; yPercent: number },
  viewport: { width: number; height: number }
) {
  if (viewport.width <= 0 || viewport.height <= 0) return point;

  const scale = Math.max(
    viewport.width / SCENE_ART_WIDTH,
    viewport.height / SCENE_ART_HEIGHT
  );
  const renderedWidth = SCENE_ART_WIDTH * scale;
  const renderedHeight = SCENE_ART_HEIGHT * scale;
  const cropX = (renderedWidth - viewport.width) / 2;
  const cropY = (renderedHeight - viewport.height) / 2;

  return {
    xPercent: ((point.xPercent / 100 * renderedWidth - cropX) / viewport.width) * 100,
    yPercent: ((point.yPercent / 100 * renderedHeight - cropY) / viewport.height) * 100,
  };
}

function distributeNpcAnchors(
  anchors: Array<{ xPercent: number; yPercent: number }>,
  npcCount: number
) {
  if (npcCount <= 0) return [];
  if (anchors.length <= npcCount) return anchors.slice(0, npcCount);
  if (npcCount === 1) return [anchors[Math.floor((anchors.length - 1) / 2)]];

  return Array.from({ length: npcCount }, (_, index) => {
    const anchorIndex = Math.round(index * (anchors.length - 1) / (npcCount - 1));
    return anchors[anchorIndex];
  });
}

function getHotspotIcon(icon: SceneObjectHotspot['icon']) {
  switch (icon) {
    case 'bed':
      return BedDouble;
    case 'laptop':
      return Laptop;
    case 'coffee':
      return Coffee;
    case 'board':
      return ClipboardList;
    case 'fountain':
      return Sparkles;
    case 'weights':
      return Dumbbell;
    case 'vault':
      return Vault;
    case 'shop':
      return ShoppingBag;
    case 'menu':
      return Utensils;
    case 'desk':
      return Monitor;
    case 'vinyl':
      return Disc;
    case 'telescope':
      return Telescope;
    case 'briefcase':
      return Briefcase;
    default:
      return Compass;
  }
}

function getSceneWeatherIcon(weather: WeatherType) {
  switch (weather) {
    case 'sunny':
      return Sun;
    case 'cloudy':
      return Cloud;
    case 'rainy':
      return CloudRain;
  }
}

export const LocationScene: React.FC<LocationSceneProps> = ({
  state,
  activeSpeakerNpcId,
  onTalkToNpc,
  onInteractObject,
  backgroundReloadKey,
  backgroundRetrySeed,
}) => {
  const artLayerRef = useRef<HTMLDivElement | null>(null);
  const [sceneViewport, setSceneViewport] = useState({ width: 0, height: 0 });
  const location = LOCATIONS[state.currentLocation];
  const npcsHere = getNpcsAtLocation(state.currentLocation, state);
  const visibleNpcIds = activeSpeakerNpcId && !npcsHere.includes(activeSpeakerNpcId)
    ? [...npcsHere, activeSpeakerNpcId]
    : npcsHere;
  const hotspots = getVisibleHotspots(state.currentLocation, state);
  const timeInfo = TIME_META[state.timeOfDay];
  const weather = normalizeWeather(state.weather);
  const weatherInfo = WEATHER_META[weather];
  const WeatherIcon = getSceneWeatherIcon(weather);
  const weekday = getWeekdayForDay(state.day);
  const openNow = isLocationOpen(state.currentLocation, state.timeOfDay);
  const bgSrc = LOCATION_IMAGES[state.currentLocation];
  const playerTitle = getPlayerTitle(state.stats.level);
  const worldEvent = WORLD_EVENTS.find(
    (e) => e.id === state.activeWorldEventId && e.locationId === state.currentLocation
  );
  const npcAnchors = distributeNpcAnchors(location.npcPositions, visibleNpcIds.length);

  useEffect(() => {
    const element = artLayerRef.current;
    if (!element || typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return;
      const { width, height } = entry.contentRect;
      setSceneViewport((current) =>
        current.width === width && current.height === height
          ? current
          : { width, height }
      );
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [state.currentLocation]);

  return (
    <section
      data-location-scene="true"
      className="relative flex-1 min-h-0 min-w-0 w-full grid grid-rows-[auto_auto_auto_minmax(0,1fr)] max-lg:landscape:grid-rows-[auto_auto_minmax(0,1fr)_auto] lg:grid-rows-[minmax(0,1fr)_auto] overflow-hidden bg-slate-950"
      aria-label={`${location.name} Scene`}
    >
      {/* Mobile & Tablet Compact Stats Strip (< lg) */}
      <div className="lg:hidden grid grid-cols-[minmax(0,1fr)_auto_auto_auto] items-center justify-between gap-1.5 px-2.5 py-1.5 bg-slate-900 border-b border-slate-800 text-[11px] font-mono-tabular">
        <span className="text-slate-200 font-semibold truncate">
          {weekday} · {weatherInfo.label}
        </span>
        <span className="text-emerald-300 font-semibold">${state.stats.money}</span>
        <span className="text-sky-300 font-semibold">
          E {state.stats.energy}/{state.stats.maxEnergy}
        </span>
        <span className="text-amber-300 font-semibold">
          Lvl {state.stats.level} · R{state.stats.reputation}
        </span>
      </div>

      {/* Mobile & Tablet Location Title Strip (< lg, prevents scene overlap) */}
      <div className="lg:hidden grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-3 py-1 bg-slate-950 border-b border-slate-800/80 text-[11px]">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="font-display font-bold text-white truncate">
            {location.name}
          </span>
          <span className="text-slate-500 hidden sm:inline" aria-hidden="true">
            ·
          </span>
          <span className="text-amber-300 truncate hidden sm:inline">
            {location.district}
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0 text-slate-300">
          {worldEvent && (
            <span className="hidden sm:flex items-center gap-1 text-amber-200 font-medium">
              <Sparkles className="w-3 h-3 shrink-0" />
              <span className="truncate max-w-[170px]">{worldEvent.title}</span>
            </span>
          )}
          <span className="flex items-center gap-1 whitespace-nowrap">
            <Clock className="w-3 h-3 text-sky-300 shrink-0" />
            <span>{openNow ? 'Open' : 'After Hours'}</span>
          </span>
        </div>
      </div>

      {/* Main 2D Scene Stage */}
      <div
        data-scene-weather={weather}
        className="relative w-full h-full min-h-0 min-w-0 max-lg:portrait:h-auto max-lg:portrait:aspect-[16/10] max-lg:portrait:max-h-[44dvh] overflow-hidden bg-slate-950 grid place-items-center"
      >
        <div ref={artLayerRef} className="location-scene-art-layer relative w-full h-full max-w-[1600px] overflow-hidden">
          <div key={state.currentLocation} className="w-full h-full">
            <SafeImage
              src={bgSrc}
              isBackground
              reloadKey={backgroundReloadKey}
              retrySeed={backgroundRetrySeed}
              alt={`${location.name} 2D scene`}
              className={`w-full h-full object-cover select-none transition-all duration-500 ${weatherInfo.sceneFilterClass}`}
              fallbackLabel={location.name}
            />
          </div>

          {/* Time-of-day & Weather Lighting Overlays */}
          <div
            className={`absolute inset-0 bg-gradient-to-b ${timeInfo.tintClass} pointer-events-none transition-colors duration-500`}
          />
          <div
            className={`absolute inset-0 bg-gradient-to-b ${weatherInfo.overlayTint} pointer-events-none transition-colors duration-500`}
          />
          <WeatherOverlay
            weather={weather}
            isOutdoor={Boolean(location.isOutdoor)}
            variant="scene"
          />

          {/* Desktop Scene Caption Banner (Hidden < lg so mobile/tablet scenes stay unobstructed) */}
          <div className="hidden lg:block absolute top-3 left-3 xl:top-5 xl:left-5 z-10 max-w-[270px] xl:max-w-sm bg-slate-950/88 border border-slate-700/80 rounded-xl px-3 py-2 xl:px-3.5 xl:py-2.5 shadow-lg pointer-events-none">
            <div className="text-[11px] font-medium text-amber-300 flex items-center gap-1.5 flex-wrap">
              <span>
                {location.district} · {location.category}
              </span>
            </div>
            <h1 className="font-display font-bold text-base xl:text-lg text-white leading-tight mt-0.5">
              {location.name}
            </h1>
            <div className="flex items-center gap-2 text-[11px] text-slate-300 mt-1 flex-wrap">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3 text-sky-300 shrink-0" />
                <span>
                  {openNow ? 'Open Now' : 'After Hours'} ({location.hoursLabel})
                </span>
              </span>
              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>
              <span className="flex items-center gap-1 text-slate-200 font-medium">
                <WeatherIcon className="w-3 h-3 text-amber-300 shrink-0" />
                <span>{weatherInfo.label}</span>
              </span>
            </div>
            {worldEvent && (
              <div className="mt-1 flex items-center gap-1 text-[11px] text-amber-200 font-medium">
                <Sparkles className="w-3 h-3 shrink-0" />
                <span>{worldEvent.title}</span>
              </div>
            )}
            <div className="text-[11px] text-slate-400 mt-1">
              Exploring · Lvl {state.stats.level} ({playerTitle})
            </div>
          </div>

          {/* Interactive Object & Activity Hotspots */}
          {hotspots.map((spot) => {
            const Icon = getHotspotIcon(spot.icon);
            const isImportant =
              spot.importantFlag !== undefined && !state.flags[spot.importantFlag];
            const screenPoint = mapArtPointToViewport(spot, sceneViewport);

            return (
              <button
                key={spot.id}
                type="button"
                onClick={() => onInteractObject(spot)}
                aria-label={`${spot.label}: ${spot.sublabel}`}
                style={{
                  left: `clamp(8%, ${screenPoint.xPercent}%, 92%)`,
                  top: `clamp(12%, ${screenPoint.yPercent}%, 86%)`,
                  zIndex: 100 + Math.round(screenPoint.yPercent),
                }}
                className="group absolute -translate-x-1/2 -translate-y-1/2 min-h-[48px] min-w-[48px] flex flex-col items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-300"
              >
                <div className="relative flex items-center justify-center">
                  {isImportant && (
                    <span
                      className="absolute inset-0 rounded-full border-2 border-amber-300 animate-hotspot-ring pointer-events-none"
                      aria-hidden="true"
                    />
                  )}
                  <span
                    className={`w-9 h-9 lg:w-11 lg:h-11 rounded-full border-2 flex items-center justify-center shadow-lg transition-transform duration-150 group-hover:scale-110 group-active:scale-95 ${
                      isImportant
                        ? 'bg-amber-400 border-white text-slate-950'
                        : 'bg-slate-950/90 border-amber-300/80 text-amber-300'
                    }`}
                  >
                    <Icon className="w-4 h-4 lg:w-5 lg:h-5" />
                  </span>
                </div>
                <span data-mobile-hide-label="true" className="mt-0.5 lg:mt-1 px-2 py-0.5 rounded-md lg:rounded-lg bg-slate-950/90 border border-slate-700/80 text-[10px] lg:text-[11px] font-semibold text-white whitespace-nowrap shadow">
                  {spot.label}
                </span>
              </button>
            );
          })}

          {/* Animated NPCs Currently Present in Scene */}
          {visibleNpcIds.map((npcId, index) => {
            const npc = NPCS[npcId];
            const routine = resolveNpcRoutine(npcId, state);
            const artPoint = npcAnchors[index] ?? {
              xPercent: 20 + index * 12,
              yPercent: 78,
            };
            const pos = mapArtPointToViewport(artPoint, sceneViewport);
            const depthScale = Math.min(
              1.08,
              Math.max(0.72, 0.72 + ((artPoint.yPercent - 58) / 30) * 0.36)
            );
            const hasHook =
              (npcId === 'maya' && !state.flags['maya_pitch_helped']) ||
              (npcId === 'chloe' && !state.flags['boardwalk_unlocked']) ||
              (npcId === 'marco' && !state.flags['marco_herbs_delivered']) ||
              (npcId === 'leo' && !state.flags['leo_challenge_done']) ||
              ((npcId === 'victoria' || npcId === 'arthur') &&
                !state.flags['rooftop_unlocked'] &&
                state.stats.reputation >= 20);

            return (
              <AnimatedSceneActor
                key={npcId}
                npc={npc}
                routine={routine}
                hasQuestHook={hasHook}
                isSpeaking={activeSpeakerNpcId === npcId}
                isDialogueOpen={Boolean(activeSpeakerNpcId)}
                xPercent={pos.xPercent}
                yPercent={pos.yPercent}
                depthScale={depthScale}
                onTalk={() => onTalkToNpc(npcId)}
              />
            );
          })}
        </div>
      </div>

      {/* Portrait Mobile/Tablet Horizontal Action Dock */}
      <div className="city-scene-mobile-actions max-lg:landscape:hidden lg:hidden min-h-0 overflow-hidden bg-slate-950 border-t border-slate-800 px-3 pt-2 grid auto-rows-min gap-1 content-start">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <span className="text-xs font-semibold text-slate-200">Nearby</span>
          <span className="text-[11px] text-slate-500">Tap to interact</span>
        </div>
        <div role="toolbar" aria-label="Nearby scene actions" className="grid min-w-0 grid-cols-2 gap-1.5 overflow-hidden">
          {npcsHere.map((npcId) => {
            const npc = NPCS[npcId];
            const routine = resolveNpcRoutine(npcId, state);
            return (
              <button key={`dock-npc-${npcId}`} type="button" onClick={() => onTalkToNpc(npcId)} className="min-h-[56px] min-w-[156px] w-[min(72vw,18rem)] shrink-0 rounded-xl border border-amber-400/40 bg-amber-400/10 px-3 text-left transition-colors hover:bg-amber-400/20 focus-visible:outline-2 focus-visible:outline-amber-300">
                <span className="block truncate text-sm font-semibold text-white">Talk to {npc.shortName}</span>
                <span className="block truncate text-xs text-amber-200/90">{routine.activity}</span>
              </button>
            );
          })}
          {hotspots.map((spot) => {
            const Icon = getHotspotIcon(spot.icon);
            return (
              <button key={`dock-spot-${spot.id}`} type="button" onClick={() => onInteractObject(spot)} className="min-h-[56px] min-w-[156px] w-[min(72vw,18rem)] shrink-0 rounded-xl border border-slate-700 bg-slate-900 px-3 text-left transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-amber-300">
                <span className="flex items-center gap-2 truncate text-sm font-semibold text-white"><Icon className="h-4 w-4 shrink-0 text-amber-300" />{spot.label}</span>
                <span className="block truncate pl-6 text-xs text-slate-400">{spot.sublabel}</span>
              </button>
            );
          })}
          {npcsHere.length === 0 && hotspots.length === 0 && (
            <p className="py-2 text-sm text-slate-400">Quiet right now. Check back later.</p>
          )}
        </div>
      </div>

      {/* Landscape & Desktop Scene Actions Dock (Single compact bar / wrapping grid on desktop) */}
      <div role="toolbar" aria-label="Scene actions" style={{ paddingBottom: 'max(0.375rem, env(safe-area-inset-bottom))' }} className="hidden max-lg:landscape:flex lg:flex bg-slate-950 border-t border-slate-800 px-3 py-1.5 lg:py-2.5 sm:px-5 items-center lg:flex-wrap gap-2 overflow-x-auto lg:overflow-x-visible">
        {npcsHere.map((npcId) => {
          const npc = NPCS[npcId];
          return (
            <button
              key={`dock-npc-${npcId}`}
              type="button"
              onClick={() => onTalkToNpc(npcId)}
              className="min-h-[48px] px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs sm:text-sm flex items-center gap-2 shrink-0 cursor-pointer transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span className="whitespace-nowrap">Talk to {npc.shortName}</span>
            </button>
          );
        })}

        {hotspots.map((spot) => {
          const Icon = getHotspotIcon(spot.icon);
          return (
            <button
              key={`dock-spot-${spot.id}`}
              type="button"
              onClick={() => onInteractObject(spot)}
              className="min-h-[48px] px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-100 font-medium text-xs sm:text-sm flex items-center gap-2 shrink-0 cursor-pointer transition-colors"
            >
              <Icon className="w-4 h-4 text-amber-300" />
              <span className="whitespace-nowrap">{spot.label}</span>
            </button>
          );
        })}

        {npcsHere.length === 0 && hotspots.length === 0 && (
          <p className="text-xs text-slate-400 py-2">
            Quiet right now. Check back at a different time of day.
          </p>
        )}
      </div>
    </section>
  );
};
