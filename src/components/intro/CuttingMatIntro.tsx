import { useEffect, useState } from 'react';

interface CuttingMatIntroProps {
  isWorldReady: boolean;
}

export function CuttingMatIntro({ isWorldReady }: CuttingMatIntroProps) {
  const [phase, setPhase] = useState<'loading' | 'ripping' | 'done'>('loading');

  useEffect(() => {
    if (!isWorldReady) return;
    const ripTimer = window.setTimeout(() => {
      setPhase('ripping');
    }, 780);
    const doneTimer = window.setTimeout(() => {
      setPhase('done');
    }, 780 + 1050);

    return () => {
      window.clearTimeout(ripTimer);
      window.clearTimeout(doneTimer);
    };
  }, [isWorldReady]);

  const cls =
    phase === 'done'
      ? 'intro-curtain ripping done'
      : phase === 'ripping'
        ? 'intro-curtain ripping'
        : 'intro-curtain';

  return (
    <div className={cls} role="presentation" aria-hidden={phase === 'done'}>
      <div className="mat-half mat-left">
        <svg className="torn-seam-left" viewBox="0 0 24 1000" preserveAspectRatio="none">
          <path
            d="M0,0 L12,0 L18,22 L8,48 L20,76 L10,108 L19,140 L9,174 L21,206 L11,240 L18,274 L8,310 L20,346 L10,382 L22,418 L11,456 L19,492 L9,528 L21,564 L10,602 L18,638 L9,676 L20,714 L11,750 L19,788 L8,826 L21,864 L10,902 L18,940 L9,972 L15,1000 L0,1000 Z"
            fill="#F4EFE3"
          />
        </svg>
      </div>
      <div className="mat-half mat-right">
        <svg className="torn-seam-right" viewBox="0 0 24 1000" preserveAspectRatio="none">
          <path
            d="M24,0 L12,0 L6,22 L16,48 L4,76 L14,108 L5,140 L15,174 L3,206 L13,240 L6,274 L16,310 L4,346 L14,382 L2,418 L13,456 L5,492 L15,528 L3,564 L14,602 L6,638 L15,676 L4,714 L13,750 L5,788 L16,826 L3,864 L14,902 L6,940 L15,972 L9,1000 L24,1000 Z"
            fill="#F4EFE3"
          />
        </svg>
      </div>
      <div className="intro-banner-wrap">
        <div className="torn-banner">
          <span className="font-serif-display text-3xl sm:text-5xl font-extrabold tracking-tight">
            Virak&apos;s World
          </span>
        </div>
        <div className="torn-loading">Loading...</div>
      </div>
    </div>
  );
}
