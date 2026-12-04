import { useEffect, useState } from 'react';
import { Home, X } from 'lucide-react';
import { ControlKeyCode, ZoneId } from '@shared/types/portfolio';
import { ZONES } from '@/config/planet.config';
import { TouchJoystick } from './TouchJoystick';

interface ExploreHudProps {
  visible: boolean;
  locationLabel: string;
  activeNavZone: ZoneId | null;
  activeCardZone: ZoneId | null;
  pressedKeys: Record<ControlKeyCode, boolean>;
  onSelectZone: (zoneId: ZoneId) => void;
  onBackHome: () => void;
  onCloseCard: () => void;
  onReadMore: (zoneId: ZoneId) => void;
  onVirtualKey: (code: ControlKeyCode, pressed: boolean) => void;
  onJoystickMove: (x: number, y: number) => void;
  onJoystickJump: () => void;
}

const NAV_ITEMS: {
  id: ZoneId;
  label: string;
  dotColor: string;
  activeBg: string;
  activeDot: string;
}[] = [
  {
    id: 'about',
    label: 'About Me',
    dotColor: 'bg-[#2b4c3f]',
    activeBg: 'bg-[#2b4c3f] text-[#fff9ee] border-b-2 border-[#1b332a]',
    activeDot: 'bg-emerald-300',
  },
  {
    id: 'experience',
    label: 'Job Experience',
    dotColor: 'bg-[#a6341d]',
    activeBg: 'bg-[#a6341d] text-[#fff9ee] border-b-2 border-[#751f0f]',
    activeDot: 'bg-amber-200',
  },
  {
    id: 'work',
    label: 'My Work',
    dotColor: 'bg-[#2d587b]',
    activeBg: 'bg-[#2d587b] text-[#fff9ee] border-b-2 border-[#1e3d57]',
    activeDot: 'bg-sky-300',
  },
  {
    id: 'contact',
    label: 'Contact',
    dotColor: 'bg-[#c45e22]',
    activeBg: 'bg-[#d3543a] text-[#fff9ee] border-b-2 border-[#9e3722]',
    activeDot: 'bg-amber-200',
  },
];

function detectTouchOrMobile(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(pointer: coarse)').matches ||
    navigator.maxTouchPoints > 0 ||
    window.innerWidth < 1024
  );
}

