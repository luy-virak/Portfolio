import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { ZoneId } from '@shared/types/portfolio';
import { soundService } from '@/services/sound.service';
import { AboutScrapbook } from './AboutScrapbook';
import { ContactScrapbook } from './ContactScrapbook';
import { ExperienceScrapbook } from './ExperienceScrapbook';
import { WorkScrapbook } from './WorkScrapbook';

interface ScrapbookModalProps {
  open: boolean;
  zoneId: ZoneId;
  onBack: () => void;
  onNavigateZone: (nextZone: ZoneId) => void;
}

const NEXT_SECTION: Partial<Record<ZoneId, { label: string; next: ZoneId }>> = {
  about: { label: 'Job Experience >', next: 'experience' },
  experience: { label: 'Explore My Work >', next: 'work' },
  work: { label: 'Contact Me >', next: 'contact' },
};

export function ScrapbookModal({
  open,
  zoneId,
  onBack,
  onNavigateZone,
}: ScrapbookModalProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [open, zoneId]);

  const nextAction = NEXT_SECTION[zoneId];

  return (
    <div
      className={`scrapbook-overlay fixed inset-0 z-50 flex items-center justify-center pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-6 md:p-8 ${
        open ? '' : 'modal-hidden'
      }`}
      aria-hidden={!open}
      onClick={() => {
        soundService.playClick();
        onBack();
      }}
    >
      {/* Centered Cream Scrapbook Paper Card overlaying the live 3D world */}
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[680px] max-h-[86dvh] flex flex-col pt-3"
      >
        {/* Centered Translucent Masking Tape Strip at Top Edge */}
        <div
          aria-hidden="true"
          className="scrapbook-top-tape pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 z-30 w-24 sm:w-28 h-6 -rotate-1"
        />

        {/* Scrapbook Cream Sheet */}
        <article className="scrapbook-sheet relative flex-1 min-h-0 flex flex-col rounded-[4px] overflow-hidden">
          {/* Top-Right ESC Close Button */}
          <button
            type="button"
            onClick={onBack}
            title="Close (ESC)"
            className="absolute top-3.5 right-3.5 sm:top-5 sm:right-5 z-20 pill-cream rounded-lg px-2.5 py-1 text-[11px] font-extrabold tracking-wide text-[#214e41] flex items-center gap-1 cursor-pointer"
          >
            <span>ESC</span>
            <X className="w-3.5 h-3.5 stroke-[2.6]" />
          </button>

          {/* Scrollable Scrapbook Content */}
          <div
            ref={scrollRef}
            className="scrapbook-scroll touch-pan-y flex-1 min-h-0 overflow-y-auto px-5 sm:px-11 pt-8 sm:pt-10 pb-8 sm:pb-10"
          >
            <div className="text-[10px] sm:text-[11px] font-extrabold tracking-[0.18em] uppercase text-[#7c705e] mb-2">
              A PAGE FROM MY SCRAPBOOK
            </div>

            {zoneId === 'about' && <AboutScrapbook />}
            {zoneId === 'experience' && <ExperienceScrapbook />}
            {zoneId === 'work' && <WorkScrapbook onExploreWorld={onBack} />}
            {zoneId === 'contact' && <ContactScrapbook />}

            {nextAction && (
              <div className="mt-8 pt-5 border-t-2 border-dotted border-[#c9bda6] flex justify-end">
                <button
                  type="button"
                  onClick={() => onNavigateZone(nextAction.next)}
                  className="pill-apricot rounded-xl px-4 py-2 text-xs sm:text-sm font-extrabold text-[#214e41] cursor-pointer"
                >
                  {nextAction.label}
                </button>
              </div>
            )}
          </div>
        </article>
      </div>
    </div>
  );
}
