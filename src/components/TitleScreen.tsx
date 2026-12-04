import React, { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  Compass,
  FolderOpen,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { CITY_MAP_IMAGE } from '../game/assets';
import { SaveSlotId, SaveSlotSummary } from '../game/types';
import { SafeImage } from './SafeImage';
import { useModalFocus } from './useModalFocus';

interface TitleScreenProps {
  mostRecentSave: SaveSlotSummary | null;
  saveSlots: SaveSlotSummary[];
  isGuideOpen?: boolean;
  onContinueMostRecent: () => void;
  onNewGame: () => void;
  onOpenGuide: () => void;
  onOpenCredits: () => void;
  onLoadSlot: (slotId: SaveSlotId) => void;
  onDeleteSlot: (slotId: SaveSlotId) => void;
}

function formatSavedTime(iso?: string): string {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  mostRecentSave,
  saveSlots,
  isGuideOpen = false,
  onContinueMostRecent,
  onNewGame,
  onOpenGuide,
  onOpenCredits,
  onLoadSlot,
  onDeleteSlot,
}) => {
  const dialogRef = useModalFocus<HTMLDivElement>();
  const [loadMenuOpen, setLoadMenuOpen] = useState(false);
  const existingSaves = saveSlots.filter((s) => s.exists);
  const hasSavedGame = Boolean(mostRecentSave);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (isGuideOpen) return;
      if (loadMenuOpen) {
        if (e.key === 'Escape') {
          setLoadMenuOpen(false);
        }
        return;
      }
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (hasSavedGame) {
          onContinueMostRecent();
        } else {
          onNewGame();
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [hasSavedGame, isGuideOpen, loadMenuOpen, onContinueMostRecent, onNewGame]);

  return (
    <main style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)', paddingLeft: 'env(safe-area-inset-left)', paddingRight: 'env(safe-area-inset-right)' }} className="baycrest-app baycrest-title-screen relative h-dvh w-full max-w-full overflow-hidden bg-[#081f2d] flex flex-col justify-between select-none">
      {/* Illustrated Key-Art Backdrop */}
      <div className="absolute inset-0">
        <SafeImage
          src={CITY_MAP_IMAGE}
          alt="Illustrated coastal city of Baycrest"
          className="w-full h-full object-cover scale-105"
          fallbackLabel="Baycrest Harbor"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#081f2d]/95 via-[#0b3440]/72 to-[#0f5060]/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#081f2d]/95 via-transparent to-[#0c3b49]/45" />
      </div>

      {/* Top Margin Spacer */}
      <div data-title-kicker="true" className="relative z-10 px-6 pt-6 sm:px-12 sm:pt-10 flex items-center justify-between">
        <div className="text-xs font-medium tracking-widest uppercase text-[#b9f3e4]/90">
          Self-Made City Simulation · Visual Novel
        </div>
      </div>

      {/* Main Title Emblem & Primary Start CTA */}
      <section className="relative z-10 px-6 sm:px-12 max-w-2xl my-auto">
        <div className="mb-6">
          <svg
            viewBox="0 0 460 120"
            className="w-full max-w-[440px] h-auto overflow-visible"
            aria-label="Baycrest Chronicles"
          >
            <defs>
              <linearGradient id="crestGold" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FDE68A" />
                <stop offset="100%" stopColor="#F59E0B" />
              </linearGradient>
            </defs>
            <g transform="translate(0, 12)">
              <circle
                cx="36"
                cy="38"
                r="30"
                fill="#0F172A"
                stroke="url(#crestGold)"
                strokeWidth="2.5"
              />
              <path
                d="M18 42 Q27 32 36 42 T54 42"
                fill="none"
                stroke="#38BDF8"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M21 50 Q30 43 39 50 T51 50"
                fill="none"
                stroke="#7DD3FC"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="36" cy="27" r="7" fill="url(#crestGold)" />
            </g>
            <text
              x="84"
              y="54"
              fill="#FFFFFF"
              fontFamily="Outfit, sans-serif"
              fontWeight="800"
              fontSize="44"
              letterSpacing="-0.02em"
            >
              Baycrest
            </text>
            <text
              x="86"
              y="88"
              fill="#FCD34D"
              fontFamily="Outfit, sans-serif"
              fontWeight="600"
              fontSize="24"
              letterSpacing="0.16em"
            >
              CHRONICLES
            </text>
          </svg>
        </div>

        <p className="text-[#e7f5f2] text-base sm:text-lg leading-relaxed max-w-lg mb-8">
          Start with $45 and an empty skyline. Explore ten coastal districts by point-and-click, build genuine ties with locals living dynamic daily routines, and grow your own Baycrest ventures.
        </p>

        <div className="grid grid-cols-2 items-stretch gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
          <button
            type="button"
            data-start="true"
            onClick={hasSavedGame ? onContinueMostRecent : onNewGame}
            className="col-span-2 min-h-[48px] w-full justify-center px-3 py-3 rounded-xl bg-[#f4a261] hover:bg-[#f7b884] active:scale-[0.98] text-[#081f2d] font-display font-bold text-sm sm:text-base shadow-lg shadow-[#f4a261]/25 transition-all flex items-center gap-2.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b9f3e4] whitespace-normal sm:w-auto sm:col-span-1 sm:justify-start sm:whitespace-nowrap sm:shrink-0"
          >
            <Compass className="w-5 h-5" />
            <span>
              {mostRecentSave
                ? `Continue · Day ${mostRecentSave.day} (${mostRecentSave.locationName})`
                : 'Begin New Story'}
            </span>
          </button>

          {hasSavedGame && (
            <>
              <button
                type="button"
                onClick={onNewGame}
                className="min-h-[48px] w-full justify-center px-3 py-2 rounded-xl bg-[#0b2d3a]/90 hover:bg-[#124757] border border-[#4b7f86] text-[#f1faf7] font-medium text-xs sm:text-sm transition-colors flex items-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b9f3e4] whitespace-normal sm:w-auto sm:px-5 sm:py-3 sm:whitespace-nowrap sm:shrink-0"
              >
                <RotateCcw className="w-4 h-4" />
                <span>New Story</span>
              </button>

              <button
                type="button"
                onClick={() => setLoadMenuOpen(true)}
                className="min-h-[48px] w-full justify-center px-3 py-2 rounded-xl bg-[#0b2d3a]/90 hover:bg-[#124757] border border-[#4b7f86] text-[#f1faf7] font-medium text-xs sm:text-sm transition-colors flex items-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b9f3e4] whitespace-normal sm:w-auto sm:px-5 sm:py-3 sm:whitespace-nowrap sm:shrink-0"
              >
                <FolderOpen className="w-4 h-4 text-amber-300" />
                <span>Load Save ({existingSaves.length})</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={onOpenGuide}
            className="min-h-[48px] w-full justify-center px-3 py-2 rounded-xl bg-[#0b2d3a]/90 hover:bg-[#124757] border border-[#4b7f86] text-[#f1faf7] font-medium text-xs sm:text-sm transition-colors flex items-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b9f3e4] whitespace-normal sm:w-auto sm:px-5 sm:py-3 sm:whitespace-nowrap sm:shrink-0"
          >
            <BookOpen className="w-4 h-4 text-amber-300" />
            <span>Game Guide</span>
          </button>
          <button
            type="button"
            onClick={onOpenCredits}
            className="min-h-[48px] w-full justify-center px-3 py-2 rounded-xl bg-[#0b2d3a]/90 hover:bg-[#124757] border border-[#4b7f86] text-[#f1faf7] font-medium text-xs sm:text-sm transition-colors flex items-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b9f3e4] whitespace-normal sm:w-auto sm:px-5 sm:py-3 sm:whitespace-nowrap sm:shrink-0"
          >
            <Award className="w-4 h-4 text-[#8edbd0]" />
            <span>Credits</span>
          </button>
        </div>
      </section>

      {/* Clean Single-Line Control Hint */}
      <footer className="relative z-10 px-6 pb-6 sm:px-12 sm:pb-8">
        <p className="text-xs sm:text-sm text-[#c8e5df]/90 tracking-wide">
          Tap districts to travel · Tap characters &amp; objects to interact · Press Enter to begin
        </p>
      </footer>

      {/* Load Saved Game Modal */}
      {loadMenuOpen && (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label="Load Saved Game"
          style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top))', paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))', paddingLeft: 'max(0.75rem, env(safe-area-inset-left))', paddingRight: 'max(0.75rem, env(safe-area-inset-right))' }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 sm:p-6"
        >
          <div className="w-full max-w-2xl max-h-[88dvh] bg-slate-950 border border-slate-700 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display font-bold text-lg text-white">
                  Load Saved Playthrough
                </h2>
                <p className="text-xs text-slate-400">
                  Select an autosave or manual slot to resume your journey.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLoadMenuOpen(false)}
                aria-label="Close Load Menu"
                className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-2.5">
              {saveSlots.map((slot) => {
                const isAuto = slot.slotId === 'autosave';
                return (
                  <div
                    key={slot.slotId}
                    className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-display font-bold text-sm sm:text-base text-white">
                          {slot.label}
                        </h3>
                        {slot.exists && slot.savedAtIso && (
                          <span className="text-xs text-slate-400 font-mono-tabular">
                            · {formatSavedTime(slot.savedAtIso)}
                          </span>
                        )}
                      </div>

                      {slot.exists ? (
                        <div className="mt-1 space-y-0.5">
                          <p className="text-xs text-slate-200 font-medium">
                            {slot.weekday} Day {slot.day} ({slot.timeOfDay}) ·{' '}
                            {slot.locationName}
                          </p>
                          <p className="text-xs text-slate-400 font-mono-tabular">
                            Lvl {slot.level} ({slot.playerTitle}) · Cash ${slot.money} · Net
                            Worth ${slot.netWorth} · {slot.progressPercent}% Complete
                          </p>
                          {slot.reason && (
                            <p className="text-[11px] text-amber-300/90">{slot.reason}</p>
                          )}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-500 mt-1">Empty save slot</p>
                      )}
                    </div>

                    {slot.exists && (
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setLoadMenuOpen(false);
                            onLoadSlot(slot.slotId);
                          }}
                          className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                        >
                          <FolderOpen className="w-3.5 h-3.5" />
                          <span>Load</span>
                        </button>
                        {!isAuto && (
                          <button
                            type="button"
                            onClick={() => onDeleteSlot(slot.slotId)}
                            aria-label={`Delete ${slot.label}`}
                            className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-950 hover:bg-rose-950 border border-slate-800 text-slate-400 hover:text-rose-300 flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
