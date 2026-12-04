import React from 'react';
import {
  Cloud,
  CloudRain,
  Lock,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import {
  canSelectChoice,
  getLocationWeatherDialogueContext,
  getNpcGreetingContext,
  normalizeWeather,
} from '../game/engine';
import { DialogueChoice, DialogueNode, GameState, WeatherType } from '../game/types';
import { LOCATIONS, WEATHER_META } from '../game/worldData';
import { useModalFocus } from './useModalFocus';

function getDialogueWeatherIcon(weather: WeatherType) {
  switch (weather) {
    case 'sunny':
      return Sun;
    case 'cloudy':
      return Cloud;
    case 'rainy':
      return CloudRain;
  }
}

interface DialogueModalProps {
  node: DialogueNode;
  state: GameState;
  feedbackBanner: string | null;
  onSelectChoice: (choice: DialogueChoice) => void;
  onClose: () => void;
}

export const DialogueModal: React.FC<DialogueModalProps> = ({
  node,
  state,
  feedbackBanner,
  onSelectChoice,
  onClose,
}) => {
  const dialogRef = useModalFocus<HTMLDivElement>();
  const isEntryGreeting =
    Boolean(node.speakerNpcId) && node.id.endsWith('_start');
  const greetingContext =
    isEntryGreeting && node.speakerNpcId
      ? getNpcGreetingContext(node.speakerNpcId, state)
      : null;
  const weather = normalizeWeather(state.weather);
  const weatherInfo = WEATHER_META[weather];
  const WeatherIcon = getDialogueWeatherIcon(weather);
  const currentLocation = LOCATIONS[state.currentLocation];
  const locationWeatherContext = getLocationWeatherDialogueContext(
    state.currentLocation,
    weather
  );

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Interaction with ${node.speakerName}`}
      data-npc-dialogue="true"
      style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)', paddingLeft: 'max(0.75rem, env(safe-area-inset-left))', paddingRight: 'max(0.75rem, env(safe-area-inset-right))' }}
      className="fixed inset-0 z-40 flex flex-col justify-end overflow-hidden npc-dialogue-overlay"
    >
      <div data-dialogue-layout="true" className="relative z-10 w-full max-w-5xl mx-auto npc-dialogue-layout">
        {/* The speaker stays in the location scene; only the text interface sits above it. */}
        <div data-dialogue-panel="true" className="bg-slate-950/90 border border-slate-700/70 rounded-2xl shadow-2xl p-3 sm:p-4 npc-dialogue-panel">
          {/* Speaker Header */}
          <div className="flex items-start justify-between gap-3 mb-2">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display font-bold text-lg sm:text-xl text-amber-300">
                  {node.speakerName}
                </h2>
                {(node.moodLabel || node.expression) && (
                  <span className="text-xs text-slate-400">
                    · {node.moodLabel ?? node.expression}
                  </span>
                )}
              </div>
              {node.gestureLabel && (
                <p className="text-xs text-sky-300/90 mt-0.5 italic">
                  {node.gestureLabel}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialogue"
              className="min-h-[48px] min-w-[48px] -mt-1 -mr-1 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Location & Weather Atmospheric Dialogue Context */}
          <div
            data-dialogue-weather={weather}
            className="hidden"
          >
            <div className="flex items-start gap-2">
              <WeatherIcon
                className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                  weather === 'sunny'
                    ? 'text-amber-300'
                    : weather === 'rainy'
                    ? 'text-sky-300'
                    : 'text-slate-300'
                }`}
              />
              <span>
                <span className="font-semibold text-slate-100">
                  {currentLocation?.name ?? 'Baycrest'} · {weatherInfo.label}:
                </span>{' '}
                {locationWeatherContext}
              </span>
            </div>

            {greetingContext && (
              <div className="flex items-start gap-2 pt-1.5 border-t border-slate-800/80 text-slate-200">
                <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
                <span>{greetingContext}</span>
              </div>
            )}
          </div>

          {/* Outcome / Consequence Banner */}
          {feedbackBanner && (
            <div className="mb-2 px-3 py-1.5 rounded-lg bg-amber-400/15 border border-amber-400/40 text-xs font-medium text-amber-200">
              {feedbackBanner}
            </div>
          )}

          {/* Dialogue Prose */}
          <p data-dialogue-text="true" className="text-slate-100 text-sm sm:text-base leading-snug max-w-[75ch] mb-3">
            {node.text}
          </p>

          {/* Choice Buttons */}
          <div data-dialogue-choices="true" className="grid grid-cols-1 min-[560px]:grid-cols-2 gap-1.5">
            {node.choices.map((choice) => {
              const check = canSelectChoice(state, choice.condition);

              return (
                <button
                  key={choice.id}
                  type="button"
                  disabled={!check.allowed}
                  onClick={() => onSelectChoice(choice)}
                  className={`min-h-[42px] w-full min-w-0 text-left px-3 py-1.5 rounded-lg border text-sm font-medium transition-colors flex flex-col items-start sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-2 ${
                    check.allowed
                      ? 'bg-slate-900 hover:bg-amber-400 hover:text-slate-950 hover:border-amber-300 border-slate-700 text-slate-100 cursor-pointer active:scale-[0.99]'
                      : 'bg-slate-900/40 border-slate-800/70 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <span className="w-full min-w-0 whitespace-normal break-words leading-tight">{choice.label}</span>
                  {!check.allowed && check.reason && (
                    <span className="max-w-full whitespace-normal break-words text-xs text-slate-400 flex items-start gap-1 sm:shrink-0">
                      <Lock className="w-3.5 h-3.5" />
                      {check.reason}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
