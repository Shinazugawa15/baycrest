import React, { useState } from 'react';
import { useModalFocus } from './useModalFocus';
import {
  Briefcase,
  Building2,
  Clock,
  Coffee,
  Dumbbell,
  Home,
  Landmark,
  Lock,
  MapPin,
  ShoppingBag,
  Sparkles,
  Trees,
  Users,
  Utensils,
} from 'lucide-react';
import { CITY_MAP_IMAGE } from '../game/assets';
import {
  calculateNetWorth,
  getLocationEventIndicator,
  getNpcsAtLocation,
  getWeekdayForDay,
  isLocationUnlocked,
  normalizeWeather,
} from '../game/engine';
import { GameState, LocationDefinition, LocationId } from '../game/types';
import {
  LOCATION_LIST,
  NPCS,
  TIME_META,
  WEATHER_META,
  WORLD_EVENTS,
} from '../game/worldData';
import { SafeImage } from './SafeImage';

const MOBILE_LOCATION_NAMES: Record<string, string> = {
  apartment: 'Apartment',
  cafe: 'Cafe',
  park: 'Central Park',
  mall: 'Crestview',
  bank: 'First Bank',
  gym: 'Ironworks',
  office: 'Apex Media',
  rooftop: 'Skyline',
  business_shop: 'Boardwalk',
  restaurant: 'Bistro Sol',
};
import { WeatherOverlay } from './WeatherOverlay';

interface CityMapProps {
  state: GameState;
  onSelectLocation: (locationId: LocationId) => void;
  backgroundReloadKey: number;
  backgroundRetrySeed: number;
}

function getLocationIcon(id: LocationId) {
  switch (id) {
    case 'apartment':
      return Home;
    case 'cafe':
      return Coffee;
    case 'restaurant':
      return Utensils;
    case 'park':
      return Trees;
    case 'bank':
      return Landmark;
    case 'gym':
      return Dumbbell;
    case 'mall':
      return ShoppingBag;
    case 'office':
      return Building2;
    case 'business_shop':
      return Briefcase;
    case 'rooftop':
      return Sparkles;
    default:
      return MapPin;
  }
}

