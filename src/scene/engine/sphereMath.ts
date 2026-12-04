import * as THREE from 'three';

export function latLonToDir(lat: number, lon: number): THREE.Vector3 {
  const cosLat = Math.cos(lat);
  return new THREE.Vector3(
    cosLat * Math.sin(lon),
    Math.sin(lat),
    cosLat * Math.cos(lon)
  ).normalize();
}

export function dirToCanvasXY(
  dir: THREE.Vector3,
  w: number,
  h: number
): { x: number; y: number } {
  const n = dir.clone().normalize();
  let phi = Math.atan2(n.z, -n.x);
  if (phi < 0) phi += Math.PI * 2;
  const theta = Math.acos(Math.max(-1, Math.min(1, n.y)));
  return {
    x: (phi / (Math.PI * 2)) * w,
    y: (theta / Math.PI) * h,
  };
}

export function placeOnSphere(
  obj: THREE.Object3D,
  dir: THREE.Vector3,
  radius: number,
  yaw = 0,
  sink = 0
): void {
  const up = dir.clone().normalize();
  obj.position.copy(up).multiplyScalar(radius - sink);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), up);
  if (yaw) {
    q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw));
  }
  obj.quaternion.copy(q);
}

export function slerpDir(a: THREE.Vector3, b: THREE.Vector3, t: number): THREE.Vector3 {
  const dot = Math.max(-1, Math.min(1, a.dot(b)));
  const omega = Math.acos(dot);
  if (omega < 0.0001) return a.clone();
  const sinO = Math.sin(omega);
  return a
    .clone()
    .multiplyScalar(Math.sin((1 - t) * omega) / sinO)
    .add(b.clone().multiplyScalar(Math.sin(t * omega) / sinO))
    .normalize();
}

export function sampleSphericalChain(
  waypoints: THREE.Vector3[],
  closed = false,
  stepsPerSeg = 26
): THREE.Vector3[] {
  const pts: THREE.Vector3[] = [];
  const count = closed ? waypoints.length : waypoints.length - 1;
  for (let i = 0; i < count; i++) {
    const a = waypoints[i];
    const b = waypoints[(i + 1) % waypoints.length];
    for (let s = 0; s < stepsPerSeg; s++) {
      pts.push(slerpDir(a, b, s / stepsPerSeg));
    }
  }
  if (!closed && waypoints.length > 0) {
    pts.push(waypoints[waypoints.length - 1].clone());
  }
  return pts;
}

export function syncObjectOnSphere(
  obj: THREE.Object3D,
  dir: THREE.Vector3,
  forward: THREE.Vector3,
  radius: number,
  altitude = 0
): void {
  const up = dir.clone().normalize();
  const fwd = forward.clone().sub(up.clone().multiplyScalar(forward.dot(up)));
  if (fwd.lengthSq() < 1e-6) {
    fwd.set(1, 0, 0).cross(up);
    if (fwd.lengthSq() < 1e-6) fwd.set(0, 0, 1).cross(up);
  }
  fwd.normalize();
  const right = new THREE.Vector3().crossVectors(up, fwd).normalize();
  const m = new THREE.Matrix4().makeBasis(right, up, fwd);
  obj.quaternion.setFromRotationMatrix(m);
  obj.position.copy(up).multiplyScalar(radius + altitude);
}

export function createRng(seed = 202604): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
