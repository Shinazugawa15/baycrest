import React from 'react';
import {
  Cloud,
  CloudRain,
  Heart,
  Lock,
  ShieldCheck,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { NPC_PORTRAITS } from '../game/assets';
import {
  canSelectChoice,
  getLocationWeatherDialogueContext,
  getNpcGreetingContext,
  normalizeWeather,
} from '../game/engine';
import { DialogueChoice, DialogueNode, GameState, WeatherType } from '../game/types';
import { LOCATIONS, NPCS, WEATHER_META } from '../game/worldData';
import { SafeImage } from './SafeImage';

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
  const npc = node.speakerNpcId ? NPCS[node.speakerNpcId] : null;
  const rel = node.speakerNpcId ? state.relationships[node.speakerNpcId] : null;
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
      role="dialog"
      aria-modal="true"
      aria-label={`Interaction with ${node.speakerName}`}
      className="fixed inset-0 z-40 flex flex-col justify-end bg-slate-950/68 p-3 sm:p-6 overflow-y-auto"
    >
      <div className="w-full max-w-4xl mx-auto flex flex-col md:flex-row md:items-end gap-4">
        {/* Character Portrait Stage (when talking to an NPC) */}
        {npc && node.speakerNpcId && (
          <div className="flex md:flex-col items-end md:items-center gap-3 shrink-0">
            <div className="w-28 h-36 sm:w-36 sm:h-48 md:w-56 md:h-72 rounded-2xl overflow-hidden border-2 border-amber-300/80 shadow-2xl bg-slate-900 shrink-0 anim-actor-standing">
              <SafeImage
                src={NPC_PORTRAITS[node.speakerNpcId]}
                alt={npc.name}
                className="w-full h-full object-cover object-top"
                fallbackLabel={npc.name}
              />
            </div>

            {rel && (
              <div className="md:w-full bg-slate-950/92 border border-slate-800 rounded-xl px-3 py-2 text-xs space-y-1.5 flex-1 md:flex-none">
                <div className="font-display font-bold text-white truncate">
                  {npc.name}
                </div>
                <div className="text-[11px] text-slate-400 truncate">
                  {npc.role}
                </div>
                <div className="flex items-center justify-between gap-3 pt-1 font-mono-tabular">
                  <span className="flex items-center gap-1 text-rose-300">
                    <Heart className="w-3.5 h-3.5" />
                    {rel.affection}
                  </span>
                  <span className="flex items-center gap-1 text-emerald-300">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {rel.trust}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Visual Novel Dialogue Box */}
        <div className="flex-1 bg-slate-950/96 border border-slate-700 rounded-2xl shadow-2xl p-4 sm:p-6">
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
              className="min-h-[44px] min-w-[44px] -mt-1 -mr-1 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Location & Weather Atmospheric Dialogue Context */}
          <div
            data-dialogue-weather={weather}
            className="mb-3 px-3 py-2 rounded-lg bg-slate-900/90 border border-slate-800 text-xs text-slate-300 space-y-1.5"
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
            <div className="mb-3 px-3 py-2 rounded-lg bg-amber-400/15 border border-amber-400/40 text-xs font-medium text-amber-200">
              {feedbackBanner}
            </div>
          )}

          {/* Dialogue Prose */}
          <p className="text-slate-100 text-sm sm:text-base leading-relaxed max-w-[65ch] mb-5">
            {node.text}
          </p>

          {/* Choice Buttons */}
          <div className="flex flex-col gap-2">
            {node.choices.map((choice) => {
              const check = canSelectChoice(state, choice.condition);

              return (
                <button
                  key={choice.id}
                  type="button"
                  disabled={!check.allowed}
                  onClick={() => onSelectChoice(choice)}
                  className={`min-h-[46px] w-full text-left px-4 py-2.5 rounded-xl border text-sm font-medium transition-all flex items-center justify-between gap-3 ${
                    check.allowed
                      ? 'bg-slate-900 hover:bg-amber-400 hover:text-slate-950 hover:border-amber-300 border-slate-700 text-slate-100 cursor-pointer active:scale-[0.99]'
                      : 'bg-slate-900/40 border-slate-800/70 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <span>{choice.label}</span>
                  {!check.allowed && check.reason && (
                    <span className="text-xs text-slate-400 flex items-center gap-1 shrink-0">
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
