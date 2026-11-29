import { useCallback, useEffect, useRef, useState } from 'react';
import { VirtualKeyName } from '@shared/types/portfolio';

export interface KeyState {
  w: boolean;
  a: boolean;
  s: boolean;
  d: boolean;
  space: boolean;
}

const INITIAL_KEYS: KeyState = {
  w: false,
  a: false,
  s: false,
  d: false,
  space: false,
};

function isTypingInField(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  return tag === 'input' || tag === 'textarea' || target.isContentEditable;
}

/**
 * Mutable ref-based keyboard & virtual touch D-Pad listener for 60fps `useFrame` loops
 * (triggers zero React re-renders inside the 3D scene).
 */
export function useMovementKeysRef() {
  const keysRef = useRef<KeyState>({ ...INITIAL_KEYS });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isTypingInField(e.target)) return;
      const k = e.key.toLowerCase();
      if (k === 'w' || e.key === 'ArrowUp') keysRef.current.w = true;
      if (k === 's' || e.key === 'ArrowDown') keysRef.current.s = true;
      if (k === 'a' || e.key === 'ArrowLeft') keysRef.current.a = true;
      if (k === 'd' || e.key === 'ArrowRight') keysRef.current.d = true;
      if (e.code === 'Space') keysRef.current.space = true;
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'w' || e.key === 'ArrowUp') keysRef.current.w = false;
      if (k === 's' || e.key === 'ArrowDown') keysRef.current.s = false;
      if (k === 'a' || e.key === 'ArrowLeft') keysRef.current.a = false;
      if (k === 'd' || e.key === 'ArrowRight') keysRef.current.d = false;
      if (e.code === 'Space') keysRef.current.space = false;
    };

    const handleVirtualKey = (e: Event) => {
      const detail = (e as CustomEvent<{ key: VirtualKeyName; pressed: boolean }>).detail;
      if (!detail) return;
      keysRef.current[detail.key] = detail.pressed;
    };

    const handleBlur = () => {
      keysRef.current = { ...INITIAL_KEYS };
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('virak-virtual-key', handleVirtualKey);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('virak-virtual-key', handleVirtualKey);
      window.removeEventListener('blur', handleBlur);
    };
  }, []);

  return keysRef;
}

/**
 * State-based keyboard & touch D-Pad hook for visual HUD keycap highlights.
 */
export function useHudKeycapState() {
  const [pressedKeys, setPressedKeys] = useState<KeyState>(INITIAL_KEYS);

  const triggerVirtualKey = useCallback((key: VirtualKeyName, pressed: boolean) => {
    setPressedKeys((prev) => (prev[key] === pressed ? prev : { ...prev, [key]: pressed }));
    window.dispatchEvent(
      new CustomEvent('virak-virtual-key', {
        detail: { key, pressed },
      })
    );
  }, []);

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (isTypingInField(e.target)) return;
      const k = e.key.toLowerCase();
      if (k === 'w' || e.key === 'ArrowUp') setPressedKeys((p) => (p.w ? p : { ...p, w: true }));
      if (k === 'a' || e.key === 'ArrowLeft') setPressedKeys((p) => (p.a ? p : { ...p, a: true }));
      if (k === 's' || e.key === 'ArrowDown') setPressedKeys((p) => (p.s ? p : { ...p, s: true }));
      if (k === 'd' || e.key === 'ArrowRight') setPressedKeys((p) => (p.d ? p : { ...p, d: true }));
      if (e.code === 'Space') setPressedKeys((p) => (p.space ? p : { ...p, space: true }));
    };

    const onUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'w' || e.key === 'ArrowUp') setPressedKeys((p) => (!p.w ? p : { ...p, w: false }));
      if (k === 'a' || e.key === 'ArrowLeft') setPressedKeys((p) => (!p.a ? p : { ...p, a: false }));
      if (k === 's' || e.key === 'ArrowDown') setPressedKeys((p) => (!p.s ? p : { ...p, s: false }));
      if (k === 'd' || e.key === 'ArrowRight') setPressedKeys((p) => (!p.d ? p : { ...p, d: false }));
      if (e.code === 'Space') setPressedKeys((p) => (!p.space ? p : { ...p, space: false }));
    };

    const onBlur = () => setPressedKeys(INITIAL_KEYS);

    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  return { pressedKeys, triggerVirtualKey };
}
