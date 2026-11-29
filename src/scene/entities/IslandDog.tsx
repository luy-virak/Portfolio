import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CapsuleCollider, RapierRigidBody, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { LANDMARK_POSITIONS, TREE_COORDS } from '@/config/world.config';
import { soundService } from '@/services/sound.service';

interface IslandDogProps {
  characterPosRef: React.MutableRefObject<THREE.Vector3>;
}

interface ObstacleCircle {
  x: number;
  z: number;
  r: number;
}

const STATIC_OBSTACLES: ObstacleCircle[] = [
  { x: LANDMARK_POSITIONS.experience.building[0], z: LANDMARK_POSITIONS.experience.building[2], r: 3.6 },
  { x: LANDMARK_POSITIONS.about.building[0], z: LANDMARK_POSITIONS.about.building[2], r: 3.2 },
  { x: LANDMARK_POSITIONS.work.building[0], z: LANDMARK_POSITIONS.work.building[2], r: 3.3 },
  { x: LANDMARK_POSITIONS.contact.building[0], z: LANDMARK_POSITIONS.contact.building[2], r: 3.0 },
  // Scenic pond
  { x: -6.2, z: 5.2, r: 3.25 },
  // Conifer trees
  ...TREE_COORDS.map(([tx, tz, scale]) => ({
    x: tx,
    z: tz,
    r: 1.55 * scale,
  })),
];

const SCENIC_SPOTS: [number, number][] = [
  [2.6, 3.8],
  [-2.4, 2.2],
  [5.8, 1.4],
  [8.2, -0.4],
  [5.4, -7.2],
  [-4.8, -8.2],
  [-8.0, -0.5],
  [-2.2, 8.2],
  [0.8, 8.8],
  [6.8, 7.2],
  [-9.5, 4.8],
  [0.0, 1.4],
];

const DOG_MAX_RADIUS = 15.2;
const DOG_SPEED = 2.65;

function isPointClear(x: number, z: number): boolean {
  if (Math.hypot(x, z) > DOG_MAX_RADIUS) return false;
  for (const obs of STATIC_OBSTACLES) {
    if (Math.hypot(x - obs.x, z - obs.z) < obs.r + 0.45) {
      return false;
    }
  }
  return true;
}

function pickNextDogWaypoint(currX: number, currZ: number): [number, number] {
  // 55% chance to pick one of the scenic plaza/path spots far enough from current spot
  if (Math.random() < 0.55) {
    const candidates = SCENIC_SPOTS.filter(
      ([sx, sz]) => Math.hypot(sx - currX, sz - currZ) > 3.5 && isPointClear(sx, sz)
    );
    if (candidates.length > 0) {
      return candidates[Math.floor(Math.random() * candidates.length)];
    }
  }

  // Otherwise sample a random clear point on the grass meadow
  for (let i = 0; i < 24; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 2.0 + Math.random() * (DOG_MAX_RADIUS - 2.5);
    const rx = Math.cos(angle) * radius;
    const rz = Math.sin(angle) * radius;
    if (Math.hypot(rx - currX, rz - currZ) > 3.2 && isPointClear(rx, rz)) {
      return [rx, rz];
    }
  }

  return [2.4, 3.4];
}

function dampAngle(current: number, target: number, lambda: number, dt: number): number {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * (1 - Math.exp(-lambda * dt));
}

/**
 * Autonomous low-poly Shiba puppy that happily trots around the island,
 * steers around buildings, pond, trees, and the player, and barks/hops when petted.
 */
