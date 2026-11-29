import { CylinderCollider, RigidBody } from '@react-three/rapier';

interface ConiferTreeProps {
  x: number;
  z: number;
  scale: number;
}

const FOLIAGE_COLORS = ['#285632', '#33683e', '#3d7b4a', '#4e8d5b'];

export function ConiferTree({ x, z, scale }: ConiferTreeProps) {
  return (
    <RigidBody type="fixed" colliders={false} friction={0}>
      <CylinderCollider args={[2.0 * scale, 1.42 * scale]} position={[x, 2.0 * scale, z]} />
      <group position={[x, 0, z]}>
        <mesh position={[0, 1.1 * scale, 0]} castShadow>
          <cylinderGeometry args={[0.24 * scale, 0.36 * scale, 2.2 * scale, 8]} />
          <meshLambertMaterial color="#543621" />
        </mesh>
        {FOLIAGE_COLORS.map((color, idx) => (
          <mesh
            key={color}
            position={[0, (1.8 + idx * 1.12) * scale, 0]}
            castShadow
            receiveShadow
          >
            <coneGeometry args={[(2.15 - idx * 0.37) * scale, (1.9 - idx * 0.2) * scale, 7]} />
            <meshLambertMaterial color={color} />
          </mesh>
        ))}
      </group>
    </RigidBody>
  );
}
