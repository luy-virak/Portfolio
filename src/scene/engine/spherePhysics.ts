import * as THREE from 'three';

export interface SphereCollider {
  dir: THREE.Vector3;
  r: number;
}

export function addLocalCollider(
  colliders: SphereCollider[],
  group: THREE.Object3D,
  localX: number,
  localZ: number,
  radius: number
): void {
  group.updateMatrixWorld(true);
  const worldPt = new THREE.Vector3(localX, 0.2, localZ).applyMatrix4(group.matrixWorld);
  colliders.push({ dir: worldPt.normalize(), r: radius });
}

/**
 * Iterative solid spherical collision solver preventing characters from walking
 * through pine trees, bushes, buildings, signposts, SUV, pond, NPCs, or the Golden Retriever.
 */
export function resolveSphereCollisions(
  dir: THREE.Vector3,
  selfRadius: number,
  planetRadius: number,
  staticColliders: SphereCollider[],
  extraObstacles: SphereCollider[] = []
): boolean {
  const pos = dir.clone().normalize().multiplyScalar(planetRadius);
  const obsPos = new THREE.Vector3();
  const push = new THREE.Vector3();
  let hitAny = false;

  for (let iter = 0; iter < 4; iter++) {
    let moved = false;

    for (let i = 0; i < staticColliders.length; i++) {
      const obs = staticColliders[i];
      obsPos.copy(obs.dir).multiplyScalar(planetRadius);
      const minDist = selfRadius + obs.r;
      const distSq = pos.distanceToSquared(obsPos);
      if (distSq < minDist * minDist) {
        const dist = Math.sqrt(distSq);
        if (dist > 0.0001) {
          push.copy(pos).sub(obsPos).multiplyScalar((minDist - dist) / dist);
        } else {
          push.set(1, 0, 0).cross(obs.dir);
          if (push.lengthSq() < 0.001) push.set(0, 0, 1).cross(obs.dir);
          push.normalize().multiplyScalar(minDist);
        }
        pos.add(push).normalize().multiplyScalar(planetRadius);
        moved = true;
        hitAny = true;
      }
    }

    for (let i = 0; i < extraObstacles.length; i++) {
      const obs = extraObstacles[i];
      obsPos.copy(obs.dir).multiplyScalar(planetRadius);
      const minDist = selfRadius + obs.r;
      const distSq = pos.distanceToSquared(obsPos);
      if (distSq < minDist * minDist) {
        const dist = Math.sqrt(distSq);
        if (dist > 0.0001) {
          push.copy(pos).sub(obsPos).multiplyScalar((minDist - dist) / dist);
        } else {
          push.set(0, 1, 0).cross(obs.dir);
          if (push.lengthSq() < 0.001) push.set(1, 0, 0).cross(obs.dir);
          push.normalize().multiplyScalar(minDist);
        }
        pos.add(push).normalize().multiplyScalar(planetRadius);
        moved = true;
        hitAny = true;
      }
    }

    if (!moved) break;
  }

  dir.copy(pos).normalize();
  return hitAny;
}
