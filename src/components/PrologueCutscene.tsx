import React, { useEffect, useState } from 'react';
import { ArrowRight, FastForward, Sparkles } from 'lucide-react';
import { LOCATION_IMAGES, NPC_SPRITES } from '../game/assets';
import { ORIGIN_OPTIONS, PROLOGUE_BEATS } from '../game/prologueData';
import { PrologueOriginId } from '../game/types';
import { SafeImage } from './SafeImage';
import { preloadImageWithRetry } from '../game/imageCache';

interface PrologueCutsceneProps {
  onSelectOrigin: (originId: PrologueOriginId) => void;
  onSkipPrologue: () => void;
}

export const PrologueCutscene: React.FC<PrologueCutsceneProps> = ({
  onSelectOrigin,
  onSkipPrologue,
}) => {
  const [beatIndex, setBeatIndex] = useState(0);
  const [readyBackground, setReadyBackground] = useState<string | null>(null);
  const [backgroundRetrySeed, setBackgroundRetrySeed] = useState(0);
  const beat = PROLOGUE_BEATS[beatIndex];
  const bgSrc = LOCATION_IMAGES[beat.locationId];

  useEffect(() => {
    let active = true;
    setReadyBackground(null);
    setBackgroundRetrySeed(0);
    void preloadImageWithRetry(bgSrc, 0).then((attempt) => {
      if (!active) return;
      setBackgroundRetrySeed(attempt ?? 0);
      // Allow the authored fallback to appear if all retries fail.
      setReadyBackground(bgSrc);
    });
    return () => {
      active = false;
    };
  }, [bgSrc]);

  const cameraAnimClass =
    beat.cameraPreset === 'pan-left'
      ? 'anim-cam-pan-left'
      : beat.cameraPreset === 'pan-right'
      ? 'anim-cam-pan-right'
      : 'anim-cam-zoom-in';

  if (readyBackground !== bgSrc) {
    return (
      <div className="baycrest-app h-dvh w-full grid place-items-center bg-[#081f2d] text-[#b9f3e4] text-sm" role="status">
        Loading story scene…
      </div>
    );
  }

  return (
    <main
      style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)', paddingLeft: 'env(safe-area-inset-left)', paddingRight: 'env(safe-area-inset-right)' }}
      className="baycrest-app baycrest-prologue relative h-dvh min-h-0 w-full max-w-full overflow-hidden bg-slate-950 text-slate-50 select-none"
      aria-label="Story Prologue"
    >
      {/* Animated Cinematic Camera Layer */}
      <div className="absolute inset-0 overflow-hidden">
        <div key={beat.id} className={`absolute inset-0 ${cameraAnimClass}`}>
          <SafeImage
            src={bgSrc}
            retrySeed={backgroundRetrySeed}
            alt={beat.title}
            className="w-full h-full object-cover"
            fallbackLabel={beat.title}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-slate-950/50" />
          {beat.speakerNpcId && (
            <div data-prologue-sprite-stage="true" className="absolute inset-0 z-[5] pointer-events-none overflow-hidden">
              <img
                src={NPC_SPRITES[beat.speakerNpcId]}
                alt=""
                aria-hidden="true"
                draggable={false}
                className="prologue-character-sprite anim-actor-standing"
                onError={(event) => {
                  event.currentTarget.hidden = true;
                }}
              />
            </div>
          )}
        </div>
      </div>

      {/* Top Cutscene Bar */}
      <header data-prologue-header="true" className="relative z-10 w-full px-4 sm:px-8 pt-4 sm:pt-6 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <span className="text-[11px] sm:text-xs font-medium tracking-widest uppercase text-amber-300">
            {beat.chapterTag}
          </span>
          <h1 className="font-display font-bold text-base sm:text-2xl text-white leading-tight break-words">
            {beat.title}
          </h1>
        </div>

        <button
          type="button"
          onClick={onSkipPrologue}
          className="min-h-[48px] px-2.5 sm:px-3.5 py-2 rounded-xl bg-slate-950/85 hover:bg-slate-900 border border-slate-700 text-slate-200 text-xs sm:text-sm font-medium flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0"
        >
          <FastForward className="w-4 h-4 text-amber-300" />
          <span>Skip Prologue</span>
        </button>
      </header>

      {/* Center / Bottom Cinematic Stage */}
      <section data-prologue-stage="true" className="relative z-10 px-4 pb-5 sm:px-8 sm:pb-8 max-w-4xl w-full mx-auto">
        {beat.isOriginChoice ? (
          <div data-prologue-card="true" className="bg-slate-950/95 border border-slate-700 rounded-2xl p-5 sm:p-7 shadow-2xl">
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
                className="text-left p-4 max-md:portrait:p-2.5 rounded-xl bg-slate-900 hover:bg-amber-400 hover:text-slate-950 border border-slate-700 hover:border-amber-300 transition-all cursor-pointer flex flex-col justify-between gap-3 max-md:portrait:gap-1 group min-h-[120px] max-md:portrait:min-h-[72px]"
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
          <div className="flex flex-col">
            <div data-prologue-dialogue="true" className="flex-1 min-w-0 bg-slate-950/95 border border-slate-700 rounded-2xl p-5 sm:p-6 shadow-2xl">
              <div className="flex items-start sm:items-center justify-between gap-2 mb-2">
                <span className="font-display font-bold text-base sm:text-lg text-amber-300 min-w-0">
                  {beat.speakerName}
                </span>
                {beat.actorPoseLabel && (
                  <span className="hidden sm:block text-xs text-slate-400 text-right max-w-[40%]">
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
                  className="min-h-[48px] px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 active:scale-[0.98] text-slate-950 font-display font-bold text-sm flex items-center gap-2 cursor-pointer transition-all"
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
