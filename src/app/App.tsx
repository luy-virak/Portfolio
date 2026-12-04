import { useCallback, useEffect, useRef, useState } from 'react';
import { AppMode, ControlKeyCode, ZoneId } from '@shared/types/portfolio';
import { ExploreHud } from '@/components/hud/ExploreHud';
import { LandingHud } from '@/components/hud/LandingHud';
import { WorldSpeechBubbles } from '@/components/hud/WorldSpeechBubbles';
import { CuttingMatIntro } from '@/components/intro/CuttingMatIntro';
import { ScrapbookModal } from '@/features/scrapbook/ScrapbookModal';
import { BubbleElements } from '@/scene/engine/PlanetEngine';
import { PlanetWorldCanvas, PlanetWorldHandle } from '@/scene/PlanetWorldCanvas';
import { soundService } from '@/services/sound.service';

export default function App() {
  const planetRef = useRef<PlanetWorldHandle>(null);
  const bubbleRefs = useRef<BubbleElements>({ suv: null, dog: null, npc: null });

  const [isWorldReady, setIsWorldReady] = useState(false);
  const [appMode, setAppMode] = useState<AppMode>('landing');
  const [returnMode, setReturnMode] = useState<'landing' | 'explore'>('landing');
  const [locationLabel, setLocationLabel] = useState('About Me');
  const [activeNavZone, setActiveNavZone] = useState<ZoneId | null>(null);
  const [activeCardZone, setActiveCardZone] = useState<ZoneId | null>(null);
  const [scrapbookZone, setScrapbookZone] = useState<ZoneId>('about');
  const [pressedKeys, setPressedKeys] = useState<Record<ControlKeyCode, boolean>>({
    KeyW: false,
    KeyA: false,
    KeyS: false,
    KeyD: false,
    Space: false,
  });

  // Global tactile click SFX for interactive UI buttons & links
  useEffect(() => {
    const onPointerDownCapture = (e: PointerEvent) => {
      soundService.unlock();
      if (!(e.target instanceof Element)) return;
      if (e.target.closest('button, a, [role="button"]')) {
        soundService.playClick();
      }
    };
    window.addEventListener('pointerdown', onPointerDownCapture, { capture: true });
    return () => window.removeEventListener('pointerdown', onPointerDownCapture, { capture: true });
  }, []);

  const handleExploreWorld = useCallback(() => {
    planetRef.current?.setMode('explore');
    planetRef.current?.showInfoCard('about');
    setActiveNavZone('about');
  }, []);

  // Clicking About Me, Job Experience, My Work, or Contact runs Virak along the dirt road to that house
  const handleSelectZone = useCallback((zoneId: ZoneId) => {
    setActiveNavZone(zoneId);
    planetRef.current?.travelToZone(zoneId);
  }, []);

  const handleBackHome = useCallback(() => {
    setActiveNavZone(null);
    planetRef.current?.setMode('landing');
  }, []);

  const handleCloseCard = useCallback(() => {
    planetRef.current?.dismissInfoCard(true);
  }, []);

  // Clicking "Read more >" on the Info Card opens the video-matched Scrapbook pop-up
  const handleReadMore = useCallback((zoneId: ZoneId) => {
    setReturnMode('explore');
    setScrapbookZone(zoneId);
    planetRef.current?.setMode('scrapbook');
  }, []);

  const handleBackFromScrapbook = useCallback(() => {
    planetRef.current?.setMode(returnMode);
  }, [returnMode]);

  const handleSwitchScrapbookZone = useCallback((nextZone: ZoneId) => {
    setActiveNavZone(nextZone);
    setScrapbookZone(nextZone);
  }, []);

  const handleVirtualKey = useCallback((code: ControlKeyCode, pressed: boolean) => {
    planetRef.current?.setVirtualKey(code, pressed);
  }, []);

  const handleJoystickMove = useCallback((x: number, y: number) => {
    planetRef.current?.setJoystickVector(x, y);
  }, []);

  const handleJoystickJump = useCallback(() => {
    planetRef.current?.jump();
  }, []);

  const handleKeyStateChange = useCallback((code: ControlKeyCode, pressed: boolean) => {
    setPressedKeys((prev) => (prev[code] === pressed ? prev : { ...prev, [code]: pressed }));
  }, []);

  const handleShowInfoCard = useCallback((zoneId: ZoneId) => {
    setActiveCardZone(zoneId);
    setActiveNavZone(zoneId);
  }, []);

  const handleHideInfoCard = useCallback(() => {
    setActiveCardZone(null);
  }, []);

  return (
    <div className="relative w-screen h-[100dvh] overflow-hidden select-none">
      {/* Subtle Paper Grain Overlay */}
      <div className="paper-grain" aria-hidden="true" />

      {/* 3D WebGL Miniature Planet Canvas */}
      <PlanetWorldCanvas
        ref={planetRef}
        bubbleRefs={bubbleRefs}
        onModeChange={setAppMode}
        onLocationChange={setLocationLabel}
        onShowInfoCard={handleShowInfoCard}
        onHideInfoCard={handleHideInfoCard}
        onKeyStateChange={handleKeyStateChange}
        onReady={() => setIsWorldReady(true)}
      />

      {/* Floating 3D-Projected Speech Bubbles */}
      <WorldSpeechBubbles bubbleRefs={bubbleRefs} />

      {/* Intro Curtain — Dark Teal Cutting Mat with Vertical Rip */}
      <CuttingMatIntro isWorldReady={isWorldReady} />

      {/* State A — Landing / Home View HUD */}
      <LandingHud
        visible={appMode === 'landing'}
        onExplore={handleExploreWorld}
        onSelectZone={handleSelectZone}
      />

      {/* State B — Explore / Gameplay View HUD */}
      <ExploreHud
        visible={appMode === 'explore'}
        locationLabel={locationLabel}
        activeNavZone={activeNavZone}
        activeCardZone={activeCardZone}
        pressedKeys={pressedKeys}
        onSelectZone={handleSelectZone}
        onBackHome={handleBackHome}
        onCloseCard={handleCloseCard}
        onReadMore={handleReadMore}
        onVirtualKey={handleVirtualKey}
        onJoystickMove={handleJoystickMove}
        onJoystickJump={handleJoystickJump}
      />

      {/* State C — Video-Matched Full-Page Scrapbook Pop-up */}
      <ScrapbookModal
        open={appMode === 'scrapbook'}
        zoneId={scrapbookZone}
        onBack={handleBackFromScrapbook}
        onNavigateZone={handleSwitchScrapbookZone}
      />
    </div>
  );
}
