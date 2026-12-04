import { useRef, useState } from 'react';

interface TouchJoystickProps {
  onMove: (x: number, y: number) => void;
  onJump: () => void;
}

const MAX_RADIUS = 38;

/**
 * 360° analog papercraft touch joystick + Jump button for iPhone, iPad, and Android devices.
 */
export function TouchJoystick({ onMove, onJump }: TouchJoystickProps) {
  const baseRef = useRef<HTMLDivElement>(null);
  const activePointerId = useRef<number | null>(null);
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const updateFromPointer = (clientX: number, clientY: number) => {
    const base = baseRef.current;
    if (!base) return;
    const rect = base.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > MAX_RADIUS) {
      dx = (dx / dist) * MAX_RADIUS;
      dy = (dy / dist) * MAX_RADIUS;
    }

    setKnobOffset({ x: dx, y: dy });
    onMove(dx / MAX_RADIUS, dy / MAX_RADIUS);
  };

  const resetStick = () => {
    activePointerId.current = null;
    setIsDragging(false);
    setKnobOffset({ x: 0, y: 0 });
    onMove(0, 0);
  };

  return (
    <div className="pointer-events-auto flex items-end gap-3 select-none touch-none origin-bottom-left [@media(max-height:500px)]:scale-90">
      {/* Circular 360° Analog Joystick */}
      <div
        ref={baseRef}
        aria-label="Movement Joystick"
        onPointerDown={(e) => {
          e.preventDefault();
          e.stopPropagation();
          e.currentTarget.setPointerCapture(e.pointerId);
          activePointerId.current = e.pointerId;
          setIsDragging(true);
          updateFromPointer(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (activePointerId.current !== e.pointerId) return;
          e.preventDefault();
          e.stopPropagation();
          updateFromPointer(e.clientX, e.clientY);
        }}
        onPointerUp={(e) => {
          if (activePointerId.current !== e.pointerId) return;
          e.stopPropagation();
          resetStick();
        }}
        onPointerCancel={(e) => {
          if (activePointerId.current !== e.pointerId) return;
          resetStick();
        }}
        className="joystick-base relative w-[112px] h-[112px] rounded-full flex items-center justify-center touch-none cursor-grab active:cursor-grabbing"
      >
        {/* Subtle cardinal direction dots */}
        <span className="pointer-events-none absolute top-2.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#214e41]/35" />
        <span className="pointer-events-none absolute bottom-2.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#214e41]/35" />
        <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#214e41]/35" />
        <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#214e41]/35" />

        {/* Draggable Thumb Knob */}
        <div
          style={{
            transform: `translate3d(${knobOffset.x}px, ${knobOffset.y}px, 0)`,
            transition: isDragging ? 'none' : 'transform 140ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="joystick-knob pointer-events-none w-12 h-12 rounded-full flex items-center justify-center"
        >
          <span className="w-3.5 h-3.5 rounded-full bg-[#214e41]/25" />
        </div>
      </div>

      {/* Dedicated Mobile Jump Button */}
      <button
        type="button"
        aria-label="Jump"
        onPointerDown={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onJump();
        }}
        className="keycap w-14 h-14 rounded-full font-poster font-bold text-xs tracking-wide flex items-center justify-center touch-none"
      >
        Jump
      </button>
    </div>
  );
}
