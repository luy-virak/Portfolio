import { Compass } from 'lucide-react';
import { ZoneId } from '@shared/types/portfolio';

interface LandingHudProps {
  visible: boolean;
  onExplore: () => void;
  onSelectZone: (zoneId: ZoneId) => void;
}

const NAV_ITEMS: { id: ZoneId; label: string; dotColor: string }[] = [
  { id: 'about', label: 'About Me', dotColor: 'bg-[#2b4c3f]' },
  { id: 'experience', label: 'Job Experience', dotColor: 'bg-[#a6341d]' },
  { id: 'work', label: 'My Work', dotColor: 'bg-[#2d587b]' },
  { id: 'contact', label: 'Contact', dotColor: 'bg-[#c45e22]' },
];

export function LandingHud({ visible, onExplore, onSelectZone }: LandingHudProps) {
  return (
    <div
      className={`ui-fade fixed inset-0 z-20 pointer-events-none flex flex-col justify-between pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-8 [@media(max-height:500px)]:py-3 ${
        visible ? '' : 'ui-hidden'
      }`}
    >
      {/* Top-Center Title + Torn-Paper Explore World CTA */}
      <div className="flex flex-col items-center pointer-events-auto mt-1 sm:mt-2 [@media(max-height:500px)]:mt-0">
        <h1 className="font-headline text-3xl sm:text-5xl md:text-[54px] [@media(max-height:500px)]:text-3xl font-extrabold tracking-[-0.03em] text-center title-stroke mb-2 sm:mb-3 select-none">
          Virak’s World
        </h1>
        <button
          type="button"
          onClick={onExplore}
          className="touch-manipulation torn-paper craft-shadow craft-shadow-pressed px-5 py-2 sm:px-6 sm:py-2.5 bg-[#fceecf] hover:bg-[#fff5dc] active:bg-[#f3dfbf] text-[#2c1d11] font-headline font-bold text-sm sm:text-base tracking-wide flex items-center gap-1.5 transition-all duration-200 border-t border-[#fff9ec] border-b border-[#ddbe8d] cursor-pointer"
        >
          <Compass className="w-4 h-4 text-[#d3543a]" />
          <span>Explore World</span>
          <span className="text-sm font-bold opacity-80">&gt;</span>
        </button>
      </div>

      {/* Bottom Row: 4 Torn-Paper Nav Buttons Centered (No Back Home button on Home page) */}
      <div className="relative flex items-center justify-center w-full pointer-events-none mb-1">
        <nav
          aria-label="Portfolio Sections"
          className="grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center gap-2 sm:gap-3 md:gap-4 pointer-events-auto w-full max-w-[360px] sm:max-w-none"
        >
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectZone(item.id)}
              className="touch-manipulation torn-paper craft-shadow craft-shadow-pressed px-3.5 py-2 sm:px-5 sm:py-2.5 bg-[#f5e6cc] hover:bg-[#faeed6] active:bg-[#ebd7b8] text-[#2c1d11] font-headline font-bold text-xs sm:text-sm tracking-wide flex items-center justify-center gap-1.5 sm:gap-2 transition-all duration-200 border-t border-[#fff9ec] border-b border-[#cfae7d] cursor-pointer"
            >
              <span className={`w-2 h-2 rounded-full shrink-0 ${item.dotColor}`} />
              <span>{item.label}</span>
              <span className="text-xs font-bold opacity-75">&gt;</span>
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}
