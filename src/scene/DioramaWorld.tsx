import { useMemo, useRef } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import { CylinderCollider, Physics, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { ActiveOverlay, LandmarkId } from '@shared/types/portfolio';
import { ISLAND_RADIUS, TREE_COORDS } from '@/config/world.config';
import { ConiferTree } from './entities/ConiferTree';
import { DriftingClouds } from './entities/DriftingClouds';
import { IslandDog } from './entities/IslandDog';
import { LandmarkBuildings } from './entities/LandmarkBuildings';
import { LandmarkMarkers } from './markers/LandmarkMarkers';
import { ExplorerCharacter } from './player/ExplorerCharacter';
import { soundService } from '@/services/sound.service';

interface DioramaWorldProps {
  walkTarget: [number, number, number] | null;
  onSetWalkTarget: (point: [number, number, number]) => void;
  onClearWalkTarget: () => void;
  onStartManualExplore: () => void;
  characterPosRef: React.MutableRefObject<THREE.Vector3>;
  activeOverlay: ActiveOverlay;
  isExploring: boolean;
  hasManualWalk: boolean;
  onSelectLandmark: (landmark: LandmarkId) => void;
}

function ClickTargetBeacon({ target }: { target: [number, number, number] | null }) {
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!ringRef.current || !target) return;
    const s = 0.85 + Math.sin(state.clock.elapsedTime * 6) * 0.16;
    ringRef.current.scale.set(s, s, 1);
  });

  if (!target) return null;

  return (
    <group position={[target[0], 0.04, target[2]]}>
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.38, 0.58, 24]} />
        <meshBasicMaterial color="#fceecf" transparent opacity={0.92} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.2, 16]} />
        <meshBasicMaterial color="#d3543a" transparent opacity={0.85} />
      </mesh>
    </group>
  );
}

