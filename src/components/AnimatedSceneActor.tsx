import React from 'react';
import {
  Briefcase,
  Coffee,
  Dumbbell,
  Footprints,
  MessageCircle,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { NPC_PORTRAITS } from '../game/assets';
import { AnimationPose, NpcDefinition, NpcRoutineResult } from '../game/types';
import { SafeImage } from './SafeImage';

interface AnimatedSceneActorProps {
  npc: NpcDefinition;
  routine: NpcRoutineResult;
  hasQuestHook: boolean;
  xPercent: number;
  yPercent: number;
  onTalk: () => void;
}

function getPoseClass(pose: AnimationPose): string {
  return `anim-actor-${pose}`;
}

function getActivityPropIcon(pose: AnimationPose) {
  switch (pose) {
    case 'drinking':
      return Coffee;
    case 'eating':
    case 'cooking':
      return Utensils;
    case 'exercising':
      return Dumbbell;
    case 'walking':
      return Footprints;
    case 'working':
      return Briefcase;
    default:
      return Sparkles;
  }
}

export const AnimatedSceneActor: React.FC<AnimatedSceneActorProps> = ({
  npc,
  routine,
  hasQuestHook,
  xPercent,
  yPercent,
  onTalk,
}) => {
  const PropIcon = getActivityPropIcon(routine.pose);
  const animClass = getPoseClass(routine.pose);

  return (
    <button
      type="button"
      onClick={onTalk}
      aria-label={`Talk to ${npc.name} (${routine.activity})`}
      style={{
        left: `${xPercent}%`,
        top: `${yPercent}%`,
      }}
      className="group absolute -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center cursor-pointer transition-transform duration-200 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-amber-300"
    >
      <div className={`relative ${animClass}`}>
        <div className="relative w-12 h-15 sm:w-14 sm:h-17 lg:w-24 lg:h-32 rounded-xl lg:rounded-2xl overflow-hidden border-2 border-white/90 shadow-2xl bg-slate-800">
          <SafeImage
            src={NPC_PORTRAITS[npc.id]}
            alt={npc.name}
            className="w-full h-full object-cover object-top"
            fallbackLabel={npc.name}
          />
          {hasQuestHook && (
            <span
              className="absolute top-1 right-1 lg:top-1.5 lg:right-1.5 w-4 h-4 lg:w-6 lg:h-6 rounded-full bg-amber-400 text-slate-950 font-display font-extrabold text-[10px] lg:text-xs flex items-center justify-center shadow"
              aria-hidden="true"
            >
              !
            </span>
          )}
          {/* Subtle Activity Prop Badge */}
          <span
            className="hidden sm:flex absolute bottom-1 right-1 lg:bottom-1.5 lg:right-1.5 w-4 h-4 lg:w-6 lg:h-6 rounded-md lg:rounded-lg bg-slate-950/90 border border-slate-700 text-amber-300 items-center justify-center shadow"
            aria-hidden="true"
          >
            <PropIcon className="w-2.5 h-2.5 lg:w-3.5 lg:h-3.5" />
          </span>
        </div>
      </div>

      {/* Name & Live Activity Caption */}
      <div className="mt-1 px-1.5 sm:px-2 py-0.5 lg:mt-1.5 lg:px-2.5 lg:py-1 rounded-lg lg:rounded-xl bg-slate-950/95 border border-slate-700 text-center shadow-lg max-w-[82px] sm:max-w-[100px] lg:max-w-[165px]">
        <div className="text-[11px] lg:text-xs font-display font-bold text-white whitespace-nowrap flex items-center justify-center gap-1">
          <MessageCircle className="w-2.5 h-2.5 lg:w-3 lg:h-3 text-amber-300 shrink-0" />
          <span className="truncate">{npc.shortName}</span>
        </div>
        <div className="hidden lg:block text-[10px] text-slate-300 truncate leading-tight mt-0.5">
          {routine.activity}
        </div>
      </div>
    </button>
  );
};
