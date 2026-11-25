import React from 'react';
import {
  ArrowLeft,
  BookOpen,
  Clock,
  Cloud,
  CloudRain,
  DollarSign,
  Music,
  Smartphone,
  Star,
  Sun,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { getWeekdayForDay, normalizeWeather } from '../game/engine';
import { GameState, WeatherType } from '../game/types';
import { LOCATIONS, TIME_META, WEATHER_META } from '../game/worldData';

interface GameHudProps {
  state: GameState;
  muted: boolean;
  musicEnabled: boolean;
  onReturnToMap: () => void;
  onAdvanceTime: () => void;
  onOpenGuide: () => void;
  onOpenPhone: () => void;
  onToggleMute: () => void;
  onToggleMusic: () => void;
}

function getWeatherIcon(weather: WeatherType) {
  switch (weather) {
    case 'sunny':
      return Sun;
    case 'cloudy':
      return Cloud;
    case 'rainy':
      return CloudRain;
  }
}

function getWeatherTextClass(weather: WeatherType): string {
  switch (weather) {
    case 'sunny':
      return 'text-amber-300';
    case 'cloudy':
      return 'text-slate-300';
    case 'rainy':
      return 'text-sky-300';
  }
}

export const GameHud: React.FC<GameHudProps> = ({
  state,
  muted,
  musicEnabled,
  onReturnToMap,
  onAdvanceTime,
  onOpenGuide,
  onOpenPhone,
  onToggleMute,
  onToggleMusic,
}) => {
  const timeInfo = TIME_META[state.timeOfDay];
  const weather = normalizeWeather(state.weather);
  const weatherInfo = WEATHER_META[weather];
  const WeatherIcon = getWeatherIcon(weather);
  const weekday = getWeekdayForDay(state.day);
  const currentLoc = LOCATIONS[state.currentLocation];
  const isNight = state.timeOfDay === 'night';
  const activeQuestCount = Object.values(state.quests).filter(
    (q) => q === 'available' || q === 'active'
  ).length;

  return (
    <header className="relative z-30 w-full bg-slate-950/92 border-b border-slate-800/90 px-2 sm:px-5 py-2 flex items-center justify-between gap-1 sm:gap-4 shrink-0">
      {/* Left Zone: Back to Map or Current District */}
      <div className="flex items-center gap-2 min-w-0">
        {state.currentScreen === 'scene' ? (
          <button
            type="button"
            onClick={onReturnToMap}
            aria-label="Return to City Map"
            className="min-h-[44px] px-2.5 sm:px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 active:scale-[0.98] text-slate-950 font-semibold text-xs sm:text-sm flex items-center gap-1 sm:gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span className="lg:hidden">Map</span>
            <span className="hidden lg:inline">City Map</span>
          </button>
        ) : (
          <div className="min-h-[44px] flex flex-col justify-center px-0.5 min-w-0">
            <span className="font-display font-bold text-sm sm:text-base text-white truncate">
              <span className="lg:hidden">Baycrest</span>
              <span className="hidden lg:inline">Baycrest City Map</span>
            </span>
            <span className="text-[11px] text-slate-400 truncate hidden lg:block">
              Tap any unlocked district to travel
            </span>
          </div>
        )}

        {state.currentScreen === 'scene' && currentLoc && (
          <div className="hidden xl:flex flex-col min-w-0 pl-1">
            <span className="font-display font-bold text-sm text-white truncate">
              {currentLoc.name}
            </span>
            <span className="text-[11px] text-slate-400 truncate">
              {currentLoc.district}
            </span>
          </div>
        )}
      </div>

      {/* Center Zone: Weekday, Day, Time, Weather & Wait Control */}
      <div className="flex items-center gap-1 sm:gap-2 shrink-0">
        <div className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px] sm:text-sm">
          <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0 hidden sm:block" />
          <span className="hidden md:inline text-slate-300 font-medium whitespace-nowrap">
            {weekday}
          </span>
          <span className="hidden md:inline text-slate-600" aria-hidden="true">
            ·
          </span>
          <span className="font-mono-tabular font-semibold text-slate-100 whitespace-nowrap">
            D{state.day}
          </span>
          <span className="text-slate-500" aria-hidden="true">
            ·
          </span>
          <span className="text-amber-300 font-medium whitespace-nowrap">
            {timeInfo.label}
          </span>
          <span className="hidden sm:inline text-slate-600" aria-hidden="true">
            ·
          </span>
          <span
            data-weather={weather}
            className={`hidden sm:flex items-center gap-1 text-xs font-medium whitespace-nowrap ${getWeatherTextClass(weather)}`}
            title={weatherInfo.atmosphericNote}
          >
            <WeatherIcon className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden xl:inline">{weatherInfo.label}</span>
          </span>
        </div>

        <button
          type="button"
          onClick={onAdvanceTime}
          aria-label={
            isNight
              ? 'Night stays until you sleep at Your Apartment'
              : 'Advance time to next period'
          }
          title={
            isNight
              ? 'Sleep at Your Apartment to advance from Night to Morning'
              : 'Pass time to update NPC schedules'
          }
          className={`min-h-[44px] min-w-[44px] px-2 sm:px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center justify-center ${
            isNight
              ? 'bg-slate-900/60 hover:bg-slate-900 border-slate-800 text-slate-400'
              : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200'
          }`}
        >
          Wait
        </button>
      </div>

      {/* Right Zone: Core Stats (Desktop lg+) + Guide + Phone + Audio */}
      <div className="flex items-center gap-1 sm:gap-2 shrink-0">
        <div className="hidden lg:flex items-center gap-2.5 text-xs sm:text-sm font-mono-tabular mr-0.5">
          <span
            className="hidden xl:inline text-slate-300 font-semibold"
            aria-label={`Player Level ${state.stats.level}`}
          >
            Lvl {state.stats.level}
          </span>
          <span
            className="flex items-center gap-0.5 text-emerald-300 font-semibold"
            aria-label={`Money: $${state.stats.money}`}
          >
            <DollarSign className="w-3.5 h-3.5" />
            {state.stats.money}
          </span>
          <span
            className="flex items-center gap-0.5 text-sky-300 font-semibold"
            aria-label={`Energy: ${state.stats.energy} of ${state.stats.maxEnergy}`}
          >
            <Zap className="w-3.5 h-3.5" />
            {state.stats.energy}/{state.stats.maxEnergy}
          </span>
          <span
            className="flex items-center gap-0.5 text-amber-300 font-semibold"
            aria-label={`Reputation: ${state.stats.reputation}`}
          >
            <Star className="w-3.5 h-3.5" />
            {state.stats.reputation}
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenGuide}
          aria-label="Open Game Guide"
          title="Baycrest Encyclopedia & Guide"
          className="min-h-[44px] min-w-[44px] px-2 sm:px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <BookOpen className="w-4 h-4 text-amber-300 shrink-0" />
          <span className="hidden sm:inline">Guide</span>
        </button>

        <button
          type="button"
          onClick={onOpenPhone}
          aria-label={`Open Smartphone (${activeQuestCount} stories)`}
          className="min-h-[44px] min-w-[44px] px-2 sm:px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Smartphone className="w-4 h-4 text-amber-300 shrink-0" />
          <span className="hidden sm:inline">Phone</span>
          {activeQuestCount > 0 && (
            <span className="font-mono-tabular text-xs text-amber-300 font-bold">
              {activeQuestCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={onToggleMusic}
          aria-label={musicEnabled ? 'Pause ambient music' : 'Play ambient music'}
          title={musicEnabled ? 'Ambient Music: On' : 'Ambient Music: Off'}
          className={`hidden lg:flex min-h-[44px] min-w-[44px] rounded-xl border items-center justify-center transition-colors cursor-pointer shrink-0 ${
            musicEnabled && !muted
              ? 'bg-amber-400/15 border-amber-400/50 text-amber-300'
              : 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-400'
          }`}
        >
          <Music className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Unmute audio' : 'Mute audio'}
          title={muted ? 'Audio Muted' : 'Audio On'}
          className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 flex items-center justify-center transition-colors cursor-pointer shrink-0"
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
};