export function ExploreHud({
  visible,
  locationLabel,
  activeNavZone,
  activeCardZone,
  pressedKeys,
  onSelectZone,
  onBackHome,
  onCloseCard,
  onReadMore,
  onVirtualKey,
  onJoystickMove,
  onJoystickJump,
}: ExploreHudProps) {
  const [isTouchDevice, setIsTouchDevice] = useState<boolean>(detectTouchOrMobile);
  const cardZone = activeCardZone ? ZONES[activeCardZone] : null;

  useEffect(() => {
    const update = () => setIsTouchDevice(detectTouchOrMobile());
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const keyHandlers = (code: ControlKeyCode) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      onVirtualKey(code, true);
    },
    onPointerUp: () => onVirtualKey(code, false),
    onPointerLeave: () => onVirtualKey(code, false),
    onPointerCancel: () => onVirtualKey(code, false),
  });

  return (
    <div
      className={`ui-fade fixed inset-0 z-20 pointer-events-none flex flex-col justify-between pl-[max(0.875rem,env(safe-area-inset-left))] pr-[max(0.875rem,env(safe-area-inset-right))] pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:p-6 [@media(max-height:500px)]:py-2.5 ${
        visible ? '' : 'ui-hidden'
      }`}
    >
      {/* Top Bar: Zero-overlap responsive header for Phone, iPad & Desktop */}
      <div className="relative flex flex-col items-center w-full gap-2 sm:gap-0">
        {/* Mobile compact header row (left: YOU'RE AT, right: Virak's World) */}
        <div className="w-full flex items-center justify-between sm:block">
          <div className="sm:absolute sm:left-0 sm:top-0 pointer-events-none">
            <div className="text-[9px] sm:text-[10px] font-extrabold tracking-[0.18em] uppercase text-[#1A4A53]/75">
              YOU&apos;RE AT
            </div>
            <div className="font-headline text-sm sm:text-xl font-extrabold text-[#1D2A2C] leading-tight">
              {locationLabel}
            </div>
          </div>

          <div className="sm:text-center font-headline text-xl sm:text-3xl font-extrabold title-stroke tracking-[-0.02em] select-none">
            Virak’s World
          </div>
        </div>

        {/* 4 Torn-Paper Nav Pills */}
        <nav
          className="sm:mt-2 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 pointer-events-auto"
          aria-label="Explore navigation"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeNavZone === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectZone(item.id)}
                className={`touch-manipulation torn-paper craft-shadow craft-shadow-pressed px-2.5 py-1.5 sm:px-3 font-headline font-bold text-[11px] sm:text-xs tracking-wide flex items-center gap-1.5 transition-all duration-200 border-t border-[#fff9ec] cursor-pointer ${
                  isActive
                    ? item.activeBg
                    : 'bg-[#f5e6cc] hover:bg-[#faeed6] active:bg-[#ebd7b8] text-[#2c1d11] border-b border-[#cfae7d]'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    isActive ? item.activeDot : item.dotColor
                  }`}
                />
                <span>{item.label}</span>
                <span className="opacity-75">&gt;</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Right-Side Floating Cream Paper Info Card (responsive on mobile & landscape) */}
      <aside
        className={`info-card-panel fixed right-3 sm:right-6 top-1/2 -translate-y-1/2 w-[calc(100%-1.5rem)] max-w-[290px] sm:max-w-[300px] pointer-events-auto z-30 ${
          cardZone ? '' : 'card-hidden'
        }`}
      >
        <div className="paper-card rounded-[3px] sm:-rotate-[0.6deg] p-4 sm:p-6 max-h-[62dvh] overflow-y-auto relative">
          <button
            type="button"
            onClick={onCloseCard}
            aria-label="Close card"
            className="absolute top-3.5 right-3.5 w-7 h-7 rounded-md hover:bg-[#214e41]/10 flex items-center justify-center text-[#214e41]/80 hover:text-[#214e41] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4 stroke-[2.8]" />
          </button>

          <div className="text-[10px] font-extrabold tracking-[0.14em] uppercase text-[#7a6f5d] mb-1">
            {cardZone?.eyebrow ?? 'ABOUT ME'}
          </div>
          <h2 className="font-poster font-bold text-[26px] leading-tight text-[#214e41] mb-2">
            {cardZone?.title ?? 'About Me'}
          </h2>
          <p className="text-[13.5px] font-semibold text-[#2d433a] leading-relaxed mb-5">
            {cardZone?.summary ?? ''}
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => cardZone && onReadMore(cardZone.id)}
              className="torn-strip-btn bg-[#ecd18d] text-[#214e41] px-4 py-2 text-xs font-extrabold flex items-center gap-1 cursor-pointer"
            >
              <span>Read more</span>
              <span>&gt;</span>
            </button>
            <button
              type="button"
              onClick={onCloseCard}
              className="torn-strip-btn bg-[#e3d5b8] text-[#214e41] px-4 py-2 text-xs font-extrabold flex items-center gap-1 cursor-pointer"
            >
              <span>Keep wandering</span>
              <span>&gt;</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Bottom Bar: Touch Joystick (Mobile/iPad) OR Torn-Paper WASD + Space Jump (Desktop) + Back Home */}
      <div className="flex items-end justify-between gap-3 w-full">
        {isTouchDevice ? (
          <TouchJoystick onMove={onJoystickMove} onJump={onJoystickJump} />
        ) : (
          <div className="pointer-events-auto flex flex-col items-start gap-1.5">
            <div className="flex flex-col items-center gap-1">
              <button
                type="button"
                aria-label="Move Forward"
                {...keyHandlers('KeyW')}
                className={`keycap w-8 h-8 text-xs font-extrabold flex items-center justify-center ${
                  pressedKeys.KeyW ? 'pressed' : ''
                }`}
              >
                W
              </button>
              <div className="flex gap-1">
                {(['KeyA', 'KeyS', 'KeyD'] as const).map((code) => (
                  <button
                    key={code}
                    type="button"
                    aria-label={`Move ${code.replace('Key', '')}`}
                    {...keyHandlers(code)}
                    className={`keycap w-8 h-8 text-xs font-extrabold flex items-center justify-center ${
                      pressedKeys[code] ? 'pressed' : ''
                    }`}
                  >
                    {code.replace('Key', '')}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              aria-label="Jump"
              {...keyHandlers('Space')}
              className={`keycap w-[108px] h-7 text-[11px] font-extrabold flex items-center justify-center gap-1 ${
                pressedKeys.Space ? 'pressed' : ''
              }`}
            >
              <span>Space</span>
              <span className="opacity-45">|</span>
              <span>Jump</span>
            </button>
          </div>
        )}

        <div className="pointer-events-auto">
          <button
            type="button"
            onClick={onBackHome}
            className="touch-manipulation torn-paper craft-shadow craft-shadow-pressed px-4 py-2 sm:px-5 sm:py-2.5 bg-[#fceecf] hover:bg-[#fff5dc] active:bg-[#f3dfbf] text-[#2c1d11] font-headline font-bold text-xs sm:text-sm tracking-wide flex items-center gap-2 transition-all duration-200 border-t border-[#fff9ec] border-b border-[#ddbe8d] cursor-pointer"
          >
            <Home className="w-4 h-4 text-[#d3543a]" />
            <span>Back Home</span>
          </button>
        </div>
      </div>
    </div>
  );
}
