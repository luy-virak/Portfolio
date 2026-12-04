import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { AppMode, ControlKeyCode, ZoneId } from '@shared/types/portfolio';
import { BubbleElements, PlanetEngine, PlanetEngineCallbacks } from './engine/PlanetEngine';

export interface PlanetWorldHandle {
  setMode: (mode: AppMode) => void;
  travelToZone: (zoneId: ZoneId) => void;
  showInfoCard: (zoneId: ZoneId) => void;
  dismissInfoCard: (remember?: boolean) => void;
  setVirtualKey: (code: ControlKeyCode, pressed: boolean) => void;
  setJoystickVector: (x: number, y: number) => void;
  jump: () => void;
}

interface PlanetWorldCanvasProps extends PlanetEngineCallbacks {
  bubbleRefs: React.MutableRefObject<BubbleElements>;
}

export const PlanetWorldCanvas = forwardRef<PlanetWorldHandle, PlanetWorldCanvasProps>(
  function PlanetWorldCanvas(
    {
      bubbleRefs,
      onModeChange,
      onLocationChange,
      onShowInfoCard,
      onHideInfoCard,
      onKeyStateChange,
      onReady,
    },
    ref
  ) {
    const mountRef = useRef<HTMLDivElement>(null);
    const engineRef = useRef<PlanetEngine | null>(null);

    const callbacksRef = useRef<PlanetEngineCallbacks>({
      onModeChange,
      onLocationChange,
      onShowInfoCard,
      onHideInfoCard,
      onKeyStateChange,
      onReady,
    });
    callbacksRef.current = {
      onModeChange,
      onLocationChange,
      onShowInfoCard,
      onHideInfoCard,
      onKeyStateChange,
      onReady,
    };

    useImperativeHandle(
      ref,
      () => ({
        setMode: (mode) => engineRef.current?.setMode(mode),
        travelToZone: (zoneId) => engineRef.current?.travelToZone(zoneId),
        showInfoCard: (zoneId) => engineRef.current?.showInfoCard(zoneId),
        dismissInfoCard: (remember = true) => engineRef.current?.dismissInfoCard(remember),
        setVirtualKey: (code, pressed) => engineRef.current?.setVirtualKey(code, pressed),
        setJoystickVector: (x, y) => engineRef.current?.setJoystickVector(x, y),
        jump: () => engineRef.current?.jump(),
      }),
      []
    );

    useEffect(() => {
      const mount = mountRef.current;
      if (!mount) return;

      const engine = new PlanetEngine(mount, bubbleRefs.current, {
        onModeChange: (m) => callbacksRef.current.onModeChange(m),
        onLocationChange: (l) => callbacksRef.current.onLocationChange(l),
        onShowInfoCard: (z) => callbacksRef.current.onShowInfoCard(z),
        onHideInfoCard: () => callbacksRef.current.onHideInfoCard(),
        onKeyStateChange: (k, p) => callbacksRef.current.onKeyStateChange(k, p),
        onReady: () => callbacksRef.current.onReady(),
      });
      engineRef.current = engine;

      return () => {
        engine.dispose();
        engineRef.current = null;
      };
    }, [bubbleRefs]);

    return (
      <div
        ref={mountRef}
        className="planet-canvas-wrap"
        aria-label="Virak's World 3D Miniature Planet"
      />
    );
  }
);
