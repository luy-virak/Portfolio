import { BubbleElements } from '@/scene/engine/PlanetEngine';

interface WorldSpeechBubblesProps {
  bubbleRefs: React.MutableRefObject<BubbleElements>;
}

export function WorldSpeechBubbles({ bubbleRefs }: WorldSpeechBubblesProps) {
  return (
    <>
      <div
        ref={(el) => {
          bubbleRefs.current.suv = el;
        }}
        className="world-bubble"
      >
        my trusty ride!
      </div>
      <div
        ref={(el) => {
          bubbleRefs.current.dog = el;
        }}
        className="world-bubble"
      >
        woof! 🐾
      </div>
      <div
        ref={(el) => {
          bubbleRefs.current.npc = el;
        }}
        className="world-bubble"
      >
        hi there! 👋
      </div>
    </>
  );
}
