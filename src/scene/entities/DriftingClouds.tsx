import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CLOUD_CONFIGS } from '@/config/world.config';

export function DriftingClouds() {
  const cloudsRef = useRef<THREE.Group>(null);

  const puffOffsets = useMemo(
    () =>
      CLOUD_CONFIGS.map((cfg, cIdx) => {
        const puffs: { pos: [number, number, number]; r: number }[] = [];
        const count = 6;
        for (let p = 0; p < count; p++) {
          const seed = (cIdx + 1) * 13 + p * 7;
          const r = (1.35 + ((seed % 5) / 5) * 0.75) * cfg.s;
          puffs.push({
            pos: [
              (p - count / 2) * 1.45 * cfg.s,
              Math.sin(p * 1.3) * 0.42 * cfg.s,
              (((seed % 7) / 7) - 0.5) * 1.1 * cfg.s,
            ],
            r,
          });
        }
        return puffs;
      }),
    []
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const elapsed = state.clock.elapsedTime;
    if (!cloudsRef.current) return;

    cloudsRef.current.children.forEach((cloud, idx) => {
      const cfg = CLOUD_CONFIGS[idx];
      cloud.position.x += cfg.speed * dt;
      cloud.position.y = cfg.y + Math.sin(elapsed * 1.1 + idx) * 0.45;
      if (cloud.position.x > 38) cloud.position.x = -38;
    });
  });

  return (
    <group ref={cloudsRef}>
      {CLOUD_CONFIGS.map((cfg, idx) => (
        <group key={idx} position={[cfg.x, cfg.y, cfg.z]}>
          {puffOffsets[idx].map((puff, pIdx) => (
            <mesh key={pIdx} position={puff.pos}>
              <dodecahedronGeometry args={[puff.r, 1]} />
              <meshLambertMaterial color="#ffffff" transparent opacity={0.92} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}
