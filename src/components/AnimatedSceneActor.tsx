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
  depthScale: number;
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
  depthScale,
  onTalk,
}) => {
  const animClass = getPoseClass(routine.pose);

  return (
    <div
      className="npc-scene-anchor absolute"
      style={{
        left: `clamp(8%, ${xPercent}%, 92%)`,
        top: isSpeaking ? '42%' : `clamp(48%, ${yPercent}%, 88%)`,
        zIndex: isSpeaking ? 200 : 100 + Math.round(yPercent),
        '--npc-depth-scale': depthScale,
      } as React.CSSProperties}
      data-character-anchor={npc.id}
      data-depth-scale={depthScale.toFixed(2)}
    >
      <span className="npc-scene-shadow" aria-hidden="true" />
      <button
        type="button"
        onClick={onTalk}
        aria-label={`Talk to ${npc.name} (${routine.activity})`}
        aria-pressed={isSpeaking}
        data-character-actor={npc.id}
        data-speaking={isSpeaking ? 'true' : 'false'}
        data-in-dialogue={isDialogueOpen ? 'true' : 'false'}
        className={`npc-scene-actor group ${isSpeaking ? 'is-speaking' : ''}`}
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
      </button>

      <div data-mobile-hide-label="true" className="npc-scene-caption">
        <span>{npc.shortName}</span>
        <span className="hidden lg:inline">{routine.activity}</span>
      </div>
    </div>
  );
};
