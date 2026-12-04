import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { CITY_MAP_IMAGE } from '../game/assets';
import { SafeImage } from './SafeImage';

interface CreditsPageProps {
  onClose: () => void;
}

const team = [
  'Rhenzel James Ivan G. Lacao',
  'Alyssa Nicole A. Laudauz',
  'Dianna Kim A. Lazona',
  'Earl Bryan Lepaopao',
];

const creditCardClass = 'min-h-0 overflow-hidden rounded-xl border border-[#b9f3e4]/15 bg-[#081f2d]/80 p-[clamp(6px,1.2dvh,12px)]';
const creditLabelClass = 'text-[9px] font-semibold uppercase tracking-[.16em] text-[#8edbd0] sm:text-[10px]';
const creditTitleClass = 'mt-1 font-display text-[clamp(11px,1.8vh,16px)] font-bold leading-tight text-white';
const creditCopyClass = 'mt-1 text-[clamp(9px,1.45vh,12px)] leading-[1.35] text-[#c5ddda]';

export const CreditsPage: React.FC<CreditsPageProps> = ({ onClose }) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')
      );
      if (!focusable.length) return;
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === focusable[0]) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        focusable[0].focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      previousFocus?.focus();
    };
  }, [onClose]);

  return (
    <div
      style={{
        paddingTop: 'max(0.25rem, env(safe-area-inset-top))',
        paddingBottom: 'max(0.25rem, env(safe-area-inset-bottom))',
        paddingLeft: 'max(0.5rem, env(safe-area-inset-left))',
        paddingRight: 'max(0.5rem, env(safe-area-inset-right))',
      }}
      className="baycrest-app credits-page fixed inset-0 z-[60] box-border overflow-hidden bg-[#061922] text-[#f1faf7]"
    >
      <div className="pointer-events-none fixed inset-0" aria-hidden="true">
        <SafeImage src={CITY_MAP_IMAGE} alt="" className="h-full w-full object-cover opacity-[0.12]" fallbackLabel="" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#071923]/70 via-[#071923]/95 to-[#071923]" />
      </div>

      <div className="relative mx-auto flex h-full min-h-0 max-w-6xl flex-col px-2 py-1 sm:px-6 sm:py-2">
        <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="credits-title" className="flex min-h-0 flex-1 flex-col">
          <header className="flex shrink-0 items-center justify-between gap-2 border-b border-[#b9f3e4]/20 pb-1.5 sm:pb-2">
            <div className="flex min-w-0 items-center gap-2">
              <span className="h-5 w-1 shrink-0 rounded-full bg-[#f4a261] sm:h-7" aria-hidden="true" />
              <p className="truncate text-[9px] font-semibold uppercase tracking-[.14em] text-[#b9f3e4] sm:text-[11px] sm:tracking-[.2em]">
                Baycrest Chronicles <span className="px-1 text-[#67898a]">/</span> Project Credits
              </p>
            </div>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Return to title screen"
              className="inline-flex min-h-10 min-w-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-[#b9f3e4]/25 bg-[#0b2d3a]/90 px-2 text-xs font-medium text-[#d7ece8] transition-colors hover:border-[#f4a261]/70 hover:bg-[#124757] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4a261] sm:min-w-0 sm:px-3 sm:text-sm"
            >
              <X className="h-4 w-4 text-[#f4b183]" />
              <span className="hidden sm:inline">Back to title</span>
            </button>
          </header>

          <main className="flex min-h-0 flex-1 flex-col gap-[clamp(4px,1dvh,10px)] py-[clamp(4px,1dvh,10px)]">
            <section className="flex shrink-0 flex-wrap items-end justify-between gap-x-4 gap-y-1">
              <div className="min-w-0">
                <p className={creditLabelClass}>Game Development · Academic Project</p>
                <h1 id="credits-title" className="font-display text-[clamp(18px,3.5vh,30px)] font-extrabold leading-none tracking-tight text-white">
                  Credits <span className="text-[#f4b183]">&amp; Thanks</span>
                </h1>
              </div>
              <p className="max-w-xl text-[clamp(9px,1.5vh,12px)] leading-snug text-[#c5ddda]">
                A student-built coastal city simulation and visual novel made by our BSIT team.
              </p>
            </section>

            <section aria-labelledby="team-heading" className={`${creditCardClass} flex shrink-0 flex-col justify-center`}>
              <div className="flex flex-wrap items-baseline gap-x-2">
                <h2 id="team-heading" className={creditTitleClass}>Development Team</h2>
                <span className={creditLabelClass}>Rizal Technological University · Pasig Campus</span>
              </div>
              <ul className="credits-team-list mt-1 grid grid-cols-2 gap-x-4 gap-y-0.5 sm:grid-cols-4">
                {team.map((name) => (
                  <li key={name} className="min-w-0 break-words text-[clamp(9px,1.45vh,12px)] font-medium leading-snug text-[#e4f2ef]" title={name}>{name}</li>
                ))}
              </ul>
            </section>

            <div className="credits-section-grid grid min-h-0 flex-1 grid-cols-2 grid-rows-3 gap-[clamp(4px,1dvh,10px)] lg:grid-cols-3 lg:grid-rows-2">
              <section className={creditCardClass}>
                <p className={creditLabelClass}>01 · Contributions</p>
                <h2 className={creditTitleClass}>Roles &amp; Contributions</h2>
                <p className={creditCopyClass}>Game design, programming, writing, documentation, and teamwork.</p>
              </section>

              <section className={creditCardClass}>
                <p className={creditLabelClass}>02 · School</p>
                <h2 className={creditTitleClass}>Institution</h2>
                <p className={creditCopyClass}>RTU — Pasig Campus<br />BSIT · Game Development</p>
              </section>

              <section className={creditCardClass}>
                <p className={creditLabelClass}>03 · With gratitude</p>
                <h2 className={creditTitleClass}>Acknowledgements</h2>
                <p className={creditCopyClass}>Made for the Game Development course. Thanks to our instructors for their guidance.</p>
              </section>

              <section className={creditCardClass}>
                <p className={creditLabelClass}>04 · Our community</p>
                <h2 className={creditTitleClass}>Special Thanks</h2>
                <p className={creditCopyClass}>To our classmates, friends, and families for their support.</p>
              </section>

              <section className={creditCardClass}>
                <p className={creditLabelClass}>05 · Notice</p>
                <h2 className={creditTitleClass}>Copyright</h2>
                <p className={creditCopyClass}>© 2026 Baycrest Chronicles student team. Third-party assets remain with their respective owners.</p>
              </section>

              <section className={creditCardClass}>
                <p className={creditLabelClass}>06 · Scripture · World English Bible</p>
                <h2 className={creditTitleClass}>Words of Faith</h2>
                <p className={`${creditCopyClass} italic`}>
                  “Commit your deeds to Yahweh, and your plans shall succeed.” <span className="not-italic text-[#8edbd0]">— Proverbs 16:3</span>
                </p>
                <p className={`${creditCopyClass} italic`}>
                  “Do all to the glory of God.” <span className="not-italic text-[#8edbd0]">— 1 Corinthians 10:31</span>
                </p>
              </section>
            </div>

            <footer className="shrink-0 border-t border-[#b9f3e4]/15 pt-1 text-center text-[8px] uppercase tracking-[.12em] text-[#67898a] sm:text-[9px]">
              Conceived and developed collaboratively · BSIT · RTU Pasig Campus
            </footer>
          </main>
        </div>
      </div>
    </div>
  );
};
