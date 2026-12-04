import * as THREE from 'three';

export interface ChibiRigOptions {
  shirtColor?: number;
  pantsColor?: number;
  hairColor?: number;
  skinColor?: number;
  glasses?: boolean;
  halo?: boolean;
  hatColor?: number | null;
  backpackColor?: number | null;
}

export interface ChibiRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  headGroup: THREE.Group;
}

export interface GoldenRetrieverRig {
  root: THREE.Group;
  legs: THREE.Group[];
  tailPivot: THREE.Group;
}

export function createChibiRig({
  shirtColor = 0x1d1e22,
  pantsColor = 0x2f3238,
  hairColor = 0x1a1b1e,
  skinColor = 0xf3d2b3,
  glasses = false,
  halo = false,
  hatColor = null,
  backpackColor = null,
}: ChibiRigOptions = {}): ChibiRig {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.8 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.85 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.88 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.9 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0xf6f3eb, roughness: 0.82 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x18181a, roughness: 0.4 });

  if (halo) {
    const haloRing = new THREE.Mesh(
      new THREE.RingGeometry(0.32, 0.42, 28),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.65,
        side: THREE.DoubleSide,
      })
    );
    haloRing.rotation.x = -Math.PI / 2;
    haloRing.position.y = 0.03;
    root.add(haloRing);
  }

  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.1, 0.3, 0);
  const lPant = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.16), pantsMat);
  lPant.position.y = -0.12;
  lPant.castShadow = true;
  const lShoe = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.08, 0.22), shoeMat);
  lShoe.position.set(0, -0.26, 0.03);
  lShoe.castShadow = true;
  leftLeg.add(lPant, lShoe);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.1, 0.3, 0);
  const rPant = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.16), pantsMat);
  rPant.position.y = -0.12;
  rPant.castShadow = true;
  const rShoe = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.08, 0.22), shoeMat);
  rShoe.position.set(0, -0.26, 0.03);
  rShoe.castShadow = true;
  rightLeg.add(rPant, rShoe);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.36, 0.24), shirtMat);
  torso.position.y = 0.47;
  torso.castShadow = true;

  if (backpackColor) {
    const pack = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.28, 0.13),
      new THREE.MeshStandardMaterial({ color: backpackColor, roughness: 0.85 })
    );
    pack.position.set(0, 0.48, -0.17);
    pack.castShadow = true;
    bodyPivot.add(pack);
  }

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.24, 0.6, 0);
  const lSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 0.14), shirtMat);
  lSleeve.position.y = -0.07;
  lSleeve.castShadow = true;
  const lHand = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.13, 0.09), skinMat);
  lHand.position.y = -0.21;
  leftArm.add(lSleeve, lHand);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.24, 0.6, 0);
  const rSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 0.14), shirtMat);
  rSleeve.position.y = -0.07;
  rSleeve.castShadow = true;
  const rHand = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.13, 0.09), skinMat);
  rHand.position.y = -0.21;
  rightArm.add(rSleeve, rHand);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.86, 0);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.35, 0.36), skinMat);
  head.castShadow = true;
  headGroup.add(head);

  const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.15, 0.4), hairMat);
  hairTop.position.set(0, 0.15, -0.01);
  hairTop.castShadow = true;
  const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.25, 0.14), hairMat);
  hairBack.position.set(0, 0.02, -0.15);
  const bangs1 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.09, 0.08), hairMat);
  bangs1.position.set(-0.1, 0.11, 0.17);
  bangs1.rotation.z = 0.18;
  const bangs2 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.08), hairMat);
  bangs2.position.set(0.08, 0.12, 0.17);
  bangs2.rotation.z = -0.15;
  headGroup.add(hairTop, hairBack, bangs1, bangs2);

  if (hatColor) {
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.21, 0.22, 0.1, 12),
      new THREE.MeshStandardMaterial({ color: hatColor, roughness: 0.85 })
    );
    cap.position.set(0, 0.22, 0);
    const brim = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.03, 0.18),
      new THREE.MeshStandardMaterial({ color: hatColor, roughness: 0.85 })
    );
    brim.position.set(0, 0.18, 0.19);
    headGroup.add(cap, brim);
  }

  for (const ex of [-0.09, 0.09]) {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.05, 0.02), eyeMat);
    eye.position.set(ex, -0.01, 0.185);
    headGroup.add(eye);
  }

  if (glasses) {
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x1a1b1f, roughness: 0.4 });
    for (const gx of [-0.09, 0.09]) {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.013, 8, 16), frameMat);
      rim.position.set(gx, -0.01, 0.195);
      headGroup.add(rim);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.015, 0.015), frameMat);
    bridge.position.set(0, 0.0, 0.195);
    headGroup.add(bridge);
  }

  bodyPivot.add(leftLeg, rightLeg, torso, leftArm, rightArm, headGroup);
  return { root, bodyPivot, leftLeg, rightLeg, leftArm, rightArm, headGroup };
}

export function createGoldenRetrieverRig(): GoldenRetrieverRig {
  const root = new THREE.Group();
  root.userData.isDog = true;
  const furMat = new THREE.MeshStandardMaterial({ color: 0xd8a24a, roughness: 0.88 });
  const lightFur = new THREE.MeshStandardMaterial({ color: 0xe8c27a, roughness: 0.9 });
  const noseMat = new THREE.MeshStandardMaterial({ color: 0x221e1b, roughness: 0.5 });
  const collarMat = new THREE.MeshStandardMaterial({ color: 0xc64734, roughness: 0.7 });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.48), furMat);
  torso.position.set(0, 0.26, 0);
  torso.castShadow = true;

  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.2, 0.14), lightFur);
  chest.position.set(0, 0.26, 0.22);

  const collar = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.06, 0.12), collarMat);
  collar.position.set(0, 0.34, 0.23);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.2, 0.24), furMat);
  head.position.set(0, 0.42, 0.29);
  head.castShadow = true;

  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.1, 0.14), lightFur);
  snout.position.set(0, 0.38, 0.43);
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.045, 0.04), noseMat);
  nose.position.set(0, 0.4, 0.5);

  for (const ex of [-0.12, 0.12]) {
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.09), furMat);
    ear.position.set(ex, 0.42, 0.26);
    ear.rotation.z = ex > 0 ? -0.18 : 0.18;
    root.add(ear);
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.032, 0.02), noseMat);
    eye.position.set(ex * 0.55, 0.44, 0.415);
    root.add(eye);
  }

  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.32, -0.24);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.065, 0.24), lightFur);
  tail.position.set(0, 0.05, -0.11);
  tail.rotation.x = 0.45;
  tailPivot.add(tail);

  const legs: THREE.Group[] = [];
  for (const [lx, lz] of [
    [-0.08, 0.16],
    [0.08, 0.16],
    [-0.08, -0.16],
    [0.08, -0.16],
  ]) {
    const legPivot = new THREE.Group();
    legPivot.position.set(lx, 0.18, lz);
    const legMesh = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.18, 0.075), furMat);
    legMesh.position.y = -0.09;
    legMesh.castShadow = true;
    legPivot.add(legMesh);
    root.add(legPivot);
    legs.push(legPivot);
  }

  root.add(torso, chest, collar, head, snout, nose, tailPivot);
  return { root, legs, tailPivot };
}
