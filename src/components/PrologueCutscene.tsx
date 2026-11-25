import React, { useState } from 'react';
import { ArrowRight, FastForward, Sparkles } from 'lucide-react';
import { LOCATION_IMAGES, NPC_PORTRAITS } from '../game/assets';
import { ORIGIN_OPTIONS, PROLOGUE_BEATS } from '../game/prologueData';
import { PrologueOriginId } from '../game/types';
import { SafeImage } from './SafeImage';

interface PrologueCutsceneProps {
  onSelectOrigin: (originId: PrologueOriginId) => void;
  onSkipPrologue: () => void;
}

export const PrologueCutscene: React.FC<PrologueCutsceneProps> = ({
  onSelectOrigin,
  onSkipPrologue,
}) => {
  const [beatIndex, setBeatIndex] = useState(0);
  const beat = PROLOGUE_BEATS[beatIndex];
  const bgSrc = LOCATION_IMAGES[beat.locationId];

  const cameraAnimClass =
    beat.cameraPreset === 'pan-left'
      ? 'anim-cam-pan-left'
      : beat.cameraPreset === 'pan-right'
      ? 'anim-cam-pan-right'
      : 'anim-cam-zoom-in';

  return (
    <main
      className="relative h-dvh w-screen overflow-hidden bg-slate-950 text-slate-50 flex flex-col justify-between select-none"
      aria-label="Story Prologue"
    >
      {/* Animated Cinematic Camera Layer */}
      <div className="absolute inset-0 overflow-hidden">
        <div key={beat.id} className={`w-full h-full ${cameraAnimClass}`}>
          <SafeImage
            src={bgSrc}
            alt={beat.title}
            className="w-full h-full object-cover"
            fallbackLabel={beat.title}
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-slate-950/50" />
      </div>

      {/* Top Cutscene Bar */}
      <header className="relative z-10 px-4 sm:px-8 pt-4 sm:pt-6 flex items-center justify-between gap-4">
        <div>
          <span className="text-xs font-medium tracking-widest uppercase text-amber-300">
            {beat.chapterTag}
          </span>
          <h1 className="font-display font-bold text-lg sm:text-2xl text-white">
            {beat.title}
          </h1>
        </div>

        <button
          type="button"
          onClick={onSkipPrologue}
          className="min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-950/85 hover:bg-slate-900 border border-slate-700 text-slate-200 text-xs sm:text-sm font-medium flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0"
        >
          <FastForward className="w-4 h-4 text-amber-300" />
          <span>Skip Prologue</span>
        </button>
      </header>

      {/* Center / Bottom Cinematic Stage */}
      <section className="relative z-10 px-4 pb-5 sm:px-8 sm:pb-8 max-w-4xl w-full mx-auto">
        {beat.isOriginChoice ? (
          <div className="bg-slate-950/95 border border-slate-700 rounded-2xl p-5 sm:p-7 shadow-2xl">
            <div className="flex items-center gap-2 text-amber-300 text-xs font-semibold mb-2">
              <Sparkles className="w-4 h-4" />
              <span>Self-Made Origin Decision</span>
            </div>
            <p className="text-slate-200 text-sm sm:text-base leading-relaxed mb-5 max-w-[65ch]">
              {beat.narration}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {ORIGIN_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSelectOrigin(opt.id)}
                  className="text-left p-4 rounded-xl bg-slate-900 hover:bg-amber-400 hover:text-slate-950 border border-slate-700 hover:border-amber-300 transition-all cursor-pointer flex flex-col justify-between gap-3 group min-h-[120px]"
                >
                  <div>
                    <h2 className="font-display font-bold text-base text-white group-hover:text-slate-950">
                      {opt.title}
                    </h2>
                    <p className="text-xs text-slate-300 group-hover:text-slate-900 mt-1.5 leading-relaxed">
                      {opt.summary}
                    </p>
                  </div>
                  <div className="text-[11px] font-semibold text-amber-300 group-hover:text-slate-950 pt-2 border-t border-slate-800 group-hover:border-slate-950/20">
                    {opt.subtitle}
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col md:flex-row md:items-end gap-4">
            {/* Character Portrait Focus when an NPC speaks */}
            {beat.speakerNpcId && (
              <div className="flex items-end gap-3 shrink-0">
                <div className="w-24 h-32 sm:w-32 sm:h-44 md:w-48 md:h-64 rounded-2xl overflow-hidden border-2 border-amber-300/80 shadow-2xl bg-slate-900 anim-actor-standing">
                  <SafeImage
                    src={NPC_PORTRAITS[beat.speakerNpcId]}
                    alt={beat.speakerName}
                    className="w-full h-full object-cover object-top"
                    fallbackLabel={beat.speakerName}
                  />
                </div>
              </div>
            )}

            <div className="flex-1 bg-slate-950/95 border border-slate-700 rounded-2xl p-5 sm:p-6 shadow-2xl">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="font-display font-bold text-base sm:text-lg text-amber-300">
                  {beat.speakerName}
                </span>
                {beat.actorPoseLabel && (
                  <span className="text-xs text-slate-400">
                    {beat.actorPoseLabel}
                  </span>
                )}
              </div>

              <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-[65ch] mb-3">
                {beat.narration}
              </p>

              {beat.dialogue && (
                <p className="text-white text-sm sm:text-base font-medium leading-relaxed max-w-[65ch] mb-5">
                  {beat.dialogue}
                </p>
              )}

              <div className="flex items-center justify-between gap-3 pt-1">
                <span className="text-xs font-mono-tabular text-slate-400">
                  Scene {beatIndex + 1} of {PROLOGUE_BEATS.length}
                </span>
                <button
                  type="button"
                  onClick={() => setBeatIndex((i) => Math.min(PROLOGUE_BEATS.length - 1, i + 1))}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 active:scale-[0.98] text-slate-950 font-display font-bold text-sm flex items-center gap-2 cursor-pointer transition-all"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </main>
  );
};