export const CityMap: React.FC<CityMapProps> = ({
  state,
  onSelectLocation,
  backgroundReloadKey,
  backgroundRetrySeed,
}) => {
  const dialogRef = useModalFocus<HTMLDivElement>();
  const [lockedNotice, setLockedNotice] = useState<LocationDefinition | null>(null);
  const [districtsDrawerOpen, setDistrictsDrawerOpen] = useState(false);
  const timeInfo = TIME_META[state.timeOfDay];
  const weather = normalizeWeather(state.weather);
  const weatherInfo = WEATHER_META[weather];
  const weekday = getWeekdayForDay(state.day);
  const netWorth = calculateNetWorth(state);
  const worldEvent = WORLD_EVENTS.find((e) => e.id === state.activeWorldEventId);

  const handlePinClick = (loc: LocationDefinition) => {
    if (isLocationUnlocked(loc.id, state)) {
      setLockedNotice(null);
      setDistrictsDrawerOpen(false);
      onSelectLocation(loc.id);
    } else {
      setLockedNotice(loc);
    }
  };

  const renderDistrictCards = () => (
    <div className="grid grid-cols-2 max-lg:landscape:grid-cols-5 gap-2">
      {LOCATION_LIST.map((loc) => {
        const unlocked = isLocationUnlocked(loc.id, state);
        const info = getLocationEventIndicator(loc.id, state);
        const npcsHere = getNpcsAtLocation(loc.id, state);
        const Icon = unlocked ? getLocationIcon(loc.id) : Lock;
        const isCurrent = state.currentLocation === loc.id;

        return (
          <button
            key={`list-${loc.id}`}
            type="button"
            onClick={() => handlePinClick(loc)}
            className={`min-h-[54px] px-3 py-2 rounded-xl border text-left transition-colors grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2.5 cursor-pointer ${
              !unlocked
                ? 'bg-slate-900/50 border-slate-800/60 text-slate-500'
                : isCurrent
                ? 'bg-slate-900 border-amber-400/50 text-slate-100'
                : 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-100'
            }`}
          >
            <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2.5 min-w-0">
              <div
                className={`w-8 h-8 rounded-lg grid place-items-center shrink-0 ${
                  !unlocked
                    ? 'bg-slate-900 text-slate-500'
                    : isCurrent
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-slate-800 text-amber-300'
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-semibold truncate flex items-center gap-1.5">
                  <span className="truncate">{loc.name}</span>
                  {unlocked && info.hasQuest && (
                    <span className="text-[11px] font-bold text-amber-400 shrink-0">
                      · Quest
                    </span>
                  )}
                  {unlocked && info.hasWorldEvent && (
                    <span className="text-[11px] font-bold text-sky-300 shrink-0">
                      · Event
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-slate-400 truncate flex items-center gap-1">
                  {unlocked ? (
                    <>
                      <Clock className="w-3 h-3 shrink-0 text-slate-500" />
                      <span className="truncate">
                        {info.isOpen ? 'Open' : 'After hours'} ·{' '}
                        {npcsHere.length > 0
                          ? `Here: ${npcsHere.map((id) => NPCS[id].shortName).join(', ')}`
                          : loc.hoursLabel}
                      </span>
                    </>
                  ) : (
                    <span className="truncate">{loc.unlockRequirementLabel}</span>
                  )}
                </div>
              </div>
            </div>

            {unlocked && npcsHere.length > 0 ? (
              <span className="hidden sm:inline text-xs font-mono-tabular text-sky-300 shrink-0">
                {npcsHere.length} {npcsHere.length === 1 ? 'NPC' : 'NPCs'}
              </span>
            ) : (
              <span />
            )}
          </button>
        );
      })}
    </div>
  );

  return (
    <section
      className="city-map-section relative flex-1 min-h-0 min-w-0 w-full grid grid-rows-[auto_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)] overflow-hidden bg-slate-950"
      aria-label="Baycrest City Map"
    >
      {/* Mobile & Tablet Compact Stats Strip (< lg) */}
      <div className="lg:hidden flex items-center justify-between gap-2 px-3 py-1 bg-slate-900 border-b border-slate-800">
        <div className="grid min-w-0 flex-1 grid-cols-4 max-lg:landscape:grid-cols-2 max-[640px]:grid-cols-2 items-center gap-2 text-[11px] font-mono-tabular">
          <span className="text-slate-200 font-semibold truncate max-lg:landscape:hidden max-[640px]:hidden">
            {weekday} · {weatherInfo.label}
          </span>
          <span className="text-emerald-300 font-semibold">${state.stats.money}</span>
          <span className="text-sky-300 font-semibold">
            E {state.stats.energy}/{state.stats.maxEnergy}
          </span>
          <span className="text-amber-300 font-semibold max-lg:landscape:hidden max-[640px]:hidden">
            Lvl {state.stats.level} · R{state.stats.reputation}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setDistrictsDrawerOpen(true)}
          aria-label={`Open districts list, ${state.unlockedLocations.length} of ${LOCATION_LIST.length} unlocked`}
          className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border border-amber-400/50 bg-slate-950 px-2.5 text-xs font-semibold text-white shadow-sm cursor-pointer shrink-0"
          data-city-map-district-trigger="true"
        >
          <MapPin className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          <span>Districts {state.unlockedLocations.length}/{LOCATION_LIST.length}</span>
        </button>
      </div>

      {/* Interactive Illustrated Map Stage (Exact 16:9 containment across all viewports) */}
      <div className="map-stage-container relative w-full h-full min-h-0 min-w-0 overflow-hidden bg-slate-950 grid place-items-center">
        <div className="map-16-9-fit relative overflow-hidden">
          <SafeImage
            src={CITY_MAP_IMAGE}
            isBackground
            reloadKey={backgroundReloadKey}
            retrySeed={backgroundRetrySeed}
            alt="Interactive illustrated map of Baycrest Harbor and Downtown"
            className={`w-full h-full object-cover select-none transition-all duration-500 ${weatherInfo.sceneFilterClass}`}
            fallbackLabel="Baycrest Harbor Map"
          />
          {/* Time-of-day + Weather atmospheric tint & effects */}
          <div
            className={`absolute inset-0 bg-gradient-to-b ${timeInfo.tintClass} pointer-events-none transition-colors duration-500`}
          />
          <div
            className={`absolute inset-0 bg-gradient-to-b ${weatherInfo.overlayTint} pointer-events-none transition-colors duration-500`}
          />
          <WeatherOverlay weather={weather} isOutdoor variant="map" />

          {/* Desktop & Landscape Daily World Event Pulse (Bottom-Left Open Harbor Area) */}
          {worldEvent && (
            <div className="hidden lg:block absolute bottom-2.5 left-2.5 lg:bottom-4 lg:left-4 z-10 max-w-[230px] lg:max-w-sm bg-slate-950/90 border border-slate-700/80 rounded-xl px-2.5 py-2 lg:px-3.5 lg:py-2.5 shadow-xl pointer-events-none">
              <div className="flex items-center gap-1.5 text-[10px] lg:text-[11px] font-semibold text-amber-300">
                <Sparkles className="w-3 h-3 lg:w-3.5 lg:h-3.5 shrink-0" />
                <span className="truncate">
                  {weekday} · {weatherInfo.label} · Net Worth ${netWorth}
                </span>
              </div>
              <div className="text-[11px] lg:text-xs font-display font-bold text-white mt-0.5 truncate">
                {worldEvent.title}
              </div>
              <p className="hidden lg:block text-[11px] text-slate-300 mt-0.5 leading-snug">
                {worldEvent.bonusText}
              </p>
            </div>
          )}

          {/* Clickable District Pins (Exact coordinate lock across mobile & desktop) */}
          {LOCATION_LIST.map((loc) => {
            const unlocked = isLocationUnlocked(loc.id, state);
            const info = getLocationEventIndicator(loc.id, state);
            const Icon = unlocked ? getLocationIcon(loc.id) : Lock;
            const isCurrent = state.currentLocation === loc.id;

            return (
              <button
                key={loc.id}
                type="button"
                onClick={() => handlePinClick(loc)}
                data-location-id={loc.id}
                aria-label={
                  unlocked
                    ? `Travel to ${loc.name} (${info.isOpen ? 'Open' : 'After hours'}, ${info.npcCount} people present${info.hasQuest ? ', quest available' : ''})`
                    : `${loc.name} (Locked)`
                }
                style={{
                  left: `clamp(6%, ${loc.mapX}%, 94%)`,
                  top: `clamp(8%, ${loc.mapY}%, 90%)`,
                }}
                className={`map-location-pin group absolute -translate-x-1/2 -translate-y-1/2 min-h-[48px] min-w-[48px] flex flex-col items-center justify-center cursor-pointer transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-amber-300 ${
                  unlocked ? 'z-10' : 'z-0'
                }`}
              >
                {/* Pin Marker */}
                <div
                    className={`map-pin-marker relative flex items-center gap-1 md:gap-1.5 px-1.5 py-1 sm:px-2 sm:py-1 md:px-2.5 md:py-1.5 rounded-lg md:rounded-xl border shadow-lg transition-colors ${
                    !unlocked
                      ? 'bg-slate-950/95 border-slate-600 text-slate-200'
                      : isCurrent
                      ? 'bg-amber-400 border-amber-200 text-slate-950'
                      : 'bg-slate-950/92 hover:bg-slate-900 border-slate-500/90 text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 sm:w-4 sm:h-4 shrink-0" />
                  <span
                    className="map-location-name hidden lg:inline text-xs font-semibold whitespace-nowrap"
                    title={loc.name}
                  >
                    <span className="hidden lg:inline">{loc.name}</span>
                    <span className="lg:hidden">{MOBILE_LOCATION_NAMES[loc.id] ?? loc.name}</span>
                  </span>

                  {/* World Event Sparkle */}
                  {unlocked && info.hasWorldEvent && (
                    <Sparkles data-mobile-hide-label="true"
                      className={`w-2.5 h-2.5 lg:w-3 lg:h-3 shrink-0 ${
                        isCurrent ? 'text-slate-950' : 'text-sky-300'
                      }`}
                      aria-hidden="true"
                    />
                  )}

                  {/* Quest / Event Exclamation Badge */}
                  {unlocked && info.hasQuest && (
                    <span data-mobile-hide-label="true"
                      className="w-3.5 h-3.5 lg:w-4 lg:h-4 rounded-full bg-amber-400 text-slate-950 text-[9px] lg:text-[10px] font-extrabold flex items-center justify-center shadow"
                      aria-hidden="true"
                    >
                      !
                    </span>
                  )}

                  {/* NPC Present Count on Desktop */}
                  {unlocked && info.npcCount > 0 && (
                    <span
                      className={`hidden lg:inline-flex items-center gap-0.5 text-[10px] font-mono-tabular pl-1 border-l ${
                        isCurrent
                          ? 'border-slate-950/25 text-slate-900'
                          : 'border-slate-700 text-sky-300'
                      }`}
                    >
                      <Users className="w-2.5 h-2.5" />
                      {info.npcCount}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Locked Location Hint Toast/Banner */}
        {lockedNotice && (
          <div
            role="status"
            className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 w-[calc(100%-24px)] max-w-md bg-slate-950/95 border border-amber-400/50 rounded-xl px-4 py-3 shadow-2xl grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3"
          >
            <div>
              <p className="text-sm font-display font-bold text-amber-300 flex items-center gap-1.5">
                <Lock className="w-4 h-4 shrink-0" />
                {lockedNotice.name} is Locked
              </p>
              <p className="text-xs text-slate-200 mt-1 leading-relaxed">
                {lockedNotice.unlockRequirementLabel}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setLockedNotice(null)}
              aria-label="Dismiss lock notice"
              className="min-h-[36px] px-2.5 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
            >
              Close
            </button>
          </div>
        )}
      </div>

      {/* Always-visible portrait district dock: four compact rows, no page scroll. */}
      <div className="city-map-portrait-districts hidden max-md:portrait:grid grid-cols-2 gap-1.5 p-2 bg-slate-950 border-t border-slate-800">
        {LOCATION_LIST.map((loc) => {
          const unlocked = isLocationUnlocked(loc.id, state);
          const Icon = unlocked ? getLocationIcon(loc.id) : Lock;
          const isCurrent = state.currentLocation === loc.id;
          return (
            <button
              key={`portrait-${loc.id}`}
              type="button"
              onClick={() => handlePinClick(loc)}
              aria-label={unlocked ? `Travel to ${loc.name}` : `${loc.name} locked`}
              className={`min-h-11 min-w-0 flex items-center gap-2 rounded-lg border px-2 text-left text-xs font-semibold ${isCurrent ? 'border-amber-400/60 bg-amber-400/15 text-amber-100' : unlocked ? 'border-slate-700 bg-slate-900 text-slate-100' : 'border-slate-800 bg-slate-900/60 text-slate-500'}`}
            >
              <Icon className={`h-4 w-4 shrink-0 ${unlocked ? 'text-amber-300' : 'text-slate-500'}`} />
              <span className="min-w-0 truncate">{loc.name}</span>
            </button>
          );
        })}
      </div>

      {/* Mobile/Tablet Districts Picker */}
      {districtsDrawerOpen && (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label="Baycrest Districts List"
          style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top))', paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))', paddingLeft: 'max(0.75rem, env(safe-area-inset-left))', paddingRight: 'max(0.75rem, env(safe-area-inset-right))' }}
          className="fixed inset-0 z-50 bg-slate-950/85 grid place-items-center p-3"
        >
          <div className="w-full max-w-xl max-h-[88dvh] rounded-2xl bg-slate-950 border border-slate-800 shadow-2xl grid grid-rows-[auto_minmax(0,1fr)] overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display font-bold text-sm text-white">
                  Baycrest Districts
                </h2>
                <p className="text-[11px] text-slate-400 font-mono-tabular">
                  {state.unlockedLocations.length}/{LOCATION_LIST.length} Unlocked · Tap to travel
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDistrictsDrawerOpen(false)}
                className="min-h-[48px] min-w-[48px] px-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="min-h-0 overflow-hidden p-3">{renderDistrictCards()}</div>
          </div>
        </div>
      )}
    </section>
  );
};
