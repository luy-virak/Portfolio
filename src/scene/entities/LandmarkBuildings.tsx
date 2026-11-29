import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { LandmarkId } from '@shared/types/portfolio';
import { LANDMARK_POSITIONS } from '@/config/world.config';
import { soundService } from '@/services/sound.service';

interface LandmarkBuildingsProps {
  onSelectLandmark: (landmark: LandmarkId) => void;
}

export function LandmarkBuildings({ onSelectLandmark }: LandmarkBuildingsProps) {
  const wheelRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (wheelRef.current) {
      wheelRef.current.rotation.z -= Math.min(delta, 0.05) * 0.9;
    }
  });

  return (
    <>
      {/* 1. Central Atelier Hub Pavilion — "Job Experience" */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[2.3, 2.0, 2.0]} position={[0, 2.0, -4.0]} />
        <group
          position={LANDMARK_POSITIONS.experience.building}
          onClick={(e) => {
            e.stopPropagation();
            soundService.playClick();
            onSelectLandmark('experience');
          }}
        >
          <mesh position={[0, 1.6, 0]} castShadow receiveShadow>
            <boxGeometry args={[4.4, 3.2, 3.8]} />
            <meshLambertMaterial color="#c8533d" />
          </mesh>
          <mesh position={[0, 4.3, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[3.7, 2.2, 4]} />
            <meshLambertMaterial color="#38271e" />
          </mesh>
          <mesh position={[0, 2.2, 2.25]} castShadow>
            <boxGeometry args={[2.4, 0.16, 1.1]} />
            <meshLambertMaterial color="#f1dfc8" />
          </mesh>
          <mesh position={[0, 0.9, 1.92]}>
            <boxGeometry args={[1.0, 1.8, 0.1]} />
            <meshLambertMaterial color="#221712" />
          </mesh>
          <mesh position={[-1.25, 1.55, 1.92]}>
            <boxGeometry args={[0.75, 0.75, 0.08]} />
            <meshBasicMaterial color="#ffefb8" />
          </mesh>
          <mesh position={[1.25, 1.55, 1.92]}>
            <boxGeometry args={[0.75, 0.75, 0.08]} />
            <meshBasicMaterial color="#ffefb8" />
          </mesh>
          <mesh position={[1.3, 4.4, -0.6]} castShadow>
            <boxGeometry args={[0.6, 1.6, 0.6]} />
            <meshLambertMaterial color="#6e6561" />
          </mesh>
        </group>
      </RigidBody>

      {/* 2. "About Me" Pine-Sage Archive Library (West) */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider
          args={[1.9, 1.8, 1.8]}
          position={[-11.5, 1.8, -2.5]}
          rotation={[0, 0.35, 0]}
        />
        <group
          position={LANDMARK_POSITIONS.about.building}
          rotation={[0, 0.35, 0]}
          onClick={(e) => {
            e.stopPropagation();
            soundService.playClick();
            onSelectLandmark('about');
          }}
        >
          <mesh position={[0, 1.4, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.6, 2.8, 3.4]} />
            <meshLambertMaterial color="#486b51" />
          </mesh>
          <mesh position={[0, 3.65, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[3.2, 1.8, 4]} />
            <meshLambertMaterial color="#273b2c" />
          </mesh>
          <mesh position={[0, 2.65, 1.78]} castShadow>
            <boxGeometry args={[1.8, 0.55, 0.14]} />
            <meshLambertMaterial color="#f6ebd9" />
          </mesh>
          <mesh position={[0.9, 1.3, 1.72]}>
            <boxGeometry args={[1.0, 1.0, 0.1]} />
            <meshBasicMaterial color="#ffea9f" />
          </mesh>
          <mesh position={[-0.7, 0.75, 1.72]}>
            <boxGeometry args={[0.8, 1.5, 0.1]} />
            <meshLambertMaterial color="#221712" />
          </mesh>
        </group>
      </RigidBody>

      {/* 3. "My Work" Slate-Indigo Gallery Workshop (East) */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider
          args={[2.1, 1.9, 1.85]}
          position={[11.5, 1.9, -2.5]}
          rotation={[0, -0.35, 0]}
        />
        <group
          position={LANDMARK_POSITIONS.work.building}
          rotation={[0, -0.35, 0]}
          onClick={(e) => {
            e.stopPropagation();
            soundService.playClick();
            onSelectLandmark('work');
          }}
        >
          <mesh position={[0, 1.45, 0]} castShadow receiveShadow>
            <boxGeometry args={[4.0, 2.9, 3.5]} />
            <meshLambertMaterial color="#3d668c" />
          </mesh>
          <mesh position={[0, 3.85, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[3.4, 2.0, 4]} />
            <meshLambertMaterial color="#1f3448" />
          </mesh>
          <mesh position={[-0.8, 1.35, 1.78]}>
            <boxGeometry args={[1.6, 1.2, 0.1]} />
            <meshBasicMaterial color="#ffefb8" />
          </mesh>
          <mesh position={[0.9, 0.85, 1.78]}>
            <boxGeometry args={[1.1, 1.7, 0.1]} />
            <meshLambertMaterial color="#181f26" />
          </mesh>
          <mesh position={[0, 2.8, 1.82]} castShadow>
            <boxGeometry args={[1.9, 0.58, 0.15]} />
            <meshLambertMaterial color="#f5edd6" />
          </mesh>
          <mesh ref={wheelRef} position={[2.12, 1.2, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
            <torusGeometry args={[0.75, 0.12, 8, 12]} />
            <meshLambertMaterial color="#6d482c" />
          </mesh>
        </group>
      </RigidBody>

      {/* 4. "Contact" Amber-Terracotta Telegraph Outpost (South-East) */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider
          args={[1.7, 1.8, 1.6]}
          position={[3.5, 1.8, 12.8]}
          rotation={[0, -Math.PI * 0.85, 0]}
        />
        <group
          position={LANDMARK_POSITIONS.contact.building}
          rotation={[0, -Math.PI * 0.85, 0]}
          onClick={(e) => {
            e.stopPropagation();
            soundService.playClick();
            onSelectLandmark('contact');
          }}
        >
          <mesh position={[0, 1.3, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.2, 2.6, 3.0]} />
            <meshLambertMaterial color="#d97736" />
          </mesh>
          <mesh position={[0, 3.65, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[2.8, 2.2, 4]} />
            <meshLambertMaterial color="#3d2719" />
          </mesh>
          <mesh position={[0, 5.1, 0]}>
            <cylinderGeometry args={[0.06, 0.1, 2.2, 6]} />
            <meshLambertMaterial color="#8a7b73" />
          </mesh>
          <mesh position={[0, 5.6, 0]}>
            <boxGeometry args={[0.9, 0.07, 0.07]} />
            <meshLambertMaterial color="#543621" />
          </mesh>
          <mesh position={[0, 6.25, 0]}>
            <sphereGeometry args={[0.16, 12, 12]} />
            <meshBasicMaterial color="#ff6b4a" />
          </mesh>
          <mesh position={[0, 0.75, 1.52]}>
            <boxGeometry args={[0.85, 1.5, 0.1]} />
            <meshLambertMaterial color="#221712" />
          </mesh>
          <mesh position={[0.85, 1.4, 1.52]}>
            <boxGeometry args={[0.68, 0.68, 0.08]} />
            <meshBasicMaterial color="#ffea9f" />
          </mesh>
        </group>
      </RigidBody>
    </>
  );
}