export function DioramaWorld({
  walkTarget,
  onSetWalkTarget,
  onClearWalkTarget,
  onStartManualExplore,
  characterPosRef,
  activeOverlay,
  isExploring,
  hasManualWalk,
  onSelectLandmark,
}: DioramaWorldProps) {
  const pointerDownScreen = useRef<{ x: number; y: number } | null>(null);

  const cobblestones = useMemo(() => {
    const segments: [THREE.Vector3, THREE.Vector3, THREE.Vector3, number][] = [
      [new THREE.Vector3(0, 0.02, 6.2), new THREE.Vector3(0, 0.02, 1.5), new THREE.Vector3(0, 0.02, -2.0), 12],
      [new THREE.Vector3(0, 0.02, 1.5), new THREE.Vector3(5.5, 0.02, 0.4), new THREE.Vector3(10.2, 0.02, -1.5), 14],
      [new THREE.Vector3(0, 0.02, 1.5), new THREE.Vector3(-5.5, 0.02, 0.4), new THREE.Vector3(-10.2, 0.02, -1.5), 14],
      [new THREE.Vector3(0, 0.02, 6.0), new THREE.Vector3(1.6, 0.02, 9.2), new THREE.Vector3(3.0, 0.02, 11.4), 12],
    ];

    const stones: {
      pos: [number, number, number];
      size: [number, number, number];
      rotY: number;
      color: string;
    }[] = [];

    segments.forEach(([p0, p1, p2, count]) => {
      const curve = new THREE.CatmullRomCurve3([p0, p1, p2]);
      curve.getPoints(count).forEach((pt, idx) => {
        stones.push({
          pos: [pt.x, 0.04, pt.z],
          size: [1.0 + Math.sin(idx * 0.8) * 0.24, 0.08, 0.85 + Math.cos(idx * 0.5) * 0.2],
          rotY: idx * 0.16,
          color: idx % 2 === 0 ? '#ede2d2' : '#e2d6c3',
        });
      });
    });

    return stones;
  }, []);

  const rimRocks = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => {
        const angle = (i / 18) * Math.PI * 2;
        const rad = ISLAND_RADIUS - 1.1 + ((i % 3) * 0.25);
        return {
          pos: [
            Math.cos(angle) * rad,
            -2.7 - ((i * 7) % 10) * 0.14,
            Math.sin(angle) * rad,
          ] as [number, number, number],
          rot: [(i * 0.7) % Math.PI, (i * 1.1) % Math.PI, 0] as [number, number, number],
          radius: 1.25 + ((i * 5) % 7) * 0.1,
        };
      }),
    []
  );

  const isCompactDevice =
    typeof window !== 'undefined' &&
    (window.innerWidth < 1024 || window.matchMedia('(pointer: coarse)').matches);
  const shadowMapRes = isCompactDevice ? 1024 : 2048;

  const handleGroundPointerDown = (e: ThreeEvent<PointerEvent>) => {
    pointerDownScreen.current = { x: e.clientX, y: e.clientY };
  };

  const handleGroundPointerUp = (e: ThreeEvent<PointerEvent>) => {
    if (!pointerDownScreen.current) return;
    const moved = Math.hypot(
      e.clientX - pointerDownScreen.current.x,
      e.clientY - pointerDownScreen.current.y
    );
    pointerDownScreen.current = null;
    const maxTapSlop = e.pointerType === 'touch' ? 18 : 8;
    if (moved > maxTapSlop) return;

    e.stopPropagation();
    let targetX = e.point.x;
    let targetZ = e.point.z;

    for (const [tx, tz, tScale] of TREE_COORDS) {
      const minClearance = 1.95 * tScale;
      const dx = targetX - tx;
      const dz = targetZ - tz;
      const d = Math.hypot(dx, dz);
      if (d < minClearance) {
        const nx = d > 0.001 ? dx / d : 0;
        const nz = d > 0.001 ? dz / d : 1;
        targetX = tx + nx * minClearance;
        targetZ = tz + nz * minClearance;
      }
    }

    const dist = Math.hypot(targetX, targetZ);
    if (dist < ISLAND_RADIUS - 1.6) {
      soundService.playClick();
      onSetWalkTarget([targetX, 0, targetZ]);
    }
  };

  return (
    <>
      <color attach="background" args={['#dceef5']} />
      <fogExp2 attach="fog" args={['#dceef5', 0.0052]} />

      <ambientLight color="#fff6ec" intensity={0.95} />
      <directionalLight
        color="#fffaee"
        intensity={1.35}
        position={[24, 42, 22]}
        castShadow
        shadow-mapSize={[shadowMapRes, shadowMapRes]}
        shadow-camera-near={0.5}
        shadow-camera-far={110}
        shadow-camera-left={-32}
        shadow-camera-right={32}
        shadow-camera-top={32}
        shadow-camera-bottom={-32}
        shadow-bias={-0.0004}
      />
      <directionalLight color="#b5daf5" intensity={0.45} position={[-20, 18, -20]} />

      <DriftingClouds />

      <Physics gravity={[0, -22, 0]}>
        {/* Floating Island Terrarium Base */}
        <RigidBody type="fixed" colliders={false} friction={0}>
          <CylinderCollider args={[2.1, ISLAND_RADIUS]} position={[0, -2.1, 0]} />

          <mesh
            position={[0, -0.15, 0]}
            receiveShadow
            onPointerDown={handleGroundPointerDown}
            onPointerUp={handleGroundPointerUp}
          >
            <cylinderGeometry args={[ISLAND_RADIUS, ISLAND_RADIUS - 0.3, 0.3, 64]} />
            <meshLambertMaterial color="#82b956" />
          </mesh>

          <mesh position={[0, -2.25, 0]} receiveShadow>
            <cylinderGeometry args={[ISLAND_RADIUS - 0.3, ISLAND_RADIUS - 3.2, 3.9, 48]} />
            <meshLambertMaterial color="#7c5438" />
          </mesh>

          {rimRocks.map((rock, idx) => (
            <mesh key={idx} position={rock.pos} rotation={rock.rot}>
              <dodecahedronGeometry args={[rock.radius, 0]} />
              <meshLambertMaterial color="#6e492e" />
            </mesh>
          ))}

          {/* Scenic Pond */}
          <group position={[-6.2, 0.02, 5.2]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <circleGeometry args={[2.6, 28]} />
              <meshLambertMaterial color="#d9c6a5" />
            </mesh>
            <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[2.25, 28]} />
              <meshLambertMaterial color="#5ab2c6" />
            </mesh>
          </group>

          {cobblestones.map((stone, idx) => (
            <mesh
              key={idx}
              position={stone.pos}
              rotation={[0, stone.rotY, 0]}
              receiveShadow
              onPointerDown={handleGroundPointerDown}
              onPointerUp={handleGroundPointerUp}
            >
              <boxGeometry args={stone.size} />
              <meshLambertMaterial color={stone.color} />
            </mesh>
          ))}
        </RigidBody>

        {/* Interactive Landmark Buildings */}
        <LandmarkBuildings onSelectLandmark={onSelectLandmark} />

        {/* Collidable Conifer Pine Forest */}
        {TREE_COORDS.map(([x, z, scale], idx) => (
          <ConiferTree key={idx} x={x} z={z} scale={scale} />
        ))}

        {/* Autonomous Roaming Island Puppy */}
        <IslandDog characterPosRef={characterPosRef} />

        {/* Playable Explorer Character & Adaptive Camera */}
        <ExplorerCharacter
          walkTarget={walkTarget}
          onReachTarget={onClearWalkTarget}
          onStartManualExplore={onStartManualExplore}
          characterPosRef={characterPosRef}
          activeOverlay={activeOverlay}
          isExploring={isExploring}
          hasManualWalk={hasManualWalk}
        />
      </Physics>

      <ClickTargetBeacon target={walkTarget} />

      <LandmarkMarkers
        characterPosRef={characterPosRef}
        activeOverlay={activeOverlay}
        onSelectLandmark={onSelectLandmark}
      />
    </>
  );
}
