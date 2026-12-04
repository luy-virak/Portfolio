import * as THREE from 'three';
import {
  EXTRA_BUILDINGS,
  PLANET_RADIUS,
  POND_DIR,
  SUV_DIR,
  ZONES,
} from '@/config/planet.config';
import {
  createBrickTexture,
  createRoofShingleTexture,
  createStripedAwningTexture,
  createWaterTexture,
  createWoodPlankTexture,
} from './proceduralTextures';
import { placeOnSphere } from './sphereMath';
import { addLocalCollider, SphereCollider } from './spherePhysics';

export interface SmokePuff {
  mesh: THREE.Mesh<THREE.SphereGeometry, THREE.MeshStandardMaterial>;
  baseX: number;
  baseZ: number;
  offset: number;
}

export interface BuiltLandmarks {
  suvGroup: THREE.Group;
  pondDuck: THREE.Group;
  schoolFlag: THREE.Mesh;
  smokePuffs: SmokePuff[];
}

function createLandmarkSign(
  titleText: string,
  accentHex = '#B84B36',
  boardW = 1.08,
  boardH = 0.42
): THREE.Group {
  const signGroup = new THREE.Group();

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 204;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#FAF2E1';
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, c.width, 28);
  ctx.strokeStyle = '#563C28';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, c.width - 14, c.height - 14);

  ctx.fillStyle = '#8C6B47';
  for (const [px, py] of [
    [28, 46],
    [c.width - 28, 46],
    [28, c.height - 26],
    [c.width - 28, c.height - 26],
  ]) {
    ctx.beginPath();
    ctx.arc(px, py, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#241F1B';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const fontSize = titleText.length > 12 ? 46 : titleText.length > 9 ? 54 : 62;
  ctx.font = `800 ${fontSize}px "Plus Jakarta Sans", Georgia, sans-serif`;
  ctx.fillText(titleText.toUpperCase(), c.width / 2, c.height / 2 + 12);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  const postMat = new THREE.MeshStandardMaterial({ color: 0x563c28, roughness: 0.92 });
  const faceMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.78 });

  const postHeight = 0.72;
  for (const px of [-boardW * 0.34, boardW * 0.34]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.065, postHeight, 0.065), postMat);
    post.position.set(px, postHeight / 2, 0);
    post.castShadow = true;
    signGroup.add(post);
  }

  const boardY = 0.66;
  const backing = new THREE.Mesh(
    new THREE.BoxGeometry(boardW + 0.06, boardH + 0.06, 0.055),
    postMat
  );
  backing.position.set(0, boardY, 0);
  backing.castShadow = true;
  signGroup.add(backing);

  const faceGeo = new THREE.PlaneGeometry(boardW, boardH);
  const frontFace = new THREE.Mesh(faceGeo, faceMat);
  frontFace.position.set(0, boardY, 0.031);
  const backFace = new THREE.Mesh(faceGeo, faceMat);
  backFace.position.set(0, boardY, -0.031);
  backFace.rotation.y = Math.PI;
  signGroup.add(frontFace, backFace);

  return signGroup;
}

function createGabledRoof(
  width: number,
  height: number,
  depth: number,
  material: THREE.Material
): THREE.Mesh {
  const shape = new THREE.Shape();
  shape.moveTo(-depth / 2, 0);
  shape.lineTo(depth / 2, 0);
  shape.lineTo(0, height);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: width,
    bevelEnabled: false,
  });
  geo.translate(0, 0, -width / 2);
  geo.rotateY(Math.PI / 2);

  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function createWindowMesh(w = 0.3, h = 0.3): THREE.Group {
  const g = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x563c28, roughness: 0.9 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xffe9a8,
    emissive: 0xf0b954,
    emissiveIntensity: 0.32,
    roughness: 0.35,
  });
  const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, h + 0.06, 0.045), frameMat);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.055), glassMat);
  const mullH = new THREE.Mesh(new THREE.BoxGeometry(w, 0.025, 0.065), frameMat);
  const mullV = new THREE.Mesh(new THREE.BoxGeometry(0.025, h, 0.065), frameMat);
  g.add(frame, glass, mullH, mullV);
  return g;
}

