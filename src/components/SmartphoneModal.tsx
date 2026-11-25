import React, { useState } from 'react';
import {
  Backpack,
  BookOpen,
  Building2,
  CheckCircle2,
  Clock,
  FolderOpen,
  Heart,
  MapPin,
  Music,
  RotateCcw,
  Save,
  ShieldCheck,
  Smartphone,
  Trash2,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { NPC_PORTRAITS } from '../game/assets';
import {
  calculateDailyPassiveIncome,
  calculateNetWorth,
  calculateProgressPercent,
  getBusinessUpgradeCost,
  getPlayerTitle,
  getWeekdayForDay,
  isLocationUnlocked,
  resolveNpcRoutine,
} from '../game/engine';
import {
  BusinessId,
  GameState,
  SaveSlotId,
  SaveSlotSummary,
} from '../game/types';
import {
  BUSINESS_DEFINITIONS,
  LOCATIONS,
  NPC_LIST,
  NPCS,
  QUEST_DEFINITIONS,
  TIME_META,
} from '../game/worldData';
import { SafeImage } from './SafeImage';

interface SmartphoneModalProps {
  state: GameState;
  saveSlots: SaveSlotSummary[];
  initialTab?: PhoneAppTab;
  musicEnabled: boolean;
  muted: boolean;
  onClose: () => void;
  onOpenGuide: () => void;
  onToggleMusic: () => void;
  onSaveSlot: (slotId: SaveSlotId) => void;
  onLoadSlot: (slotId: SaveSlotId) => void;
  onDeleteSlot: (slotId: SaveSlotId) => void;
  onBuyOrUpgradeBusiness: (businessId: BusinessId) => void;
  onResetGame: () => void;
}

export type PhoneAppTab = 'save' | 'ventures' | 'quests' | 'contacts' | 'stats';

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

export const SmartphoneModal: React.FC<SmartphoneModalProps> = ({
  state,
  saveSlots,
  initialTab = 'quests',
  musicEnabled,
  muted,
  onClose,
  onOpenGuide,
  onToggleMusic,
  onSaveSlot,
  onLoadSlot,
  onDeleteSlot,
  onBuyOrUpgradeBusiness,
  onResetGame,
}) => {
  const [tab, setTab] = useState<PhoneAppTab>(initialTab);
  const [pendingOverwriteSlot, setPendingOverwriteSlot] = useState<SaveSlotId | null>(
    null
  );
  const [confirmReset, setConfirmReset] = useState(false);

  const playerTitle = getPlayerTitle(state.stats.level);
  const netWorth = calculateNetWorth(state);
  const passiveIncome = calculateDailyPassiveIncome(state);
  const progressPct = calculateProgressPercent(state);
  const weekday = getWeekdayForDay(state.day);

  const handleSaveClick = (slot: SaveSlotSummary) => {
    if (slot.exists) {
      setPendingOverwriteSlot(slot.slotId);
    } else {
      onSaveSlot(slot.slotId);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Baycrest Smartphone"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-2.5 sm:p-6"
    >
      <div className="w-full max-w-3xl max-h-[90dvh] bg-slate-950 border border-slate-700 rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        {/* Smartphone Top Header */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-slate-800 flex items-center justify-between gap-4 bg-slate-900/60">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display font-bold text-base sm:text-lg text-white truncate">
                Baycrest Phone OS
              </h2>
              <p className="text-xs text-slate-400 truncate">
                {weekday} · Day {state.day} · {TIME_META[state.timeOfDay].label} · Lvl{' '}
                {state.stats.level} ({playerTitle})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onOpenGuide}
              aria-label="Open Game Guide"
              title="Open Baycrest Encyclopedia"
              className="min-h-[44px] px-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-amber-300" />
              <span className="hidden sm:inline">Guide</span>
            </button>

            <button
              type="button"
              onClick={onToggleMusic}
              aria-label={musicEnabled && !muted ? 'Pause ambient music' : 'Play ambient music'}
              title="Ambient Music"
              className={`min-h-[44px] min-w-[44px] rounded-xl border flex items-center justify-center cursor-pointer ${
                musicEnabled && !muted
                  ? 'bg-amber-400/15 border-amber-400/50 text-amber-300'
                  : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-300'
              }`}
            >
              <Music className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Smartphone"
              className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* App Dock Tabs */}
        <nav
          aria-label="Smartphone Apps"
          className="px-3 sm:px-6 py-2.5 border-b border-slate-800 flex items-center gap-1.5 overflow-x-auto bg-slate-950 shrink-0"
        >
          {[
            { id: 'save' as const, label: 'Save & Load', icon: Save },
            { id: 'ventures' as const, label: 'Ventures', icon: TrendingUp },
            { id: 'quests' as const, label: 'Stories', icon: CheckCircle2 },
            { id: 'contacts' as const, label: 'Routines', icon: Users },
            { id: 'stats' as const, label: 'Profile', icon: Backpack },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`min-h-[44px] px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Active App Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {/* SAVE & LOAD APP */}
          {tab === 'save' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
                <div>
                  <h3 className="font-display font-bold text-base text-white">
                    Save &amp; Load Playthroughs
                  </h3>
                  <p className="text-xs text-slate-400">
                    Autosaves on sleep, mission completions, purchases, and district unlocks.
                  </p>
                </div>
                <span className="font-mono-tabular text-xs text-amber-300 font-semibold">
                  Progress {progressPct}%
                </span>
              </div>

              {pendingOverwriteSlot && (
                <div
                  role="alertdialog"
                  aria-label="Confirm overwrite save slot"
                  className="p-4 rounded-xl bg-amber-950/40 border border-amber-400/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-bold text-amber-200">
                      Overwrite existing save in{' '}
                      {saveSlots.find((s) => s.slotId === pendingOverwriteSlot)?.label}?
                    </p>
                    <p className="text-xs text-slate-300 mt-0.5">
                      The previous playthrough state in this slot will be replaced.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setPendingOverwriteSlot(null)}
                      className="min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-medium text-slate-200 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSaveSlot(pendingOverwriteSlot);
                        setPendingOverwriteSlot(null);
                      }}
                      className="min-h-[44px] px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-xs font-bold text-slate-950 cursor-pointer"
                    >
                      Confirm Overwrite
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-2.5">
                {saveSlots.map((slot) => {
                  const isAuto = slot.slotId === 'autosave';
                  return (
                    <div
                      key={slot.slotId}
                      className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-display font-bold text-sm sm:text-base text-white">
                            {slot.label}
                          </h4>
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
                              <p className="text-[11px] text-amber-300/90">
                                {slot.reason}
                              </p>
                            )}
                          </div>
                        ) : (
                          <p className="text-xs text-slate-500 mt-1">
                            Empty slot — save your current journey here.
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {!isAuto && (
                          <button
                            type="button"
                            onClick={() => handleSaveClick(slot)}
                            className="min-h-[44px] px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
                          >
                            <Save className="w-3.5 h-3.5" />
                            <span>{slot.exists ? 'Overwrite' : 'Save'}</span>
                          </button>
                        )}

                        {slot.exists && (
                          <>
                            <button
                              type="button"
                              onClick={() => onLoadSlot(slot.slotId)}
                              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
                            >
                              <FolderOpen className="w-3.5 h-3.5 text-sky-300" />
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
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* VENTURES & EMPIRE APP */}
          {tab === 'ventures' && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2.5">
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="text-[11px] text-slate-400">Cash on Hand</div>
                  <div className="font-mono-tabular font-bold text-base sm:text-lg text-emerald-300 mt-0.5">
                    ${state.stats.money}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="text-[11px] text-slate-400">Daily Passive</div>
                  <div className="font-mono-tabular font-bold text-base sm:text-lg text-amber-300 mt-0.5">
                    +${passiveIncome}/day
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="text-[11px] text-slate-400">Net Worth</div>
                  <div className="font-mono-tabular font-bold text-base sm:text-lg text-sky-300 mt-0.5">
                    ${netWorth}
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                {BUSINESS_DEFINITIONS.map((biz) => {
                  const tier = state.businesses[biz.id] ?? 0;
                  const unlocked = isLocationUnlocked(biz.locationId, state);
                  const cost = getBusinessUpgradeCost(biz.id, tier);
                  const isMax = tier >= biz.maxLevel;
                  const canAfford = state.stats.money >= cost;
                  const hasRep = state.stats.reputation >= biz.requiredReputation;
                  const canBuy = unlocked && !isMax && canAfford && hasRep;

                  return (
                    <div
                      key={biz.id}
                      className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Building2 className="w-4 h-4 text-amber-300 shrink-0" />
                          <h4 className="font-display font-bold text-sm sm:text-base text-white">
                            {biz.name}
                          </h4>
                          <span className="text-xs font-mono-tabular text-sky-300">
                            Tier {tier}/{biz.maxLevel}
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                          {biz.description}
                        </p>
                        <p className="text-xs text-slate-400 mt-1 font-mono-tabular">
                          District: {LOCATIONS[biz.locationId].name} · Income: +$
                          {biz.dailyIncomeBase}/day per tier · Min Rep {biz.requiredReputation}
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={!canBuy}
                        onClick={() => onBuyOrUpgradeBusiness(biz.id)}
                        className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-colors ${
                          isMax
                            ? 'bg-emerald-950/60 border border-emerald-700/50 text-emerald-300 cursor-default'
                            : canBuy
                            ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer'
                            : 'bg-slate-800 text-slate-400 border border-slate-700 cursor-not-allowed'
                        }`}
                      >
                        {isMax
                          ? 'Maxed Out'
                          : !unlocked
                          ? 'District Locked'
                          : !hasRep
                          ? `Need ${biz.requiredReputation} Rep`
                          : tier === 0
                          ? `Acquire ($${cost})`
                          : `Upgrade ($${cost})`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* QUESTS & STORY APP */}
          {tab === 'quests' && (
            <div className="space-y-3">
              {QUEST_DEFINITIONS.map((q) => {
                const status = state.quests[q.id] ?? 'available';
                const giver = NPCS[q.giver];
                const isDone = status === 'completed';

                return (
                  <div
                    key={q.id}
                    className={`p-4 rounded-xl border ${
                      isDone
                        ? 'bg-emerald-950/20 border-emerald-800/50'
                        : 'bg-slate-900 border-slate-800'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div>
                        <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
                          {isDone && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          )}
                          <span>{q.title}</span>
                        </h3>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Contact: {giver.name} ·{' '}
                          {isDone
                            ? 'Completed'
                            : status === 'active'
                            ? 'In Progress'
                            : 'Available'}
                        </p>
                      </div>
                      <span className="text-xs font-medium text-amber-300">
                        {q.rewardText}
                      </span>
                    </div>
                    <p className="text-sm text-slate-200 mt-2 leading-relaxed">
                      {q.summary}
                    </p>
                    {!isDone && (
                      <p className="text-xs text-sky-300 mt-2">
                        Next: {q.nextHint}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* CONTACTS & LIVE ROUTINES APP */}
          {tab === 'contacts' && (
            <div className="space-y-3">
              {NPC_LIST.map((npc) => {
                const rel = state.relationships[npc.id];
                const routine = resolveNpcRoutine(npc.id, state);
                const locName = routine.location
                  ? LOCATIONS[routine.location].name
                  : 'Off-site / Away';

                return (
                  <div
                    key={npc.id}
                    className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row gap-4"
                  >
                    <div className="w-16 h-20 rounded-xl overflow-hidden border border-slate-700 shrink-0 bg-slate-800">
                      <SafeImage
                        src={NPC_PORTRAITS[npc.id]}
                        alt={npc.name}
                        className="w-full h-full object-cover object-top"
                        fallbackLabel={npc.name}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="font-display font-bold text-base text-white">
                            {npc.name}
                          </h3>
                          <p className="text-xs text-slate-400">
                            {npc.role} · {npc.personality}
                          </p>
                        </div>
                        <div className="flex items-center gap-3 text-xs font-mono-tabular">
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

                      <div className="mt-2 flex items-center gap-1.5 text-xs text-amber-300 font-medium">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {locName} — {routine.activity}
                        </span>
                      </div>

                      {rel.memories.length > 0 && (
                        <div className="mt-2 text-[11px] text-sky-300 bg-slate-950/70 border border-slate-800 rounded-lg px-2.5 py-1.5">
                          <span className="font-semibold text-slate-200">
                            Remembers ({rel.conversationCount} chats):{' '}
                          </span>
                          {rel.memories[rel.memories.length - 1]}
                        </div>
                      )}

                      <div className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-400">
                        <Clock className="w-3 h-3 shrink-0" />
                        <span>{npc.bio}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* PROFILE & BAG APP */}
          {tab === 'stats' && (
            <div className="space-y-5">
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs text-amber-300 font-semibold">
                    Level {state.stats.level} · {playerTitle}
                  </div>
                  <div className="font-mono-tabular text-sm text-slate-300 mt-0.5">
                    XP: {state.stats.xp} · Net Worth: ${netWorth} · Completion: {progressPct}%
                  </div>
                </div>
                {state.prologueOrigin && (
                  <span className="text-xs text-sky-300 font-medium">
                    Origin: {state.prologueOrigin.toUpperCase()}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="text-xs text-slate-400">Reputation</div>
                  <div className="font-mono-tabular font-bold text-xl text-amber-300 mt-0.5">
                    {state.stats.reputation}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="text-xs text-slate-400">Charm</div>
                  <div className="font-mono-tabular font-bold text-xl text-rose-300 mt-0.5">
                    {state.stats.charm}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="text-xs text-slate-400">Fitness</div>
                  <div className="font-mono-tabular font-bold text-xl text-sky-300 mt-0.5">
                    {state.stats.fitness}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="text-xs text-slate-400">Intellect</div>
                  <div className="font-mono-tabular font-bold text-xl text-emerald-300 mt-0.5">
                    {state.stats.intellect}
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-display font-bold text-sm text-white mb-2">
                  Carried Items
                </h3>
                {state.inventory.length === 0 ? (
                  <p className="text-xs text-slate-400 p-3 rounded-xl bg-slate-900 border border-slate-800">
                    Your bag is empty. Explore Harbor Roast, Central Park, and Crestview Mall to collect passes and items.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {state.inventory.map((item) => (
                      <div
                        key={item}
                        className="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-slate-100 font-medium"
                      >
                        {item}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h3 className="font-display font-bold text-sm text-white mb-2">
                  Recent City Log
                </h3>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {state.recentLog.map((entry, idx) => (
                    <li
                      key={idx}
                      className="px-3 py-2 rounded-lg bg-slate-900/70 border border-slate-800/70"
                    >
                      {entry}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-3">
                <span className="text-xs text-slate-400">
                  Start over from the cinematic prologue.
                </span>
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200 flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>New Playthrough</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="min-h-[44px] px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-300 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={onResetGame}
                      className="min-h-[44px] px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white cursor-pointer"
                    >
                      Confirm New Story
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
