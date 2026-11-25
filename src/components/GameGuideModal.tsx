import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BarChart3,
  BookMarked,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronRight,
  Clock,
  Compass,
  Cookie,
  Gamepad2,
  HelpCircle,
  Lock,
  MapPin,
  Moon,
  Package,
  Route,
  Sparkles,
  Sun,
  Target,
  Users,
  X,
} from 'lucide-react';
import { LOCATION_IMAGES, NPC_PORTRAITS } from '../game/assets';
import {
  calculateDailyPassiveIncome,
  calculateNetWorth,
  calculateProgressPercent,
  getPlayerTitle,
  getWeekdayForDay,
  isLocationOpen,
  isLocationUnlocked,
  resolveNpcRoutine,
} from '../game/engine';
import {
  EASTER_EGGS,
  evaluateAchievements,
  evaluateCookieJar,
  evaluateGoals,
  FAQ_ENTRIES,
  GUIDE_CATEGORIES,
  GUIDE_NAV_ITEMS,
  GuideSectionId,
  ITEM_CATALOG,
  JOB_GUIDE_LIST,
  MINIGAME_ACTIVITIES,
} from '../game/guideData';
import { GameState } from '../game/types';
import {
  BUSINESS_DEFINITIONS,
  LOCATION_LIST,
  LOCATIONS,
  NPC_LIST,
  NPCS,
  QUEST_DEFINITIONS,
  WEATHER_META,
} from '../game/worldData';
import { SafeImage } from './SafeImage';

interface GameGuideModalProps {
  state: GameState;
  initialSection?: GuideSectionId | null;
  onClose: () => void;
}

function getGuideItemIcon(id: GuideSectionId) {
  switch (id) {
    case 'getting_started':
      return Compass;
    case 'walkthrough':
      return Route;
    case 'stats_tracker':
      return BarChart3;
    case 'goal_tracker':
      return Target;
    case 'jobs':
      return Briefcase;
    case 'faq':
      return HelpCircle;
    case 'characters':
      return Users;
    case 'locations':
      return MapPin;
    case 'minigames':
      return Gamepad2;
    case 'items':
      return Package;
    case 'achievements':
      return Award;
    case 'cookie_jar':
      return Cookie;
    case 'easter_eggs':
      return Sparkles;
  }
}