export function buildLandmarks(
  worldGroup: THREE.Group,
  interactiveTargets: THREE.Object3D[],
  staticColliders: SphereCollider[]
): BuiltLandmarks {
  const smokePuffs: SmokePuff[] = [];

  const warmWoodMat = new THREE.MeshStandardMaterial({
    map: createWoodPlankTexture('#C69C6D', '#8F6A42', 8),
    roughness: 0.9,
  });
  const creamPlankMat = new THREE.MeshStandardMaterial({
    map: createWoodPlankTexture('#E9DFC9', '#C8BC9F', 9),
    roughness: 0.9,
  });
  const darkTimberMat = new THREE.MeshStandardMaterial({ color: 0x5c402c, roughness: 0.92 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x8f8a7e, roughness: 0.95 });
  const brickMat = new THREE.MeshStandardMaterial({ map: createBrickTexture(), roughness: 0.9 });

  const redShingleMat = new THREE.MeshStandardMaterial({
    map: createRoofShingleTexture('#B84B36', '#863222', '#C95B44'),
    roughness: 0.88,
  });
  const mustardShingleMat = new THREE.MeshStandardMaterial({
    map: createRoofShingleTexture('#C69536', '#946C22', '#D8A846'),
    roughness: 0.88,
  });
  const tealShingleMat = new THREE.MeshStandardMaterial({
    map: createRoofShingleTexture('#2E7E80', '#1E5A5C', '#3A9193'),
    roughness: 0.88,
  });
  const slateShingleMat = new THREE.MeshStandardMaterial({
    map: createRoofShingleTexture('#3C687A', '#294957', '#4A7B8E'),
    roughness: 0.88,
  });
  const plumShingleMat = new THREE.MeshStandardMaterial({
    map: createRoofShingleTexture('#7E4D56', '#5A343B', '#915C66'),
    roughness: 0.88,
  });

  // A. ABOUT ME CABIN (RED GABLED ROOF + PORCH + CHIMNEY + FENCE + SIGN)
  const aboutGroup = new THREE.Group();
  aboutGroup.userData.zoneId = 'about';

  const cabinBase = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.3, 1.56), stoneMat);
  cabinBase.position.y = 0.14;
  cabinBase.castShadow = true;
  cabinBase.receiveShadow = true;

  const cabinBody = new THREE.Mesh(new THREE.BoxGeometry(1.94, 1.02, 1.42), warmWoodMat);
  cabinBody.position.y = 0.78;
  cabinBody.castShadow = true;
  cabinBody.receiveShadow = true;

  const cabinRoof = createGabledRoof(2.34, 0.86, 1.78, redShingleMat);
  cabinRoof.position.y = 1.26;

  const porchDeck = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.14, 0.56), darkTimberMat);
  porchDeck.position.set(0, 0.24, 0.94);
  porchDeck.castShadow = true;
  porchDeck.receiveShadow = true;

  const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.08, 0.64), redShingleMat);
  porchRoof.position.set(0, 1.06, 0.96);
  porchRoof.rotation.x = 0.22;
  porchRoof.castShadow = true;

  for (const px of [-0.52, 0.52]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.78, 0.08), darkTimberMat);
    post.position.set(px, 0.65, 1.16);
    post.castShadow = true;
    aboutGroup.add(post);
  }

  const cabinDoor = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.62, 0.06), darkTimberMat);
  cabinDoor.position.set(0, 0.58, 0.72);

  const cWinL = createWindowMesh(0.32, 0.32);
  cWinL.position.set(-0.62, 0.8, 0.72);
  const cWinR = createWindowMesh(0.32, 0.32);
  cWinR.position.set(0.62, 0.8, 0.72);

  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.76, 0.28), brickMat);
  chimney.position.set(-0.58, 1.78, -0.32);
  chimney.castShadow = true;

  const puffMat = new THREE.MeshStandardMaterial({
    color: 0xfaf6ee,
    roughness: 1,
    transparent: true,
    opacity: 0.78,
  });
  for (let s = 0; s < 4; s++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.11 + s * 0.02, 8, 8), puffMat.clone());
    puff.position.set(-0.58, 2.25 + s * 0.26, -0.32);
    aboutGroup.add(puff);
    smokePuffs.push({ mesh: puff, baseX: -0.58, baseZ: -0.32, offset: s * 0.25 });
  }

  for (let f = 0; f < 3; f++) {
    const fpost = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.06), darkTimberMat);
    fpost.position.set(-1.32 + f * 0.5, 0.2, 1.25);
    fpost.castShadow = true;
    aboutGroup.add(fpost);
  }
  const frail = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.05, 0.04), darkTimberMat);
  frail.position.set(-0.81, 0.24, 1.25);
  aboutGroup.add(frail);

  const aboutSign = createLandmarkSign('About Me', '#B84B36');
  aboutSign.position.set(1.12, 0.02, 1.08);
  aboutSign.rotation.y = -0.28;
  aboutGroup.add(
    cabinBase,
    cabinBody,
    cabinRoof,
    porchDeck,
    porchRoof,
    cabinDoor,
    cWinL,
    cWinR,
    chimney,
    aboutSign
  );

  placeOnSphere(aboutGroup, ZONES.about.dir, PLANET_RADIUS, 0.28, 0.12);
  worldGroup.add(aboutGroup);
  interactiveTargets.push(aboutGroup);
  addLocalCollider(staticColliders, aboutGroup, -0.44, 0.05, 0.86);
  addLocalCollider(staticColliders, aboutGroup, 0.44, 0.05, 0.86);
  addLocalCollider(staticColliders, aboutGroup, 1.12, 1.08, 0.24);

  // Parked boxy matte-silver SUV beside About Me cabin
  const suvGroup = new THREE.Group();
  suvGroup.userData.isSuv = true;
  const suvMetal = new THREE.MeshStandardMaterial({
    color: 0xc4cbd0,
    roughness: 0.42,
    metalness: 0.35,
  });
  const suvTrim = new THREE.MeshStandardMaterial({ color: 0x262a2e, roughness: 0.85 });
  const suvGlass = new THREE.MeshStandardMaterial({
    color: 0x2c4654,
    roughness: 0.2,
    metalness: 0.25,
  });

  const suvLower = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.28, 1.24), suvMetal);
  suvLower.position.y = 0.28;
  suvLower.castShadow = true;
  const suvCabin = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.26, 0.72), suvMetal);
  suvCabin.position.set(0, 0.52, -0.06);
  suvCabin.castShadow = true;
  const suvWin = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.17, 0.64), suvGlass);
  suvWin.position.set(0, 0.53, -0.06);
  const suvRack = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.56), suvTrim);
  suvRack.position.set(0, 0.67, -0.06);
  const spareTire = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.09, 12), suvTrim);
  spareTire.rotation.x = Math.PI / 2;
  spareTire.position.set(0, 0.34, -0.65);

  const hlMat = new THREE.MeshStandardMaterial({
    color: 0xfff4ce,
    emissive: 0xffdf8e,
    emissiveIntensity: 0.45,
  });
  for (const lx of [-0.22, 0.22]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.04), hlMat);
    hl.position.set(lx, 0.3, 0.62);
    suvGroup.add(hl);
  }
  const wheelGeo = new THREE.CylinderGeometry(0.13, 0.13, 0.1, 14);
  wheelGeo.rotateZ(Math.PI / 2);
  for (const wx of [-0.34, 0.34]) {
    for (const wz of [-0.38, 0.38]) {
      const w = new THREE.Mesh(wheelGeo, suvTrim);
      w.position.set(wx, 0.14, wz);
      w.castShadow = true;
      suvGroup.add(w);
    }
  }
  suvGroup.add(suvLower, suvCabin, suvWin, suvRack, spareTire);
  placeOnSphere(suvGroup, SUV_DIR, PLANET_RADIUS, 0.72, 0.04);
  worldGroup.add(suvGroup);
  interactiveTargets.push(suvGroup);
  addLocalCollider(staticColliders, suvGroup, 0, 0, 0.62);

  // B. MY WORK WORKSHOP (MUSTARD-ROOFED STUDIO + PORTFOLIO EASEL + SIGN)
  const workGroup = new THREE.Group();
  workGroup.userData.zoneId = 'work';

  const workBase = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.28, 1.54), stoneMat);
  workBase.position.y = 0.13;
  workBase.castShadow = true;
  workBase.receiveShadow = true;

  const workBody = new THREE.Mesh(new THREE.BoxGeometry(1.98, 1.06, 1.4), creamPlankMat);
  workBody.position.y = 0.78;
  workBody.castShadow = true;
  workBody.receiveShadow = true;

  const workRoof = createGabledRoof(2.34, 0.84, 1.72, mustardShingleMat);
  workRoof.position.y = 1.28;

  const studioDoor = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.66, 0.06), darkTimberMat);
  studioDoor.position.set(-0.46, 0.6, 0.71);

  const bigStudioWin = createWindowMesh(0.74, 0.44);
  bigStudioWin.position.set(0.38, 0.8, 0.71);

  const skylight = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.08, 0.34),
    new THREE.MeshStandardMaterial({ color: 0xb8e2f4, roughness: 0.25 })
  );
  skylight.position.set(0.32, 1.72, 0.38);
  skylight.rotation.x = 0.76;

  const easel = new THREE.Group();
  for (const lx of [-0.14, 0.14]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.78, 0.04), darkTimberMat);
    leg.position.set(lx, 0.38, 0);
    leg.rotation.z = lx > 0 ? 0.12 : -0.12;
    leg.castShadow = true;
    easel.add(leg);
  }
  const backLeg = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.74, 0.04), darkTimberMat);
  backLeg.position.set(0, 0.36, -0.18);
  backLeg.rotation.x = 0.34;
  const canvasBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.36, 0.04),
    new THREE.MeshStandardMaterial({ color: 0xfaf3e3, roughness: 0.85 })
  );
  canvasBoard.position.set(0, 0.56, 0.04);
  canvasBoard.rotation.x = -0.18;
  const paintSwatch1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.14, 0.05),
    new THREE.MeshStandardMaterial({ color: 0x2e7e80, roughness: 0.8 })
  );
  paintSwatch1.position.set(-0.08, 0.58, 0.045);
  paintSwatch1.rotation.x = -0.18;
  const paintSwatch2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.12, 0.05),
    new THREE.MeshStandardMaterial({ color: 0xd97b48, roughness: 0.8 })
  );
  paintSwatch2.position.set(0.1, 0.5, 0.045);
  paintSwatch2.rotation.x = -0.18;
  easel.add(backLeg, canvasBoard, paintSwatch1, paintSwatch2);
  easel.position.set(1.22, 0.02, 0.76);
  easel.rotation.y = -0.45;

  const workSign = createLandmarkSign('My Work', '#C69536');
  workSign.position.set(-1.12, 0.02, 1.04);
  workSign.rotation.y = 0.26;
  workGroup.add(workBase, workBody, workRoof, studioDoor, bigStudioWin, skylight, easel, workSign);

  placeOnSphere(workGroup, ZONES.work.dir, PLANET_RADIUS, -0.42, 0.12);
  worldGroup.add(workGroup);
  interactiveTargets.push(workGroup);
  addLocalCollider(staticColliders, workGroup, -0.46, 0.0, 0.86);
  addLocalCollider(staticColliders, workGroup, 0.46, 0.0, 0.86);
  addLocalCollider(staticColliders, workGroup, 1.22, 0.76, 0.3);
  addLocalCollider(staticColliders, workGroup, -1.12, 1.04, 0.24);

  // C. CONTACT PAVILION (OCTAGONAL TEAL GAZEBO + MAILBOX + SIGN)
  const contactGroup = new THREE.Group();
  contactGroup.userData.zoneId = 'contact';

  const gazBase = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.18, 0.28, 8), stoneMat);
  gazBase.position.y = 0.14;
  gazBase.castShadow = true;
  gazBase.receiveShadow = true;

  const gazCore = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.78, 0.94, 8), creamPlankMat);
  gazCore.position.y = 0.72;
  gazCore.castShadow = true;
  gazCore.receiveShadow = true;

  for (let p = 0; p < 8; p++) {
    const ang = (p / 8) * Math.PI * 2 + Math.PI / 8;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.98, 8), darkTimberMat);
    col.position.set(Math.cos(ang) * 0.94, 0.74, Math.sin(ang) * 0.94);
    col.castShadow = true;
    contactGroup.add(col);
  }

  const gazRoof = new THREE.Mesh(new THREE.ConeGeometry(1.36, 0.94, 8), tealShingleMat);
  gazRoof.position.y = 1.66;
  gazRoof.castShadow = true;

  const gazFinial = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), mustardShingleMat);
  gazFinial.position.y = 2.16;

  const lantern = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 10, 10),
    new THREE.MeshStandardMaterial({
      color: 0xffe99f,
      emissive: 0xf5be58,
      emissiveIntensity: 0.75,
    })
  );
  lantern.position.set(0, 1.12, 0.92);

  const mailbox = new THREE.Group();
  const mbPost = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.64, 0.08), darkTimberMat);
  mbPost.position.y = 0.32;
  mbPost.castShadow = true;
  const mbBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.2, 0.36),
    new THREE.MeshStandardMaterial({ color: 0x2e7e80, roughness: 0.72 })
  );
  mbBox.position.y = 0.66;
  mbBox.castShadow = true;
  const mbFlag = new THREE.Mesh(
    new THREE.BoxGeometry(0.03, 0.16, 0.05),
    new THREE.MeshStandardMaterial({ color: 0xd24a34, roughness: 0.7 })
  );
  mbFlag.position.set(0.14, 0.72, 0.06);
  mailbox.add(mbPost, mbBox, mbFlag);
  mailbox.position.set(1.32, 0, 0.68);

  const contactSign = createLandmarkSign('Contact', '#2E7E80');
  contactSign.position.set(-1.05, 0.02, 1.08);
  contactSign.rotation.y = 0.32;
  contactGroup.add(gazBase, gazCore, gazRoof, gazFinial, lantern, mailbox, contactSign);

  placeOnSphere(contactGroup, ZONES.contact.dir, PLANET_RADIUS, 0.6, 0.1);
  worldGroup.add(contactGroup);
  interactiveTargets.push(contactGroup);
  addLocalCollider(staticColliders, contactGroup, 0, 0, 1.12);
  addLocalCollider(staticColliders, contactGroup, 1.32, 0.68, 0.24);
  addLocalCollider(staticColliders, contactGroup, -1.05, 1.08, 0.24);

  // D. CADT SCHOOL / JOB EXPERIENCE (CLOCK-TOWER CUPOLA & FLAGPOLE + SIGN)
  const schoolGroup = new THREE.Group();
  schoolGroup.userData.zoneId = 'experience';

  const schBase = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.28, 1.56), stoneMat);
  schBase.position.y = 0.13;
  schBase.castShadow = true;
  schBase.receiveShadow = true;

  const schLower = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.54, 1.4), brickMat);
  schLower.position.y = 0.54;
  schLower.castShadow = true;
  schLower.receiveShadow = true;

  const schUpper = new THREE.Mesh(new THREE.BoxGeometry(2.54, 0.64, 1.36), creamPlankMat);
  schUpper.position.y = 1.12;
  schUpper.castShadow = true;
  schUpper.receiveShadow = true;

  const schRoof = createGabledRoof(2.86, 0.78, 1.66, slateShingleMat);
  schRoof.position.y = 1.42;

  const porticoFloor = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.16, 0.52), stoneMat);
  porticoFloor.position.set(0, 0.24, 0.88);
  for (const px of [-0.36, 0.36]) {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.065, 0.88, 10), creamPlankMat);
    pillar.position.set(px, 0.74, 1.04);
    pillar.castShadow = true;
    schoolGroup.add(pillar);
  }
  const porticoPediment = createGabledRoof(0.94, 0.32, 0.58, slateShingleMat);
  porticoPediment.rotation.y = Math.PI / 2;
  porticoPediment.position.set(0, 1.18, 0.9);

  const schDoor = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.64, 0.06), darkTimberMat);
  schDoor.position.set(0, 0.58, 0.71);

  for (const wx of [-0.88, -0.48, 0.48, 0.88]) {
    const wTop = createWindowMesh(0.24, 0.28);
    wTop.position.set(wx, 1.08, 0.69);
    schoolGroup.add(wTop);
  }

  const cupola = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.54, 0.56), creamPlankMat);
  cupola.position.set(0, 2.24, 0);
  cupola.castShadow = true;
  const cupolaRoof = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.44, 4), slateShingleMat);
  cupolaRoof.rotation.y = Math.PI / 4;
  cupolaRoof.position.set(0, 2.72, 0);
  cupolaRoof.castShadow = true;

  const clockFaceMat = new THREE.MeshStandardMaterial({ color: 0xfaf4e6, roughness: 0.7 });
  const clockFace = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 16), clockFaceMat);
  clockFace.rotation.x = Math.PI / 2;
  clockFace.position.set(0, 2.26, 0.28);

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.035, 1.72, 8),
    new THREE.MeshStandardMaterial({ color: 0xd5dce0, roughness: 0.4, metalness: 0.4 })
  );
  pole.position.set(1.56, 0.86, 0.78);
  pole.castShadow = true;
  const schoolFlag = new THREE.Mesh(
    new THREE.BoxGeometry(0.44, 0.24, 0.02),
    new THREE.MeshStandardMaterial({ color: 0xd8a23f, roughness: 0.8 })
  );
  schoolFlag.position.set(1.78, 1.48, 0.78);

  const schoolSign = createLandmarkSign('CADT School', '#3C687A', 1.16, 0.44);
  schoolSign.position.set(-1.18, 0.02, 1.06);
  schoolSign.rotation.y = 0.24;

  schoolGroup.add(
    schBase,
    schLower,
    schUpper,
    schRoof,
    porticoFloor,
    porticoPediment,
    schDoor,
    cupola,
    cupolaRoof,
    clockFace,
    pole,
    schoolFlag,
    schoolSign
  );
  placeOnSphere(schoolGroup, EXTRA_BUILDINGS.school.dir, PLANET_RADIUS, -0.25, 0.14);
  worldGroup.add(schoolGroup);
  interactiveTargets.push(schoolGroup);
  addLocalCollider(staticColliders, schoolGroup, -0.78, 0.0, 0.78);
  addLocalCollider(staticColliders, schoolGroup, 0.0, 0.12, 0.82);
  addLocalCollider(staticColliders, schoolGroup, 0.78, 0.0, 0.78);
  addLocalCollider(staticColliders, schoolGroup, -1.18, 1.06, 0.24);

  // E. BRUDUS CAFÉ (STRIPED AWNING & PATIO UMBRELLA TABLE + SIGN)
  const cafeGroup = new THREE.Group();
  const awningMat = new THREE.MeshStandardMaterial({
    map: createStripedAwningTexture('#275946', '#F4EBDA'),
    roughness: 0.85,
  });

  const cafeBase = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.24, 1.36), stoneMat);
  cafeBase.position.y = 0.11;
  cafeBase.castShadow = true;
  const cafeBody = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.92, 1.24), creamPlankMat);
  cafeBody.position.y = 0.68;
  cafeBody.castShadow = true;
  cafeBody.receiveShadow = true;
  const cafeRoof = createGabledRoof(1.98, 0.68, 1.5, tealShingleMat);
  cafeRoof.position.y = 1.12;
  const awning = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.08, 0.56), awningMat);
  awning.position.set(0, 0.88, 0.82);
  awning.rotation.x = 0.34;
  awning.castShadow = true;
  const cafeDoor = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.56, 0.06), darkTimberMat);
  cafeDoor.position.set(-0.36, 0.52, 0.63);
  const cafeWin = createWindowMesh(0.54, 0.34);
  cafeWin.position.set(0.32, 0.64, 0.63);

  const pTable = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 12), darkTimberMat);
  pTable.position.set(-0.98, 0.34, 0.86);
  const pLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.34, 8), darkTimberMat);
  pLeg.position.set(-0.98, 0.17, 0.86);
  const uPole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.92, 8), darkTimberMat);
  uPole.position.set(-0.98, 0.64, 0.86);
  const uTop = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.22, 8), awningMat);
  uTop.position.set(-0.98, 1.06, 0.86);
  uTop.castShadow = true;

  const cafeSign = createLandmarkSign('Brudus Café', '#275946', 1.12, 0.42);
  cafeSign.position.set(0.96, 0.02, 0.96);
  cafeSign.rotation.y = -0.26;

  cafeGroup.add(
    cafeBase,
    cafeBody,
    cafeRoof,
    awning,
    cafeDoor,
    cafeWin,
    pTable,
    pLeg,
    uPole,
    uTop,
    cafeSign
  );
  placeOnSphere(cafeGroup, EXTRA_BUILDINGS.cafe.dir, PLANET_RADIUS, 0.36, 0.11);
  worldGroup.add(cafeGroup);
  addLocalCollider(staticColliders, cafeGroup, -0.36, 0.0, 0.72);
  addLocalCollider(staticColliders, cafeGroup, 0.36, 0.0, 0.72);
  addLocalCollider(staticColliders, cafeGroup, -0.98, 0.86, 0.3);
  addLocalCollider(staticColliders, cafeGroup, 0.96, 0.96, 0.24);

  // F. 3 COZY VILLAGE HOUSES AROUND THE GLOBE (EACH WITH SIGNPOST)
  function buildVillageHouse(
    dir: THREE.Vector3,
    yaw: number,
    wallMat: THREE.Material,
    roofMat: THREE.Material,
    signLabel: string,
    signAccent: string,
    scale = 1.0
  ) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.26, 1.24), stoneMat);
    base.position.y = 0.12;
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.82, 1.12), wallMat);
    body.position.y = 0.62;
    body.castShadow = true;
    body.receiveShadow = true;
    const roof = createGabledRoof(1.74, 0.72, 1.38, roofMat);
    roof.position.y = 1.0;
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.5, 0.05), darkTimberMat);
    door.position.set(-0.24, 0.48, 0.57);
    const w1 = createWindowMesh(0.26, 0.26);
    w1.position.set(0.32, 0.62, 0.57);
    const chim = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.55, 0.2), brickMat);
    chim.position.set(0.4, 1.4, -0.22);
    chim.castShadow = true;

    const houseSign = createLandmarkSign(signLabel, signAccent, 1.08, 0.4);
    houseSign.position.set(0.86, 0.02, 0.88);
    houseSign.rotation.y = -0.25;

    g.add(base, body, roof, door, w1, chim, houseSign);
    g.scale.setScalar(scale);
    placeOnSphere(g, dir, PLANET_RADIUS, yaw, 0.1);
    worldGroup.add(g);
    addLocalCollider(staticColliders, g, 0, 0, 0.82 * scale);
    addLocalCollider(staticColliders, g, 0.86, 0.88, 0.22 * scale);
  }

  buildVillageHouse(
    EXTRA_BUILDINGS.cottageNE.dir,
    -0.5,
    creamPlankMat,
    redShingleMat,
    'Hilltop House',
    '#B84B36',
    0.96
  );
  buildVillageHouse(
    EXTRA_BUILDINGS.cottageS.dir,
    0.2,
    warmWoodMat,
    tealShingleMat,
    'Meadow House',
    '#2E7E80',
    0.98
  );
  buildVillageHouse(
    EXTRA_BUILDINGS.cottageSB.dir,
    0.8,
    creamPlankMat,
    plumShingleMat,
    'Pinewood House',
    '#7E4D56',
    0.92
  );

  // G. ORGANIC KIDNEY-SHAPED POND, REEDS, WOODEN DOCK & BOBBING DUCK
  const pondGroup = new THREE.Group();
  const pondShape = new THREE.Shape();
  pondShape.moveTo(-0.85, -0.25);
  pondShape.bezierCurveTo(-1.05, 0.42, -0.35, 0.88, 0.28, 0.68);
  pondShape.bezierCurveTo(0.95, 0.52, 1.15, -0.18, 0.62, -0.58);
  pondShape.bezierCurveTo(0.18, -0.88, -0.62, -0.78, -0.85, -0.25);

  const waterGeo = new THREE.ExtrudeGeometry(pondShape, { depth: 0.14, bevelEnabled: false });
  waterGeo.rotateX(Math.PI / 2);
  const waterMat = new THREE.MeshStandardMaterial({
    map: createWaterTexture(),
    roughness: 0.18,
    metalness: 0.12,
  });
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.y = 0.14;
  waterMesh.receiveShadow = true;
  pondGroup.add(waterMesh);

  const rockMat = new THREE.MeshStandardMaterial({ color: 0x8f8a7c, roughness: 0.95 });
  const reedMat = new THREE.MeshStandardMaterial({ color: 0x3d5e36, roughness: 0.9 });
  const rimPts = pondShape.getSpacedPoints(14);
  rimPts.forEach((pt, idx) => {
    if (idx % 2 === 0) {
      const rock = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.13 + (idx % 3) * 0.04, 0),
        rockMat
      );
      rock.position.set(pt.x * 1.04, 0.08, -pt.y * 1.04);
      rock.scale.set(1.2, 0.65, 1.0);
      rock.castShadow = true;
      pondGroup.add(rock);
    } else {
      for (let r = 0; r < 2; r++) {
        const reed = new THREE.Mesh(
          new THREE.CylinderGeometry(0.015, 0.022, 0.42 + r * 0.12, 5),
          reedMat
        );
        reed.position.set(pt.x * 1.02 + r * 0.06, 0.22, -pt.y * 1.02 - r * 0.04);
        reed.rotation.z = (r - 0.5) * 0.16;
        pondGroup.add(reed);
      }
    }
  });

  const dock = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.62), darkTimberMat);
  dock.position.set(-0.78, 0.18, 0.34);
  dock.rotation.y = 0.55;
  dock.castShadow = true;
  pondGroup.add(dock);

  const pondDuck = new THREE.Group();
  const duckMat = new THREE.MeshStandardMaterial({ color: 0xf2c94c, roughness: 0.72 });
  const beakMat = new THREE.MeshStandardMaterial({ color: 0xe07a38, roughness: 0.75 });
  const dBody = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), duckMat);
  dBody.scale.set(1, 0.78, 1.25);
  const dHead = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), duckMat);
  dHead.position.set(0, 0.09, 0.09);
  const dBeak = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.07, 6), beakMat);
  dBeak.rotation.x = Math.PI / 2;
  dBeak.position.set(0, 0.08, 0.17);
  pondDuck.add(dBody, dHead, dBeak);
  pondDuck.position.set(0.12, 0.19, 0.04);
  pondGroup.add(pondDuck);

  placeOnSphere(pondGroup, POND_DIR, PLANET_RADIUS, 0.25, 0.08);
  worldGroup.add(pondGroup);
  addLocalCollider(staticColliders, pondGroup, 0.08, -0.05, 0.92);

  return { suvGroup, pondDuck, schoolFlag, smokePuffs };
}