export function IslandDog({ characterPosRef }: IslandDogProps) {
  const rbRef = useRef<RapierRigidBody>(null);
  const rootVisualRef = useRef<THREE.Group>(null);
  const bodyGroupRef = useRef<THREE.Group>(null);
  const headGroupRef = useRef<THREE.Group>(null);
  const tailGroupRef = useRef<THREE.Group>(null);
  const flLegRef = useRef<THREE.Group>(null);
  const frLegRef = useRef<THREE.Group>(null);
  const blLegRef = useRef<THREE.Group>(null);
  const brLegRef = useRef<THREE.Group>(null);

  const posRef = useRef({ x: 2.6, z: 3.8 });
  const targetRef = useRef<[number, number]>([-2.4, 2.2]);
  const facingRef = useRef(-Math.PI * 0.4);
  const trotCycleRef = useRef(0);
  const pauseTimerRef = useRef(0);
  const walkTimerRef = useRef(0);
  const hopTimerRef = useRef(0);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const elapsed = state.clock.elapsedTime;

    let hopOffset = 0;
    if (hopTimerRef.current > 0) {
      hopTimerRef.current = Math.max(0, hopTimerRef.current - dt);
      const progress = 1 - hopTimerRef.current / 0.36;
      hopOffset = Math.sin(progress * Math.PI) * 0.42;
    }

    const curr = posRef.current;
    let isTrotting = false;

    if (pauseTimerRef.current > 0) {
      pauseTimerRef.current -= dt;
      if (pauseTimerRef.current <= 0) {
        targetRef.current = pickNextDogWaypoint(curr.x, curr.z);
        walkTimerRef.current = 0;
      }
    } else {
      walkTimerRef.current += dt;
      const [tx, tz] = targetRef.current;
      const dx = tx - curr.x;
      const dz = tz - curr.z;
      const distToTarget = Math.hypot(dx, dz);

      if (distToTarget < 0.45 || walkTimerRef.current > 8.5) {
        pauseTimerRef.current = 1.4 + Math.random() * 2.0;
      } else {
        let steerX = dx / distToTarget;
        let steerZ = dz / distToTarget;

        // Smooth obstacle avoidance around buildings, pond, and trees
        for (const obs of STATIC_OBSTACLES) {
          const ox = curr.x - obs.x;
          const oz = curr.z - obs.z;
          const od = Math.hypot(ox, oz);
          const avoidRadius = obs.r + 0.9;
          if (od < avoidRadius && od > 0.001) {
            const strength = ((avoidRadius - od) / avoidRadius) * 2.8;
            // Radial push + slight tangential slide so the dog never gets stuck head-on
            const nx = ox / od;
            const nz = oz / od;
            steerX += nx * strength - nz * strength * 0.45;
            steerZ += nz * strength + nx * strength * 0.45;
          }
        }

        // Polite avoidance around the explorer character
        const px = curr.x - characterPosRef.current.x;
        const pz = curr.z - characterPosRef.current.z;
        const pd = Math.hypot(px, pz);
        if (pd < 1.85 && pd > 0.001) {
          const pStrength = ((1.85 - pd) / 1.85) * 2.4;
          steerX += (px / pd) * pStrength;
          steerZ += (pz / pd) * pStrength;
        }

        // Keep comfortably inside the island meadow rim
        const centerDist = Math.hypot(curr.x, curr.z);
        if (centerDist > DOG_MAX_RADIUS) {
          steerX -= (curr.x / centerDist) * 2.5;
          steerZ -= (curr.z / centerDist) * 2.5;
        }

        const steerLen = Math.hypot(steerX, steerZ);
        if (steerLen > 0.001) {
          const vx = (steerX / steerLen) * DOG_SPEED;
          const vz = (steerZ / steerLen) * DOG_SPEED;
          curr.x += vx * dt;
          curr.z += vz * dt;
          facingRef.current = dampAngle(facingRef.current, Math.atan2(vx, vz), 9.5, dt);
          isTrotting = true;
        }
      }
    }

    if (rbRef.current) {
      rbRef.current.setNextKinematicTranslation({ x: curr.x, y: 0, z: curr.z });
    }

    if (rootVisualRef.current) {
      rootVisualRef.current.rotation.y = facingRef.current;
    }

    // Leg, body, head & tail procedural animations
    if (isTrotting) {
      trotCycleRef.current += dt * 15.0;
      const swing = Math.sin(trotCycleRef.current) * 0.65;
      const bounce = Math.abs(Math.sin(trotCycleRef.current)) * 0.045;

      // Diagonal trot gait (FL + BR together, FR + BL together)
      if (flLegRef.current) flLegRef.current.rotation.x = swing;
      if (brLegRef.current) brLegRef.current.rotation.x = swing;
      if (frLegRef.current) frLegRef.current.rotation.x = -swing;
      if (blLegRef.current) blLegRef.current.rotation.x = -swing;

      if (bodyGroupRef.current) {
        bodyGroupRef.current.position.y = bounce + hopOffset;
        bodyGroupRef.current.rotation.x = Math.cos(trotCycleRef.current * 2) * 0.03;
      }
      if (headGroupRef.current) {
        headGroupRef.current.rotation.y = Math.sin(elapsed * 2.5) * 0.08;
        headGroupRef.current.rotation.x = Math.sin(trotCycleRef.current * 2) * 0.04;
      }
      if (tailGroupRef.current) {
        tailGroupRef.current.rotation.z = Math.sin(elapsed * 14) * 0.42;
      }
    } else {
      const settle = 1 - Math.exp(-10 * dt);
      if (flLegRef.current) flLegRef.current.rotation.x *= 1 - settle;
      if (frLegRef.current) frLegRef.current.rotation.x *= 1 - settle;
      if (blLegRef.current) blLegRef.current.rotation.x *= 1 - settle;
      if (brLegRef.current) brLegRef.current.rotation.x *= 1 - settle;

      if (bodyGroupRef.current) {
        bodyGroupRef.current.position.y = Math.sin(elapsed * 3.2) * 0.012 + hopOffset;
        bodyGroupRef.current.rotation.x *= 1 - settle;
      }
      if (headGroupRef.current) {
        // Curious sniffing & looking around while paused
        headGroupRef.current.rotation.y = Math.sin(elapsed * 2.2) * 0.32;
        headGroupRef.current.rotation.x = 0.08 + Math.sin(elapsed * 4.5) * 0.08;
      }
      if (tailGroupRef.current) {
        const wagSpeed = hopTimerRef.current > 0 ? 22 : 11;
        tailGroupRef.current.rotation.z = Math.sin(elapsed * wagSpeed) * 0.52;
      }
    }
  });

  return (
    <RigidBody
      ref={rbRef}
      type="kinematicPosition"
      colliders={false}
      position={[2.6, 0, 3.8]}
    >
      <CapsuleCollider args={[0.16, 0.28]} position={[0, 0.36, 0]} />

      <group
        ref={rootVisualRef}
        onClick={(e) => {
          e.stopPropagation();
          soundService.playClick();
          soundService.playPuppyYip();
          hopTimerRef.current = 0.36;
          pauseTimerRef.current = 1.6;
        }}
      >
        {/* Soft Meadow Shadow */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <circleGeometry args={[0.46, 18]} />
          <meshBasicMaterial color="#3d5a27" transparent opacity={0.3} />
        </mesh>

        <group ref={bodyGroupRef}>
          {/* Torso */}
          <mesh position={[0, 0.42, 0]} castShadow>
            <boxGeometry args={[0.4, 0.34, 0.72]} />
            <meshLambertMaterial color="#dc9648" />
          </mesh>

          {/* Fluffy Cream Chest */}
          <mesh position={[0, 0.41, 0.31]} castShadow>
            <boxGeometry args={[0.34, 0.28, 0.16]} />
            <meshLambertMaterial color="#f8ebd4" />
          </mesh>

          {/* Red Craft Collar & Tiny Gold Bell */}
          <mesh position={[0, 0.51, 0.28]} rotation={[0.32, 0, 0]}>
            <boxGeometry args={[0.42, 0.08, 0.36]} />
            <meshLambertMaterial color="#c84b31" />
          </mesh>
          <mesh position={[0, 0.43, 0.45]}>
            <sphereGeometry args={[0.055, 10, 10]} />
            <meshBasicMaterial color="#f2c94c" />
          </mesh>

          {/* Head Group */}
          <group ref={headGroupRef} position={[0, 0.66, 0.34]}>
            <mesh castShadow>
              <boxGeometry args={[0.38, 0.34, 0.36]} />
              <meshLambertMaterial color="#dc9648" />
            </mesh>

            {/* Cream Cheeks / Snout */}
            <mesh position={[0, -0.05, 0.2]} castShadow>
              <boxGeometry args={[0.22, 0.17, 0.18]} />
              <meshLambertMaterial color="#f8ebd4" />
            </mesh>

            {/* Dark Espresso Nose */}
            <mesh position={[0, 0.01, 0.3]}>
              <boxGeometry args={[0.08, 0.065, 0.05]} />
              <meshBasicMaterial color="#241812" />
            </mesh>

            {/* Eyes */}
            <mesh position={[-0.1, 0.05, 0.185]}>
              <boxGeometry args={[0.05, 0.06, 0.02]} />
              <meshBasicMaterial color="#241812" />
            </mesh>
            <mesh position={[0.1, 0.05, 0.185]}>
              <boxGeometry args={[0.05, 0.06, 0.02]} />
              <meshBasicMaterial color="#241812" />
            </mesh>

            {/* Perky Shiba Ears */}
            <mesh position={[-0.12, 0.23, -0.02]} rotation={[0.15, 0, 0.14]} castShadow>
              <coneGeometry args={[0.085, 0.18, 4]} />
              <meshLambertMaterial color="#b87328" />
            </mesh>
            <mesh position={[0.12, 0.23, -0.02]} rotation={[0.15, 0, -0.14]} castShadow>
              <coneGeometry args={[0.085, 0.18, 4]} />
              <meshLambertMaterial color="#b87328" />
            </mesh>
          </group>

          {/* Wagging Curled Tail */}
          <group ref={tailGroupRef} position={[0, 0.54, -0.34]}>
            <mesh position={[0, 0.12, -0.06]} rotation={[-0.55, 0, 0]} castShadow>
              <boxGeometry args={[0.11, 0.26, 0.11]} />
              <meshLambertMaterial color="#dc9648" />
            </mesh>
            <mesh position={[0, 0.24, -0.09]} castShadow>
              <boxGeometry args={[0.12, 0.11, 0.12]} />
              <meshLambertMaterial color="#f8ebd4" />
            </mesh>
          </group>

          {/* 4 Articulated Legs with Cream Paws */}
          <group ref={flLegRef} position={[-0.13, 0.28, 0.22]}>
            <mesh position={[0, -0.13, 0]} castShadow>
              <boxGeometry args={[0.11, 0.26, 0.11]} />
              <meshLambertMaterial color="#dc9648" />
            </mesh>
            <mesh position={[0, -0.25, 0.02]}>
              <boxGeometry args={[0.115, 0.06, 0.13]} />
              <meshLambertMaterial color="#f8ebd4" />
            </mesh>
          </group>

          <group ref={frLegRef} position={[0.13, 0.28, 0.22]}>
            <mesh position={[0, -0.13, 0]} castShadow>
              <boxGeometry args={[0.11, 0.26, 0.11]} />
              <meshLambertMaterial color="#dc9648" />
            </mesh>
            <mesh position={[0, -0.25, 0.02]}>
              <boxGeometry args={[0.115, 0.06, 0.13]} />
              <meshLambertMaterial color="#f8ebd4" />
            </mesh>
          </group>

          <group ref={blLegRef} position={[-0.13, 0.28, -0.22]}>
            <mesh position={[0, -0.13, 0]} castShadow>
              <boxGeometry args={[0.11, 0.26, 0.11]} />
              <meshLambertMaterial color="#c98438" />
            </mesh>
            <mesh position={[0, -0.25, 0.02]}>
              <boxGeometry args={[0.115, 0.06, 0.13]} />
              <meshLambertMaterial color="#f8ebd4" />
            </mesh>
          </group>

          <group ref={brLegRef} position={[0.13, 0.28, -0.22]}>
            <mesh position={[0, -0.13, 0]} castShadow>
              <boxGeometry args={[0.11, 0.26, 0.11]} />
              <meshLambertMaterial color="#c98438" />
            </mesh>
            <mesh position={[0, -0.25, 0.02]}>
              <boxGeometry args={[0.115, 0.06, 0.13]} />
              <meshLambertMaterial color="#f8ebd4" />
            </mesh>
          </group>
        </group>
      </group>
    </RigidBody>
  );
}
