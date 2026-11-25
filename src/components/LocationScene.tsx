import React from 'react';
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
  onTalkToNpc: (npcId: NpcId) => void;
  onInteractObject: (hotspot: SceneObjectHotspot) => void;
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
  onTalkToNpc,
  onInteractObject,
}) => {
  const location = LOCATIONS[state.currentLocation];
  const npcsHere = getNpcsAtLocation(state.currentLocation, state);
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

  return (
    <section
      className="relative flex-1 min-h-0 min-w-0 w-full grid grid-rows-[auto_auto_auto_minmax(0,1fr)] max-lg:landscape:grid-rows-[auto_auto_minmax(0,1fr)_auto] lg:grid-rows-[minmax(0,1fr)_auto] overflow-hidden bg-slate-950"
      aria-label={`${location.name} Scene`}
    >
      {/* Mobile & Tablet Compact Stats Strip (< lg) */}
      <div className="lg:hidden grid grid-cols-[auto_auto_auto_auto] items-center justify-between gap-2 px-3 py-1.5 bg-slate-900 border-b border-slate-800 text-[11px] font-mono-tabular">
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
        <div className="relative w-full h-full max-w-[1600px] overflow-hidden">
          <div key={state.currentLocation} className="w-full h-full anim-cam-establishing">
            <SafeImage
              src={bgSrc}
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

            return (
              <button
                key={spot.id}
                type="button"
                onClick={() => onInteractObject(spot)}
                aria-label={`${spot.label}: ${spot.sublabel}`}
                style={{
                  left: `${spot.xPercent}%`,
                  top: `${spot.yPercent}%`,
                }}
                className="group absolute -translate-x-1/2 -translate-y-1/2 z-10 min-h-[44px] min-w-[44px] flex flex-col items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-300"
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
                <span className="mt-0.5 lg:mt-1 px-2 py-0.5 rounded-md lg:rounded-lg bg-slate-950/90 border border-slate-700/80 text-[10px] lg:text-[11px] font-semibold text-white whitespace-nowrap shadow">
                  {spot.label}
                </span>
              </button>
            );
          })}

          {/* Animated NPCs Currently Present in Scene */}
          {npcsHere.map((npcId, index) => {
            const npc = NPCS[npcId];
            const routine = resolveNpcRoutine(npcId, state);
            const fallbackSlot = {
              xPercent: 18 + ((index * 22) % 66),
              yPercent: 68,
            };
            const pos = location.npcPositions[index] ?? fallbackSlot;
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
                xPercent={pos.xPercent}
                yPercent={pos.yPercent}
                onTalk={() => onTalkToNpc(npcId)}
              />
            );
          })}
        </div>
      </div>

      {/* Portrait Mobile/Tablet Adaptive Scene Actions & Details Grid (< lg, portrait) */}
      <div className="max-lg:landscape:hidden lg:hidden min-h-0 overflow-y-auto bg-slate-950 border-t border-slate-800 px-3 py-3 pb-6 grid auto-rows-min gap-3 content-start">
        {npcsHere.length > 0 && (
          <div className="grid gap-1.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              People Here ({npcsHere.length})
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {npcsHere.map((npcId) => {
                const npc = NPCS[npcId];
                const routine = resolveNpcRoutine(npcId, state);
                return (
                  <button
                    key={`card-npc-${npcId}`}
                    type="button"
                    onClick={() => onTalkToNpc(npcId)}
                    className="min-h-[54px] px-3 py-2 rounded-xl bg-amber-400/12 hover:bg-amber-400/20 border border-amber-400/40 text-left grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2.5 cursor-pointer transition-colors"
                  >
                    <span className="w-8 h-8 rounded-lg bg-amber-400 text-slate-950 grid place-items-center shrink-0">
                      <MessageCircle className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-display font-bold text-white truncate">
                        Talk to {npc.shortName}
                      </div>
                      <div className="text-[11px] text-amber-200/90 truncate">
                        {routine.activity}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="grid gap-1.5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Scene Activities &amp; Spots
          </div>
          {hotspots.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {hotspots.map((spot) => {
                const Icon = getHotspotIcon(spot.icon);
                return (
                  <button
                    key={`card-spot-${spot.id}`}
                    type="button"
                    onClick={() => onInteractObject(spot)}
                    className="min-h-[54px] px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-left grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2.5 cursor-pointer transition-colors"
                  >
                    <span className="w-8 h-8 rounded-lg bg-slate-800 text-amber-300 grid place-items-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white truncate">
                        {spot.label}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">
                        {spot.sublabel}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-slate-400 py-1">
              Quiet right now. Check back at a different time of day.
            </p>
          )}
        </div>
      </div>

      {/* Landscape & Desktop Scene Actions Dock (Single compact bar / wrapping grid on desktop) */}
      <div className="hidden max-lg:landscape:flex lg:flex bg-slate-950 border-t border-slate-800 px-3 py-1.5 lg:py-2.5 sm:px-5 items-center lg:flex-wrap gap-2 overflow-x-auto lg:overflow-x-visible">
        {npcsHere.map((npcId) => {
          const npc = NPCS[npcId];
          return (
            <button
              key={`dock-npc-${npcId}`}
              type="button"
              onClick={() => onTalkToNpc(npcId)}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs sm:text-sm flex items-center gap-2 shrink-0 cursor-pointer transition-colors"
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
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-100 font-medium text-xs sm:text-sm flex items-center gap-2 shrink-0 cursor-pointer transition-colors"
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
