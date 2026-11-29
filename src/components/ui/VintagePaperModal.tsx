import { ReactNode } from 'react';
import { X } from 'lucide-react';
import { soundService } from '@/services/sound.service';

interface VintagePaperModalProps {
  title: string;
  ariaLabel: string;
  onClose: () => void;
  footerActionLabel?: string;
  onFooterAction?: () => void;
  maxWidthClass?: string;
  children: ReactNode;
}

/**
 * Hand-drawn vintage taped & crumpled kraft parchment poster modal.
 */
export function VintagePaperModal({
  title,
  ariaLabel,
  onClose,
  footerActionLabel,
  onFooterAction,
  maxWidthClass = 'max-w-[580px]',
  children,
}: VintagePaperModalProps) {
  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-4 sm:p-6 md:p-8 bg-[#1e2933]/65 backdrop-blur-[4px]"
      onClick={() => {
        soundService.playClick();
        onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full ${maxWidthClass} max-h-[86dvh] flex flex-col touch-auto pt-3`}
      >
        {/* Top Masking Tape Strip */}
        <div className="pointer-events-none absolute -top-1 left-1/2 -translate-x-1/2 z-30 w-32 sm:w-36 h-10 drop-shadow-[0_3px_4px_rgba(36,20,10,0.28)]">
          <svg viewBox="0 0 160 46" className="w-full h-full overflow-visible">
            <path
              d="M 10 5 L 150 4 L 145 12 L 152 20 L 146 28 L 153 37 L 147 42 L 11 43 L 16 35 L 9 27 L 15 19 L 8 11 Z"
              fill="#efe3c8"
              stroke="#381f10"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path
              d="M 15 19 Q 80 17 146 19 L 147 26 Q 80 24 14 26 Z"
              fill="#dfd0b0"
              opacity="0.7"
            />
          </svg>
        </div>

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          title="Close (ESC)"
          className="absolute -top-0.5 right-10 sm:right-12 z-30 vintage-paper-btn px-2.5 py-1 text-xs font-poster font-bold flex items-center gap-1 cursor-pointer"
        >
          <span>ESC</span>
          <X className="w-3.5 h-3.5 stroke-[2.8]" />
        </button>

        {/* Main Crumpled Kraft Parchment Poster Body */}
        <section
          className="relative flex-1 min-h-0 flex flex-col vintage-parchment-sheet border-[3px] border-[#381f10] overflow-hidden"
          style={{
            borderRadius: '10px 38px 14px 12px',
          }}
        >
          <svg
            viewBox="0 0 600 800"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full z-0"
          >
            <polygon points="0,150 68,182 22,225 0,210" fill="#c7a16b" opacity="0.55" />
            <path d="M 0 155 L 65 182 L 18 200" fill="none" stroke="#381f10" strokeWidth="2" opacity="0.55" />
            <polygon points="0,510 85,465 38,548 0,565" fill="#c7a16b" opacity="0.55" />
            <path d="M 0 545 L 78 472" fill="none" stroke="#381f10" strokeWidth="2" opacity="0.5" />
            <polygon points="600,195 522,248 565,282 600,260" fill="#c7a16b" opacity="0.55" />
            <path d="M 600 202 L 526 248" fill="none" stroke="#381f10" strokeWidth="2" opacity="0.5" />
            <polygon points="600,530 515,505 555,565 600,580" fill="#c7a16b" opacity="0.55" />
            <path d="M 600 555 L 520 508" fill="none" stroke="#381f10" strokeWidth="2" opacity="0.5" />
            <polygon points="210,800 262,756 290,800" fill="#c7a16b" opacity="0.55" />
            <path d="M 222 800 L 260 760" fill="none" stroke="#381f10" strokeWidth="2" opacity="0.5" />

            <path
              d="M 24 95 Q 18 280 24 460 M 22 520 Q 26 640 24 720"
              fill="none"
              stroke="#381f10"
              strokeWidth="2.2"
              strokeLinecap="round"
              opacity="0.78"
            />
            <path
              d="M 576 110 Q 580 300 574 470 M 576 530 Q 572 645 574 715"
              fill="none"
              stroke="#381f10"
              strokeWidth="2.2"
              strokeLinecap="round"
              opacity="0.78"
            />
            <path
              d="M 105 20 Q 175 14 235 22 M 365 22 Q 445 14 520 22"
              fill="none"
              stroke="#381f10"
              strokeWidth="2.2"
              strokeLinecap="round"
              opacity="0.78"
            />
            <path
              d="M 105 780 Q 180 786 235 778 M 310 780 Q 420 786 515 776"
              fill="none"
              stroke="#381f10"
              strokeWidth="2.2"
              strokeLinecap="round"
              opacity="0.78"
            />
          </svg>

          {/* Top-Left Flourish */}
          <svg
            viewBox="0 0 64 64"
            className="pointer-events-none absolute top-2.5 left-2.5 w-11 h-11 z-10 text-[#381f10]"
          >
            <path
              d="M 10 42 C 6 24, 14 14, 28 24 C 16 14, 24 6, 44 12"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <ellipse
              cx="48"
              cy="15"
              rx="5"
              ry="3"
              transform="rotate(-25 48 15)"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
            />
            <ellipse
              cx="15"
              cy="47"
              rx="3"
              ry="5"
              transform="rotate(-20 15 47)"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
            />
          </svg>

          {/* Bottom-Left Flourish */}
          <svg
            viewBox="0 0 64 64"
            className="pointer-events-none absolute bottom-2.5 left-2.5 w-11 h-11 z-10 text-[#381f10]"
          >
            <path
              d="M 12 20 C 8 38, 16 50, 30 40 C 18 50, 28 58, 48 52"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <ellipse
              cx="16"
              cy="15"
              rx="3"
              ry="5"
              transform="rotate(15 16 15)"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
            />
          </svg>

          {/* Top-Right Dog-Ear Fold */}
          <svg
            viewBox="0 0 56 56"
            className="pointer-events-none absolute top-0 right-0 w-11 h-11 z-10"
          >
            <path d="M 0 0 L 56 56 L 0 56 Z" fill="#c59e68" opacity="0.45" />
            <path
              d="M 4 0 C 8 18, 8 34, 6 48 C 22 44, 38 46, 56 52 L 56 0 Z"
              fill="#efe0c2"
              stroke="#381f10"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
          </svg>

          {/* Bottom-Right Fold */}
          <svg
            viewBox="0 0 64 64"
            className="pointer-events-none absolute bottom-0 right-0 w-12 h-12 z-10"
          >
            <path
              d="M 64 10 C 44 14, 24 22, 12 64 L 64 64 Z"
              fill="#cfa972"
              stroke="#381f10"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
          </svg>

          {/* Bounded Inner Margin Frame — clips scrolled content strictly inside paper borders */}
          <div className="relative z-10 flex-1 min-h-0 my-10 sm:my-12 mx-8 sm:mx-12 flex flex-col overflow-hidden">
            <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden craft-scroll paper-inner-scroll px-1.5 sm:px-2.5 py-2 text-[#381f10]">
              <header className="flex flex-col items-center text-center mb-5 pt-1">
                <h2 className="font-poster font-bold text-3xl sm:text-[42px] leading-none tracking-[0.03em] uppercase text-[#381f10]">
                  {title}
                </h2>
                <svg
                  viewBox="0 0 320 18"
                  className="w-52 sm:w-68 h-4 mt-2 text-[#381f10]"
                  fill="none"
                >
                  <path
                    d="M 8 10 Q 20 4, 32 10 T 56 10 T 80 10 T 104 10 T 128 10 T 152 10 T 176 10 T 200 10 T 224 10 T 248 10 T 272 10 T 296 10 L 312 9"
                    stroke="currentColor"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                  />
                </svg>
              </header>

              {children}

              {footerActionLabel && onFooterAction && (
                <div className="mt-7 pt-4 pb-1 border-t-2 border-dashed border-[#381f10]/25 flex items-center justify-center sm:justify-end">
                  <button
                    type="button"
                    onClick={onFooterAction}
                    className="vintage-paper-btn-dark px-5 py-2 font-poster font-semibold text-sm tracking-wide cursor-pointer"
                  >
                    {footerActionLabel}
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
