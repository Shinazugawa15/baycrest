import React from 'react';
import { NPC_SPRITES } from '../game/assets';
import { AnimationPose, NpcDefinition, NpcRoutineResult } from '../game/types';

interface AnimatedSceneActorProps {
  npc: NpcDefinition;
  routine: NpcRoutineResult;
  hasQuestHook: boolean;
  isSpeaking: boolean;
  isDialogueOpen: boolean;
  xPercent: number;
  yPercent: number;
  onTalk: () => void;
}

function getPoseClass(pose: AnimationPose): string {
  return `anim-actor-${pose}`;
}

export const AnimatedSceneActor: React.FC<AnimatedSceneActorProps> = ({
  npc,
  routine,
  hasQuestHook,
  isSpeaking,
  isDialogueOpen,
  xPercent,
  yPercent,
  onTalk,
}) => {
  const animClass = getPoseClass(routine.pose);

  return (
    <button
      type="button"
      onClick={onTalk}
      aria-label={`Talk to ${npc.name} (${routine.activity})`}
      aria-pressed={isSpeaking}
      data-character-actor={npc.id}
      data-speaking={isSpeaking ? 'true' : 'false'}
      data-in-dialogue={isDialogueOpen ? 'true' : 'false'}
      style={{
        left: `clamp(8%, ${xPercent}%, 92%)`,
        top: isSpeaking
          ? undefined
          : isDialogueOpen
            ? undefined
            : `clamp(12%, ${yPercent}%, 86%)`,
      }}
      className={`npc-scene-actor group absolute -translate-x-1/2 z-20 flex flex-col items-center cursor-pointer ${isSpeaking ? 'is-speaking -translate-y-full' : '-translate-y-1/2'} ${isDialogueOpen ? 'is-in-dialogue' : ''}`}
    >
      <img
        src={NPC_SPRITES[npc.id]}
        alt=""
        aria-hidden="true"
        draggable={false}
        className={`npc-scene-sprite ${isSpeaking ? 'npc-scene-sprite-speaking' : ''} ${animClass}`}
        onError={(event) => {
          event.currentTarget.hidden = true;
        }}
      />

      {hasQuestHook && !isSpeaking && (
        <span className="npc-scene-quest-marker" aria-hidden="true">
          !
        </span>
      )}

      {/* Name & Live Activity Caption */}
      <div data-mobile-hide-label="true" className="npc-scene-caption">
        <span>{npc.shortName}</span>
        <span className="hidden lg:inline">{routine.activity}</span>
      </div>
    </button>
  );
};