export const GameGuideModal: React.FC<GameGuideModalProps> = ({
  state,
  initialSection = null,
  onClose,
}) => {
  const [selectedSection, setSelectedSection] = useState<GuideSectionId | null>(
    initialSection
  );
  const [guideDark, setGuideDark] = useState(false);
  const mobileTabRefs = useRef<Partial<Record<GuideSectionId, HTMLButtonElement | null>>>({});

  useEffect(() => {
    if (!selectedSection) return;
    const activeTab = mobileTabRefs.current[selectedSection];
    if (activeTab && typeof activeTab.scrollIntoView === 'function') {
      activeTab.scrollIntoView({
        inline: 'center',
        block: 'nearest',
        behavior: 'smooth',
      });
    }
  }, [selectedSection]);

  const gameplayItems = GUIDE_NAV_ITEMS.filter((i) => i.category === 'gameplay');
  const contentItems = GUIDE_NAV_ITEMS.filter((i) => i.category === 'content');
  const activeMeta = selectedSection
    ? GUIDE_NAV_ITEMS.find((i) => i.id === selectedSection) ?? null
    : null;

  const netWorth = calculateNetWorth(state);
  const passiveIncome = calculateDailyPassiveIncome(state);
  const progressPct = calculateProgressPercent(state);
  const playerTitle = getPlayerTitle(state.stats.level);
  const goals = evaluateGoals(state);
  const achievements = evaluateAchievements(state);
  const cookieJar = evaluateCookieJar(state);

  const renderSectionContent = (sectionId: GuideSectionId) => {
    switch (sectionId) {
      case 'getting_started':
        return (
          <div className="space-y-6">
            <div className="space-y-3">
              <h3 className="font-display font-bold text-xl text-[#10213A] dark:text-[#F6F0E6]">
                Your Self-Made Journey in Baycrest
              </h3>
              <p className="text-sm sm:text-base leading-relaxed text-[#334155] dark:text-[#CBD5E1] max-w-[68ch]">
                You begin with $45, a Westside studio lease, and open access to seven coastal districts. Travel around the Baycrest City Map by clicking or tapping districts directly—no manual walking controls required.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  title: '01. Point-and-Click Exploration',
                  body: 'Select any unlocked pin on the Baycrest map (or district list on mobile) to enter its 2D scene. Tap characters to speak with them and tap highlighted objects for jobs, items, or rest.',
                },
                {
                  title: '02. Time Periods & Weather',
                  body: 'Each day flows through Morning, Afternoon, Evening, and Night. Advance periods with Wait or shifts—once Night falls, time stays at Night until you sleep so you never miss late activities.',
                },
                {
                  title: '03. Energy & Rest',
                  body: 'Most work sprints and training sessions use Energy. Return to Your Apartment and select Rest & Sleep to sleep until Morning, restore full Energy, collect passive venture income, and Autosave.',
                },
                {
                  title: '04. Multi-Slot Saving',
                  body: 'Open your Smartphone anytime to save across three manual slots or resume from Autosave. Progress is preserved across desktop and mobile browser sessions.',
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="p-4 rounded-xl bg-[#F3EFE6] dark:bg-[#132238] border border-[#E2D8C8] dark:border-[#243856]"
                >
                  <h4 className="font-display font-semibold text-sm text-[#10213A] dark:text-[#F6F0E6]">
                    {card.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-[#475569] dark:text-[#CBD5E1] mt-1.5 leading-relaxed">
                    {card.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        );

      case 'walkthrough':
        return (
          <div className="space-y-5">
            <div>
              <h3 className="font-display font-bold text-xl text-[#10213A] dark:text-[#F6F0E6]">
                Storyline &amp; District Unlock Walkthrough
              </h3>
              <p className="text-sm text-[#475569] dark:text-[#CBD5E1] mt-1">
                Follow Baycrest’s five core chapters to unlock Apex Media Offices, Boardwalk Records &amp; Curios, and the Skyline Rooftop Lounge.
              </p>
            </div>

            <div className="divide-y divide-[#E5DCCD] dark:divide-[#243856] border border-[#E2D8C8] dark:border-[#243856] rounded-xl bg-[#F3EFE6] dark:bg-[#132238]">
              {QUEST_DEFINITIONS.map((q, index) => {
                const status = state.quests[q.id] ?? 'available';
                const done = status === 'completed';
                const active = status === 'active';
                return (
                  <div key={q.id} className="p-4 sm:p-5 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono-tabular text-xs font-semibold text-[#B6862C] dark:text-[#D9AD5B]">
                          0{index + 1}.
                        </span>
                        <h4 className="font-display font-bold text-base text-[#10213A] dark:text-[#F6F0E6]">
                          {q.title}
                        </h4>
                      </div>
                      <span className="text-xs font-medium flex items-center gap-1.5 text-[#295978] dark:text-[#8ECAE6]">
                        {done ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#1F7A53] dark:text-[#6EE7B7]" />
                        ) : (
                          <Clock className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {done ? 'Completed' : active ? 'In Progress' : 'Available'}
                        </span>
                      </span>
                    </div>
                    <p className="text-sm text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
                      {q.summary}
                    </p>
                    <div className="text-xs text-[#475569] dark:text-[#94A3B8] flex flex-wrap items-center gap-x-2 gap-y-1 pt-1">
                      <span className="font-semibold text-[#10213A] dark:text-[#E2E8F0]">
                        Guide Step:
                      </span>
                      <span>{q.nextHint}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#9A6E1E] dark:text-[#D9AD5B] font-medium">
                        Reward: {q.rewardText}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );

      case 'stats_tracker':
        return (
          <div className="space-y-6">
            <div>
              <h3 className="font-display font-bold text-xl text-[#10213A] dark:text-[#F6F0E6]">
                Live Stats &amp; Wealth Ledger
              </h3>
              <p className="text-sm text-[#475569] dark:text-[#CBD5E1] mt-1">
                {getWeekdayForDay(state.day)}, Day {state.day} · {WEATHER_META[state.weather].label} · Level {state.stats.level} ({playerTitle})
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Cash on Hand', value: `$${state.stats.money}` },
                { label: 'Net Worth', value: `$${netWorth}` },
                { label: 'Passive Income', value: `+$${passiveIncome}/day` },
                { label: 'Campaign Progress', value: `${progressPct}%` },
                { label: 'Energy', value: `${state.stats.energy}/${state.stats.maxEnergy}` },
                { label: 'Reputation', value: `${state.stats.reputation}` },
                { label: 'Experience', value: `${state.stats.xp} XP` },
                { label: 'Districts Visited', value: `${state.visitedLocations.length}/${LOCATION_LIST.length}` },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="p-3.5 rounded-xl bg-[#F3EFE6] dark:bg-[#132238] border border-[#E2D8C8] dark:border-[#243856]"
                >
                  <div className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                    {stat.label}
                  </div>
                  <div className="font-mono-tabular font-bold text-lg text-[#10213A] dark:text-[#F6F0E6] mt-1">
                    {stat.value}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-[#F3EFE6] dark:bg-[#132238] border border-[#E2D8C8] dark:border-[#243856]">
              <h4 className="font-display font-semibold text-sm text-[#10213A] dark:text-[#F6F0E6] mb-3">
                Core Personal Attributes
              </h4>
              <div className="grid grid-cols-3 gap-4 font-mono-tabular">
                <div>
                  <div className="text-xs text-[#64748B] dark:text-[#94A3B8]">Charm</div>
                  <div className="text-xl font-bold text-[#295978] dark:text-[#8ECAE6] mt-0.5">
                    {state.stats.charm}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#64748B] dark:text-[#94A3B8]">Fitness</div>
                  <div className="text-xl font-bold text-[#295978] dark:text-[#8ECAE6] mt-0.5">
                    {state.stats.fitness}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#64748B] dark:text-[#94A3B8]">Intellect</div>
                  <div className="text-xl font-bold text-[#295978] dark:text-[#8ECAE6] mt-0.5">
                    {state.stats.intellect}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'goal_tracker': {
        const doneCount = goals.filter((g) => g.completed).length;
        return (
          <div className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h3 className="font-display font-bold text-xl text-[#10213A] dark:text-[#F6F0E6]">
                  Billionaire Journey Goal Tracker
                </h3>
                <p className="text-sm text-[#475569] dark:text-[#CBD5E1] mt-1">
                  Key career benchmarks from your first $45 toward owning Baycrest’s premier ventures.
                </p>
              </div>
              <span className="font-mono-tabular text-xs font-semibold text-[#9A6E1E] dark:text-[#D9AD5B]">
                {doneCount} / {goals.length} Completed
              </span>
            </div>

            <div className="divide-y divide-[#E5DCCD] dark:divide-[#243856] border border-[#E2D8C8] dark:border-[#243856] rounded-xl bg-[#F3EFE6] dark:bg-[#132238]">
              {goals.map((g) => (
                <div
                  key={g.id}
                  className="p-4 flex items-start justify-between gap-4"
                >
                  <div className="min-w-0">
                    <h4 className="font-display font-semibold text-sm sm:text-base text-[#10213A] dark:text-[#F6F0E6]">
                      {g.title}
                    </h4>
                    <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-1">
                      {g.detail}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-medium shrink-0 pt-0.5">
                    {g.completed ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-[#1F7A53] dark:text-[#6EE7B7]" />
                        <span className="text-[#1F7A53] dark:text-[#6EE7B7]">
                          Complete
                        </span>
                      </>
                    ) : (
                      <>
                        <Target className="w-4 h-4 text-[#64748B] dark:text-[#94A3B8]" />
                        <span className="text-[#64748B] dark:text-[#94A3B8]">
                          In Progress
                        </span>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'jobs':
        return (
          <div className="space-y-6">
            <div>
              <h3 className="font-display font-bold text-xl text-[#10213A] dark:text-[#F6F0E6]">
                Active Shifts, Freelance Gigs &amp; Ventures
              </h3>
              <p className="text-sm text-[#475569] dark:text-[#CBD5E1] mt-1">
                Earn active income at district hotspots, then invest profits into Baycrest Ventures via your Smartphone.
              </p>
            </div>

            <div className="space-y-2.5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                Active Work Shifts
              </h4>
              <div className="divide-y divide-[#E5DCCD] dark:divide-[#243856] border border-[#E2D8C8] dark:border-[#243856] rounded-xl bg-[#F3EFE6] dark:bg-[#132238]">
                {JOB_GUIDE_LIST.map((job) => {
                  const unlocked = isLocationUnlocked(job.locationId, state);
                  const locName = LOCATIONS[job.locationId].name;
                  return (
                    <div
                      key={job.id}
                      className="p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="font-display font-semibold text-sm text-[#10213A] dark:text-[#F6F0E6]">
                          {job.title}
                        </div>
                        <div className="text-xs text-[#475569] dark:text-[#94A3B8] mt-0.5">
                          {locName} ({job.hotspotLabel}) · -{job.energyCost} Energy ·{' '}
                          {job.statGain}
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0 font-mono-tabular text-xs">
                        <span className="font-bold text-[#1F7A53] dark:text-[#6EE7B7]">
                          {job.payLabel}
                        </span>
                        <span className="text-[#64748B] dark:text-[#94A3B8] flex items-center gap-1">
                          {!unlocked && <Lock className="w-3 h-3" />}
                          {unlocked ? 'Available' : 'Locked District'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                Passive Income Ventures (Smartphone → Ventures)
              </h4>
              <div className="divide-y divide-[#E5DCCD] dark:divide-[#243856] border border-[#E2D8C8] dark:border-[#243856] rounded-xl bg-[#F3EFE6] dark:bg-[#132238]">
                {BUSINESS_DEFINITIONS.map((biz) => {
                  const tier = state.businesses[biz.id] ?? 0;
                  return (
                    <div
                      key={biz.id}
                      className="p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <div className="font-display font-semibold text-sm text-[#10213A] dark:text-[#F6F0E6]">
                          {biz.name}
                        </div>
                        <div className="text-xs text-[#475569] dark:text-[#94A3B8] mt-0.5">
                          {LOCATIONS[biz.locationId].name} · Base ${biz.baseCost} · Min Rep{' '}
                          {biz.requiredReputation}
                        </div>
                      </div>
                      <div className="font-mono-tabular text-xs text-[#9A6E1E] dark:text-[#D9AD5B] font-semibold shrink-0">
                        +${biz.dailyIncomeBase}/day per tier · Owned Tier {tier}/{biz.maxLevel}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );

      case 'faq':
        return (
          <div className="space-y-5">
            <div>
              <h3 className="font-display font-bold text-xl text-[#10213A] dark:text-[#F6F0E6]">
                Frequently Asked Questions
              </h3>
              <p className="text-sm text-[#475569] dark:text-[#CBD5E1] mt-1">
                Clarifications on Baycrest’s daily simulation systems, schedules, and save behavior.
              </p>
            </div>
            <div className="space-y-3">
              {FAQ_ENTRIES.map((entry) => (
                <div
                  key={entry.q}
                  className="p-4 rounded-xl bg-[#F3EFE6] dark:bg-[#132238] border border-[#E2D8C8] dark:border-[#243856]"
                >
                  <h4 className="font-display font-semibold text-sm sm:text-base text-[#10213A] dark:text-[#F6F0E6]">
                    {entry.q}
                  </h4>
                  <p className="text-xs sm:text-sm text-[#475569] dark:text-[#CBD5E1] mt-1.5 leading-relaxed">
                    {entry.a}
                  </p>
                </div>
              ))}
            </div>
          </div>
        );

      case 'characters':
        return (
          <div className="space-y-5">
            <div>
              <h3 className="font-display font-bold text-xl text-[#10213A] dark:text-[#F6F0E6]">
                Baycrest Characters &amp; Live Routines
              </h3>
              <p className="text-sm text-[#475569] dark:text-[#CBD5E1] mt-1">
                Every character maintains independent schedules, remembers past conversations, and responds to your reputation.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {NPC_LIST.map((npc) => {
                const rel = state.relationships[npc.id];
                const routine = resolveNpcRoutine(npc.id, state);
                const locLabel = routine.location
                  ? LOCATIONS[routine.location].name
                  : 'Away on errands';
                return (
                  <div
                    key={npc.id}
                    className="p-4 rounded-xl bg-[#F3EFE6] dark:bg-[#132238] border border-[#E2D8C8] dark:border-[#243856] flex gap-3.5"
                  >
                    <div className="w-16 h-20 rounded-lg overflow-hidden border border-[#D8CDBE] dark:border-[#2D4468] shrink-0 bg-[#E6DDD0] dark:bg-[#0C1524]">
                      <SafeImage
                        src={NPC_PORTRAITS[npc.id]}
                        alt={npc.name}
                        className="w-full h-full object-cover object-top"
                        fallbackLabel={npc.shortName}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="font-display font-bold text-sm text-[#10213A] dark:text-[#F6F0E6] truncate">
                        {npc.name}
                      </h4>
                      <p className="text-xs text-[#295978] dark:text-[#8ECAE6] truncate">
                        {npc.role}
                      </p>
                      <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-1 line-clamp-2">
                        {npc.bio}
                      </p>
                      <div className="mt-2 text-[11px] font-mono-tabular text-[#334155] dark:text-[#CBD5E1]">
                        Affection {rel.affection} · Trust {rel.trust} · Now: {locLabel}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );

      case 'locations':
        return (
          <div className="space-y-5">
            <div>
              <h3 className="font-display font-bold text-xl text-[#10213A] dark:text-[#F6F0E6]">
                Baycrest Coastal Districts ({state.unlockedLocations.length}/{LOCATION_LIST.length} Unlocked)
              </h3>
              <p className="text-sm text-[#475569] dark:text-[#CBD5E1] mt-1">
                Directory of every neighborhood, operating hours window, and unlock condition.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {LOCATION_LIST.map((loc) => {
                const unlocked = isLocationUnlocked(loc.id, state);
                const openNow = isLocationOpen(loc.id, state.timeOfDay);
                return (
                  <div
                    key={loc.id}
                    className="rounded-xl overflow-hidden bg-[#F3EFE6] dark:bg-[#132238] border border-[#E2D8C8] dark:border-[#243856] flex flex-col"
                  >
                    <div className="h-28 w-full overflow-hidden bg-[#E6DDD0] dark:bg-[#0C1524]">
                      <SafeImage
                        src={LOCATION_IMAGES[loc.id]}
                        alt={loc.name}
                        className="w-full h-full object-cover"
                        fallbackLabel={loc.name}
                      />
                    </div>
                    <div className="p-3.5 flex-1 flex flex-col justify-between gap-2">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-display font-bold text-sm text-[#10213A] dark:text-[#F6F0E6]">
                            {loc.name}
                          </h4>
                          <span className="text-[11px] font-medium text-[#295978] dark:text-[#8ECAE6] flex items-center gap-1 shrink-0">
                            {!unlocked && <Lock className="w-3 h-3" />}
                            {unlocked
                              ? openNow
                                ? 'Open Now'
                                : 'After Hours'
                              : 'Locked'}
                          </span>
                        </div>
                        <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                          {loc.district} · {loc.hoursLabel}
                        </p>
                        <p className="text-xs text-[#334155] dark:text-[#CBD5E1] mt-1.5 leading-relaxed">
                          {unlocked ? loc.description : loc.unlockRequirementLabel}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );

      case 'minigames':
        return (
          <div className="space-y-5">
            <div>
              <h3 className="font-display font-bold text-xl text-[#10213A] dark:text-[#F6F0E6]">
                Interactive Activities &amp; Skill Challenges
              </h3>
              <p className="text-sm text-[#475569] dark:text-[#CBD5E1] mt-1">
                Point-and-click scene activities designed to grow your attributes, reputation, and capital.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {MINIGAME_ACTIVITIES.map((act) => (
                <div
                  key={act.id}
                  className="p-4 rounded-xl bg-[#F3EFE6] dark:bg-[#132238] border border-[#E2D8C8] dark:border-[#243856]"
                >
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#9A6E1E] dark:text-[#D9AD5B]">
                    {act.category} · {LOCATIONS[act.locationId].name}
                  </div>
                  <h4 className="font-display font-bold text-sm sm:text-base text-[#10213A] dark:text-[#F6F0E6] mt-1">
                    {act.title}
                  </h4>
                  <p className="text-xs text-[#475569] dark:text-[#CBD5E1] mt-1.5 leading-relaxed">
                    {act.description}
                  </p>
                  <div className="text-xs font-mono-tabular font-semibold text-[#295978] dark:text-[#8ECAE6] mt-2">
                    {act.rewardSummary}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'items':
        return (
          <div className="space-y-5">
            <div>
              <h3 className="font-display font-bold text-xl text-[#10213A] dark:text-[#F6F0E6]">
                Key Items, Passes &amp; Collectibles
              </h3>
              <p className="text-sm text-[#475569] dark:text-[#CBD5E1] mt-1">
                Items you discover across Baycrest open new districts and story choices. Currently carrying {state.inventory.length} item(s).
              </p>
            </div>
            <div className="divide-y divide-[#E5DCCD] dark:divide-[#243856] border border-[#E2D8C8] dark:border-[#243856] rounded-xl bg-[#F3EFE6] dark:bg-[#132238]">
              {ITEM_CATALOG.map((item) => {
                const owned = state.inventory.includes(item.name);
                return (
                  <div
                    key={item.name}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <h4 className="font-display font-semibold text-sm text-[#10213A] dark:text-[#F6F0E6]">
                        {item.name}
                      </h4>
                      <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-0.5">
                        Source: {item.source} · {item.purpose}
                      </p>
                    </div>
                    <span className="text-xs font-medium shrink-0 flex items-center gap-1.5 text-[#295978] dark:text-[#8ECAE6]">
                      {owned ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#1F7A53] dark:text-[#6EE7B7]" />
                          <span className="text-[#1F7A53] dark:text-[#6EE7B7]">
                            In Bag
                          </span>
                        </>
                      ) : (
                        <span>Not Yet Found</span>
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        );

      case 'achievements': {
        const unlockedCount = achievements.filter((a) => a.completed).length;
        return (
          <div className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h3 className="font-display font-bold text-xl text-[#10213A] dark:text-[#F6F0E6]">
                  Baycrest Achievements
                </h3>
                <p className="text-sm text-[#475569] dark:text-[#CBD5E1] mt-1">
                  Lifetime milestones recognized across your playthrough.
                </p>
              </div>
              <span className="font-mono-tabular text-xs font-semibold text-[#9A6E1E] dark:text-[#D9AD5B]">
                {unlockedCount} / {achievements.length} Unlocked
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {achievements.map((ach) => (
                <div
                  key={ach.id}
                  className="p-4 rounded-xl bg-[#F3EFE6] dark:bg-[#132238] border border-[#E2D8C8] dark:border-[#243856] flex items-start justify-between gap-3"
                >
                  <div>
                    <h4 className="font-display font-semibold text-sm text-[#10213A] dark:text-[#F6F0E6]">
                      {ach.title}
                    </h4>
                    <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-1">
                      {ach.detail}
                    </p>
                  </div>
                  <span className="text-xs font-medium shrink-0 flex items-center gap-1">
                    {ach.completed ? (
                      <>
                        <Award className="w-4 h-4 text-[#B6862C] dark:text-[#D9AD5B]" />
                        <span className="text-[#1F7A53] dark:text-[#6EE7B7]">
                          Unlocked
                        </span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5 text-[#64748B]" />
                        <span className="text-[#64748B] dark:text-[#94A3B8]">
                          Locked
                        </span>
                      </>
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'cookie_jar': {
        const foundCount = cookieJar.filter((c) => c.completed).length;
        return (
          <div className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h3 className="font-display font-bold text-xl text-[#10213A] dark:text-[#F6F0E6]">
                  The Cookie Jar · Hidden Discoveries
                </h3>
                <p className="text-sm text-[#475569] dark:text-[#CBD5E1] mt-1">
                  Optional secrets, local bulletins, and tucked-away neighborhood interactions waiting around Baycrest.
                </p>
              </div>
              <span className="font-mono-tabular text-xs font-semibold text-[#9A6E1E] dark:text-[#D9AD5B]">
                {foundCount} / {cookieJar.length} Found
              </span>
            </div>

            <div className="divide-y divide-[#E5DCCD] dark:divide-[#243856] border border-[#E2D8C8] dark:border-[#243856] rounded-xl bg-[#F3EFE6] dark:bg-[#132238]">
              {cookieJar.map((item) => (
                <div
                  key={item.id}
                  className="p-4 flex items-start justify-between gap-3"
                >
                  <div>
                    <h4 className="font-display font-semibold text-sm text-[#10213A] dark:text-[#F6F0E6]">
                      {item.title}
                    </h4>
                    <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-1">
                      {item.detail}
                    </p>
                  </div>
                  <span className="text-xs font-medium shrink-0 flex items-center gap-1">
                    {item.completed ? (
                      <>
                        <Cookie className="w-4 h-4 text-[#B6862C] dark:text-[#D9AD5B]" />
                        <span className="text-[#1F7A53] dark:text-[#6EE7B7]">
                          Discovered
                        </span>
                      </>
                    ) : (
                      <span className="text-[#64748B] dark:text-[#94A3B8]">
                        Undiscovered
                      </span>
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'easter_eggs':
        return (
          <div className="space-y-5">
            <div>
              <h3 className="font-display font-bold text-xl text-[#10213A] dark:text-[#F6F0E6]">
                Coastal Lore &amp; Easter Eggs
              </h3>
              <p className="text-sm text-[#475569] dark:text-[#CBD5E1] mt-1">
                Subtle environmental storytelling details woven into Baycrest’s people and districts.
              </p>
            </div>
            <div className="space-y-3">
              {EASTER_EGGS.map((egg) => (
                <div
                  key={egg.id}
                  className="p-4 rounded-xl bg-[#F3EFE6] dark:bg-[#132238] border border-[#E2D8C8] dark:border-[#243856]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-display font-bold text-sm sm:text-base text-[#10213A] dark:text-[#F6F0E6]">
                      {egg.title}
                    </h4>
                    <span className="text-xs text-[#9A6E1E] dark:text-[#D9AD5B] font-medium">
                      {egg.locationHint}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#475569] dark:text-[#CBD5E1] mt-1.5 leading-relaxed">
                    {egg.lore}
                  </p>
                </div>
              ))}
            </div>
          </div>
        );
    }
  };

  return (
    <div
      className={guideDark ? 'dark' : ''}
      data-guide-theme={guideDark ? 'dark' : 'light'}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Game Guide and Content Encyclopedia"
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-2.5 sm:p-6"
      >
        <div className="w-full max-w-5xl max-h-[92dvh] rounded-2xl shadow-2xl border border-[#DFD5C5] dark:border-[#243856] bg-[#FAF7F2] dark:bg-[#0B1524] text-[#10213A] dark:text-[#F6F0E6] flex flex-col overflow-hidden transition-colors duration-200">
          {/* Editorial Top Header */}
          <header className="px-4 sm:px-7 py-4 border-b border-[#E5DCCD] dark:border-[#1E314D] bg-[#F3EFE6] dark:bg-[#0F1C30] flex items-center justify-between gap-4 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              {selectedSection ? (
                <button
                  type="button"
                  onClick={() => setSelectedSection(null)}
                  aria-label="Back to Guide Index"
                  className="min-h-[44px] px-2.5 sm:px-3 py-2 rounded-xl bg-[#FAF7F2] dark:bg-[#162742] hover:bg-[#EAE2D3] dark:hover:bg-[#1E3456] border border-[#D8CDBE] dark:border-[#2A4166] text-[#10213A] dark:text-[#F6F0E6] text-xs sm:text-sm font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ArrowLeft className="w-4 h-4 text-[#295978] dark:text-[#8ECAE6]" />
                  <span className="sm:hidden">Index</span>
                  <span className="hidden sm:inline">Guide Index</span>
                </button>
              ) : (
                <div className="w-10 h-10 rounded-xl bg-[#10213A] dark:bg-[#D9AD5B] text-[#FAF7F2] dark:text-[#0B1524] flex items-center justify-center shrink-0">
                  <BookOpen className="w-5 h-5" />
                </div>
              )}

              <div className="min-w-0">
                <h2 className="font-display font-bold text-base sm:text-lg text-[#10213A] dark:text-[#F6F0E6] truncate">
                  {activeMeta ? activeMeta.label : 'Baycrest Encyclopedia'}
                </h2>
                <p className="text-xs text-[#475569] dark:text-[#94A3B8] truncate">
                  {activeMeta
                    ? `${activeMeta.category === 'gameplay' ? 'GAMEPLAY' : 'CONTENT'} · ${activeMeta.subtitle}`
                    : 'Player Handbook, Progression Tracker & World Compendium'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setGuideDark((d) => !d)}
                aria-label={
                  guideDark ? 'Switch guide to light ivory theme' : 'Switch guide to dark navy theme'
                }
                title={guideDark ? 'Ivory Daylight Mode' : 'Midnight Navy Mode'}
                className="min-h-[44px] min-w-[44px] px-3 rounded-xl bg-[#FAF7F2] dark:bg-[#162742] hover:bg-[#EAE2D3] dark:hover:bg-[#1E3456] border border-[#D8CDBE] dark:border-[#2A4166] text-[#10213A] dark:text-[#F6F0E6] text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                {guideDark ? (
                  <Sun className="w-4 h-4 text-[#D9AD5B]" />
                ) : (
                  <Moon className="w-4 h-4 text-[#295978]" />
                )}
                <span className="hidden sm:inline">
                  {guideDark ? 'Ivory' : 'Night'}
                </span>
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close Game Guide"
                className="min-h-[44px] min-w-[44px] rounded-xl bg-[#FAF7F2] dark:bg-[#162742] hover:bg-[#EAE2D3] dark:hover:bg-[#1E3456] border border-[#D8CDBE] dark:border-[#2A4166] text-[#10213A] dark:text-[#F6F0E6] flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </header>

          {/* Body: Two-Column Index OR Editorial Reader */}
          {!selectedSection ? (
            <div className="flex-1 overflow-y-auto p-4 sm:p-7 anim-guide-in">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* GAMEPLAY PANEL */}
                {(() => {
                  const cat = GUIDE_CATEGORIES[0];
                  return (
                    <section
                      aria-label="GAMEPLAY"
                      className="rounded-2xl bg-[#F3EFE6] dark:bg-[#0F1C30] border border-[#E2D8C8] dark:border-[#243856] p-5 sm:p-6 flex flex-col"
                    >
                      <div className="flex items-start gap-3 pb-4 border-b border-[#E2D8C8] dark:border-[#243856]">
                        <div className="w-10 h-10 rounded-xl bg-[#FAF7F2] dark:bg-[#162742] border border-[#D8CDBE] dark:border-[#2A4166] text-[#295978] dark:text-[#D9AD5B] flex items-center justify-center shrink-0">
                          <Compass className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-display font-bold text-base tracking-wide text-[#10213A] dark:text-[#F6F0E6]">
                            {cat.heading}
                          </h3>
                          <p className="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8] mt-1 leading-relaxed">
                            {cat.description}
                          </p>
                        </div>
                      </div>

                      <nav aria-label="Gameplay guide links" className="mt-4 space-y-2">
                        {gameplayItems.map((item) => {
                          const Icon = getGuideItemIcon(item.id);
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => setSelectedSection(item.id)}
                              className="group w-full min-h-[54px] px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] dark:bg-[#132238] hover:bg-[#E8EFF4] dark:hover:bg-[#1B2F4D] border border-[#E5DCCD] dark:border-[#223654] hover:border-[#295978]/40 dark:hover:border-[#D9AD5B]/50 text-left flex items-center justify-between gap-3 transition-colors duration-150 cursor-pointer"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <span className="w-8 h-8 rounded-lg bg-[#F3EFE6] dark:bg-[#0F1C30] text-[#295978] dark:text-[#D9AD5B] flex items-center justify-center shrink-0 transition-colors">
                                  <Icon className="w-4 h-4" />
                                </span>
                                <div className="min-w-0">
                                  <div className="font-display font-semibold text-sm text-[#10213A] dark:text-[#F6F0E6] truncate">
                                    {item.label}
                                  </div>
                                  <div className="text-xs text-[#64748B] dark:text-[#94A3B8] truncate">
                                    {item.subtitle}
                                  </div>
                                </div>
                              </div>
                              <ChevronRight className="w-4 h-4 text-[#94A3B8] group-hover:text-[#295978] dark:group-hover:text-[#D9AD5B] shrink-0 transition-colors" />
                            </button>
                          );
                        })}
                      </nav>
                    </section>
                  );
                })()}

                {/* CONTENT PANEL */}
                {(() => {
                  const cat = GUIDE_CATEGORIES[1];
                  return (
                    <section
                      aria-label="CONTENT"
                      className="rounded-2xl bg-[#F3EFE6] dark:bg-[#0F1C30] border border-[#E2D8C8] dark:border-[#243856] p-5 sm:p-6 flex flex-col"
                    >
                      <div className="flex items-start gap-3 pb-4 border-b border-[#E2D8C8] dark:border-[#243856]">
                        <div className="w-10 h-10 rounded-xl bg-[#FAF7F2] dark:bg-[#162742] border border-[#D8CDBE] dark:border-[#2A4166] text-[#B6862C] dark:text-[#D9AD5B] flex items-center justify-center shrink-0">
                          <BookMarked className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-display font-bold text-base tracking-wide text-[#10213A] dark:text-[#F6F0E6]">
                            {cat.heading}
                          </h3>
                          <p className="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8] mt-1 leading-relaxed">
                            {cat.description}
                          </p>
                        </div>
                      </div>

                      <nav aria-label="Content guide links" className="mt-4 space-y-2">
                        {contentItems.map((item) => {
                          const Icon = getGuideItemIcon(item.id);
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => setSelectedSection(item.id)}
                              className="group w-full min-h-[54px] px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] dark:bg-[#132238] hover:bg-[#E8EFF4] dark:hover:bg-[#1B2F4D] border border-[#E5DCCD] dark:border-[#223654] hover:border-[#295978]/40 dark:hover:border-[#D9AD5B]/50 text-left flex items-center justify-between gap-3 transition-colors duration-150 cursor-pointer"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <span className="w-8 h-8 rounded-lg bg-[#F3EFE6] dark:bg-[#0F1C30] text-[#295978] dark:text-[#D9AD5B] flex items-center justify-center shrink-0 transition-colors">
                                  <Icon className="w-4 h-4" />
                                </span>
                                <div className="min-w-0">
                                  <div className="font-display font-semibold text-sm text-[#10213A] dark:text-[#F6F0E6] truncate">
                                    {item.label}
                                  </div>
                                  <div className="text-xs text-[#64748B] dark:text-[#94A3B8] truncate">
                                    {item.subtitle}
                                  </div>
                                </div>
                              </div>
                              <ChevronRight className="w-4 h-4 text-[#94A3B8] group-hover:text-[#295978] dark:group-hover:text-[#D9AD5B] shrink-0 transition-colors" />
                            </button>
                          );
                        })}
                      </nav>
                    </section>
                  );
                })()}
              </div>
            </div>
          ) : (
            <div className="flex-1 overflow-hidden flex flex-col lg:flex-row">
              {/* Mobile Quick Topic Switcher */}
              <div className="lg:hidden px-3 py-2 border-b border-[#E5DCCD] dark:border-[#1E314D] bg-[#F3EFE6] dark:bg-[#0F1C30] flex items-center gap-1.5 overflow-x-auto shrink-0">
                {GUIDE_NAV_ITEMS.map((item) => {
                  const active = selectedSection === item.id;
                  return (
                    <button
                      key={`mob-${item.id}`}
                      ref={(el) => {
                        mobileTabRefs.current[item.id] = el;
                      }}
                      type="button"
                      onClick={() => setSelectedSection(item.id)}
                      aria-current={active ? 'page' : undefined}
                      className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#10213A] dark:bg-[#D9AD5B] text-[#FAF7F2] dark:text-[#0B1524]'
                          : 'bg-[#FAF7F2] dark:bg-[#162742] text-[#334155] dark:text-[#CBD5E1] border border-[#E2D8C8] dark:border-[#243856]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              {/* Desktop Sidebar Navigation Rail */}
              <aside className="hidden lg:block w-68 border-r border-[#E5DCCD] dark:border-[#1E314D] bg-[#F3EFE6] dark:bg-[#0F1C30] overflow-y-auto p-4 space-y-5 shrink-0">
                {[
                  { label: 'GAMEPLAY', items: gameplayItems },
                  { label: 'CONTENT', items: contentItems },
                ].map((group) => (
                  <div key={group.label} className="space-y-1.5">
                    <div className="px-2 text-[11px] font-bold tracking-widest text-[#64748B] dark:text-[#94A3B8]">
                      {group.label}
                    </div>
                    {group.items.map((item) => {
                      const Icon = getGuideItemIcon(item.id);
                      const active = selectedSection === item.id;
                      return (
                        <button
                          key={`rail-${item.id}`}
                          type="button"
                          onClick={() => setSelectedSection(item.id)}
                          aria-current={active ? 'page' : undefined}
                          className={`w-full min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 transition-colors duration-150 cursor-pointer ${
                            active
                              ? 'bg-[#10213A] dark:bg-[#D9AD5B] text-[#FAF7F2] dark:text-[#0B1524]'
                              : 'text-[#334155] dark:text-[#CBD5E1] hover:bg-[#E8EFF4] dark:hover:bg-[#1B2F4D]'
                          }`}
                        >
                          <span className="flex items-center gap-2.5 truncate">
                            <Icon className="w-4 h-4 shrink-0" />
                            <span className="truncate">{item.label}</span>
                          </span>
                          <ChevronRight className="w-3.5 h-3.5 shrink-0 opacity-70" />
                        </button>
                      );
                    })}
                  </div>
                ))}
              </aside>

              {/* Main Reader Canvas */}
              <article
                key={selectedSection}
                className="flex-1 overflow-y-auto p-4 sm:p-7 anim-guide-in"
              >
                {renderSectionContent(selectedSection)}
              </article>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
