import * as THREE from 'three';
import {
  EXTRA_BUILDINGS,
  PLANET_RADIUS,
  POND_DIR,
  SUV_DIR,
  ZONES,
} from '@/config/planet.config';
import { createBarkTexture, createPineFoliageTexture } from './proceduralTextures';
import { createRng } from './sphereMath';
import { SphereCollider } from './spherePhysics';

function createScallopedPineTierGeo(
  bottomR: number,
  topR: number,
  height: number,
  lobes = 7,
  radialSegs = 28
): THREE.CylinderGeometry {
  const geo = new THREE.CylinderGeometry(topR, bottomR, height, radialSegs, 3, false);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r > 0.001) {
      const ang = Math.atan2(z, x);
      const t = (y + height / 2) / height;
      const flare =
        1 + (1 - t) * (0.18 * Math.sin(ang * lobes) + 0.08 * Math.cos(ang * lobes * 2));
      const droop = (1 - t) * Math.sin(ang * lobes) * -0.045;
      pos.setXYZ(i, x * flare, y + droop, z * flare);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

export function buildNature(
  worldGroup: THREE.Group,
  allRoadPoints: THREE.Vector3[],
  staticColliders: SphereCollider[]
): void {
  const rng = createRng(48291);

  const clearZones = [
    { dir: ZONES.about.dir, rad: 2.35 },
    { dir: ZONES.about.doorOffset, rad: 1.35 },
    { dir: SUV_DIR, rad: 1.35 },
    { dir: ZONES.work.dir, rad: 2.35 },
    { dir: ZONES.work.doorOffset, rad: 1.35 },
    { dir: ZONES.contact.dir, rad: 2.3 },
    { dir: ZONES.contact.doorOffset, rad: 1.35 },
    { dir: EXTRA_BUILDINGS.school.dir, rad: 2.65 },
    { dir: EXTRA_BUILDINGS.school.door, rad: 1.35 },
    { dir: EXTRA_BUILDINGS.cafe.dir, rad: 2.15 },
    { dir: EXTRA_BUILDINGS.cafe.door, rad: 1.25 },
    { dir: EXTRA_BUILDINGS.cottageNE.dir, rad: 1.85 },
    { dir: EXTRA_BUILDINGS.cottageS.dir, rad: 1.85 },
    { dir: EXTRA_BUILDINGS.cottageSB.dir, rad: 1.85 },
    { dir: POND_DIR, rad: 1.65 },
  ];

  const treeTransforms: {
    dir: THREE.Vector3;
    pos: THREE.Vector3;
    scale: number;
    yaw: number;
    variant: number;
  }[] = [];

  function isClearForTree(dir: THREE.Vector3, minTreeGap = 0.62): boolean {
    const pos = dir.clone().multiplyScalar(PLANET_RADIUS);
    for (const cz of clearZones) {
      if (pos.distanceTo(cz.dir.clone().multiplyScalar(PLANET_RADIUS)) < cz.rad) return false;
    }
    for (let i = 0; i < allRoadPoints.length; i += 2) {
      if (pos.distanceTo(allRoadPoints[i].clone().multiplyScalar(PLANET_RADIUS)) < 0.94) {
        return false;
      }
    }
    for (let i = 0; i < treeTransforms.length; i++) {
      if (pos.distanceTo(treeTransforms[i].pos) < minTreeGap) return false;
    }
    return true;
  }

  function tryAddTree(dir: THREE.Vector3, minGap = 0.62): boolean {
    if (!isClearForTree(dir, minGap)) return false;
    const pos = dir.clone().multiplyScalar(PLANET_RADIUS);
    const scale = 0.72 + rng() * 0.62;
    treeTransforms.push({
      dir: dir.clone(),
      pos,
      scale,
      yaw: rng() * Math.PI * 2,
      variant: Math.floor(rng() * 3),
    });
    staticColliders.push({
      dir: dir.clone(),
      r: 0.34 * scale,
    });
    return true;
  }

  // 1) 24 Fibonacci-sphere forest groves covering every hemisphere & pole
  const groveCount = 24;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let g = 0; g < groveCount; g++) {
    const y = 1 - ((g + 0.5) / groveCount) * 2;
    const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * g;
    const center = new THREE.Vector3(
      Math.cos(theta) * radiusAtY,
      y,
      Math.sin(theta) * radiusAtY
    ).normalize();

    const ref = Math.abs(center.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    const t1 = new THREE.Vector3().crossVectors(ref, center).normalize();
    const t2 = new THREE.Vector3().crossVectors(center, t1).normalize();

    let placed = 0;
    for (let attempt = 0; attempt < 55 && placed < 14; attempt++) {
      const ang = rng() * Math.PI * 2;
      const spread = Math.sqrt(rng()) * 0.32;
      const d = center
        .clone()
        .addScaledVector(t1, Math.cos(ang) * spread)
        .addScaledVector(t2, Math.sin(ang) * spread)
        .normalize();
      if (tryAddTree(d, 0.6)) placed++;
    }
  }

  // 2) Uniform global filler pass to eliminate bare patches
  for (let attempt = 0; attempt < 1100 && treeTransforms.length < 395; attempt++) {
    const u = rng() * 2 - 1;
    const phi = rng() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    const d = new THREE.Vector3(s * Math.cos(phi), u, s * Math.sin(phi)).normalize();
    tryAddTree(d, 0.68);
  }

  // GPU-instanced sculpted pine trees (3 forest-green color variants)
  const trunkGeo = new THREE.CylinderGeometry(0.07, 0.13, 0.58, 7);
  trunkGeo.translate(0, 0.25, 0);
  const trunkMat = new THREE.MeshStandardMaterial({ map: createBarkTexture(), roughness: 0.95 });

  const tier1Geo = createScallopedPineTierGeo(0.56, 0.14, 0.68, 7);
  tier1Geo.translate(0, 0.72, 0);
  const tier2Geo = createScallopedPineTierGeo(0.45, 0.1, 0.62, 6);
  tier2Geo.translate(0, 1.18, 0);
  const tier3Geo = createScallopedPineTierGeo(0.32, 0.02, 0.56, 5);
  tier3Geo.translate(0, 1.62, 0);

  const pineMats = [
    new THREE.MeshStandardMaterial({
      map: createPineFoliageTexture('#23452C', '#38633C', '#162C1D'),
      roughness: 0.92,
    }),
    new THREE.MeshStandardMaterial({
      map: createPineFoliageTexture('#2D5233', '#447044', '#1B3621'),
      roughness: 0.92,
    }),
    new THREE.MeshStandardMaterial({
      map: createPineFoliageTexture('#1E3B27', '#305737', '#122619'),
      roughness: 0.92,
    }),
  ];

  const upVec = new THREE.Vector3(0, 1, 0);
  const dummy = new THREE.Object3D();

  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, treeTransforms.length);
  trunkInst.castShadow = true;
  trunkInst.receiveShadow = true;

  const buckets: THREE.Matrix4[][] = [[], [], []];
  treeTransforms.forEach((t, idx) => {
    dummy.position.copy(t.dir).multiplyScalar(PLANET_RADIUS - 0.08);
    const q = new THREE.Quaternion().setFromUnitVectors(upVec, t.dir);
    q.multiply(new THREE.Quaternion().setFromAxisAngle(upVec, t.yaw));
    dummy.quaternion.copy(q);
    dummy.scale.setScalar(t.scale);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(idx, dummy.matrix);
    buckets[t.variant].push(dummy.matrix.clone());
  });
  trunkInst.instanceMatrix.needsUpdate = true;
  worldGroup.add(trunkInst);

  buckets.forEach((matrices, vIdx) => {
    if (!matrices.length) return;
    for (const geo of [tier1Geo, tier2Geo, tier3Geo]) {
      const inst = new THREE.InstancedMesh(geo, pineMats[vIdx], matrices.length);
      inst.castShadow = true;
      inst.receiveShadow = true;
      matrices.forEach((m, i) => inst.setMatrixAt(i, m));
      inst.instanceMatrix.needsUpdate = true;
      worldGroup.add(inst);
    }
  });

  // 3) Mossy bushes (96 instanced clusters with small colliders)
  const bushList: THREE.Vector3[] = [];
  for (let attempt = 0; attempt < 450 && bushList.length < 96; attempt++) {
    const u = rng() * 2 - 1;
    const phi = rng() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    const d = new THREE.Vector3(s * Math.cos(phi), u, s * Math.sin(phi)).normalize();
    if (isClearForTree(d, 0.45)) bushList.push(d);
  }
  const bushGeo = new THREE.DodecahedronGeometry(0.24, 1);
  const bushMat = new THREE.MeshStandardMaterial({ color: 0x3d5e34, roughness: 0.94 });
  const bushInst = new THREE.InstancedMesh(bushGeo, bushMat, bushList.length);
  bushInst.castShadow = true;
  bushInst.receiveShadow = true;
  bushList.forEach((dir, i) => {
    dummy.position.copy(dir).multiplyScalar(PLANET_RADIUS - 0.04);
    const q = new THREE.Quaternion().setFromUnitVectors(upVec, dir);
    q.multiply(new THREE.Quaternion().setFromAxisAngle(upVec, rng() * Math.PI * 2));
    dummy.quaternion.copy(q);
    const s = 0.72 + rng() * 0.65;
    dummy.scale.set(s * 1.2, s * 0.8, s);
    dummy.updateMatrix();
    bushInst.setMatrixAt(i, dummy.matrix);
    staticColliders.push({ dir: dir.clone(), r: 0.17 * s });
  });
  bushInst.instanceMatrix.needsUpdate = true;
  worldGroup.add(bushInst);

  // 4) Meadow grass tufts (360 instanced blades)
  const grassGeo = new THREE.ConeGeometry(0.05, 0.22, 4);
  grassGeo.translate(0, 0.1, 0);
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x6b7e3e, roughness: 0.96 });
  const grassDirs: THREE.Vector3[] = [];
  for (let attempt = 0; attempt < 900 && grassDirs.length < 360; attempt++) {
    const u = rng() * 2 - 1;
    const phi = rng() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    const d = new THREE.Vector3(s * Math.cos(phi), u, s * Math.sin(phi)).normalize();
    const pos = d.clone().multiplyScalar(PLANET_RADIUS);
    let ok = true;
    for (let i = 0; i < allRoadPoints.length; i += 3) {
      if (pos.distanceTo(allRoadPoints[i].clone().multiplyScalar(PLANET_RADIUS)) < 0.72) {
        ok = false;
        break;
      }
    }
    if (ok && pos.distanceTo(POND_DIR.clone().multiplyScalar(PLANET_RADIUS)) > 1.35) {
      grassDirs.push(d);
    }
  }
  const grassInst = new THREE.InstancedMesh(grassGeo, grassMat, grassDirs.length);
  grassDirs.forEach((dir, i) => {
    dummy.position.copy(dir).multiplyScalar(PLANET_RADIUS - 0.03);
    const q = new THREE.Quaternion().setFromUnitVectors(upVec, dir);
    q.multiply(new THREE.Quaternion().setFromAxisAngle(upVec, rng() * Math.PI * 2));
    dummy.quaternion.copy(q);
    dummy.scale.set(0.8 + rng() * 0.6, 0.7 + rng() * 0.8, 0.8 + rng() * 0.6);
    dummy.updateMatrix();
    grassInst.setMatrixAt(i, dummy.matrix);
  });
  grassInst.instanceMatrix.needsUpdate = true;
  worldGroup.add(grassInst);
}
