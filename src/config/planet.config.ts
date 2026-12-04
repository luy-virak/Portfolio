import * as THREE from 'three';
import { ZoneId, ZoneMeta } from '@shared/types/portfolio';
import { latLonToDir } from '@/scene/engine/sphereMath';

export const PLANET_RADIUS = 10;

export interface ZoneConfig extends ZoneMeta {
  dir: THREE.Vector3;
  doorOffset: THREE.Vector3;
}

export const ZONES: Record<ZoneId, ZoneConfig> = {
  about: {
    id: 'about',
    eyebrow: 'ABOUT ME',
    title: 'About Me',
    summary:
      'Welcome to my cozy cabin! Learn about my software engineering journey in Phnom Penh, what I build, and the little details.',
    dir: latLonToDir(0.28, -0.45),
    doorOffset: latLonToDir(0.11, -0.34),
  },
  experience: {
    id: 'experience',
    eyebrow: 'JOB EXPERIENCE',
    title: 'Job Experience',
    summary:
      'Visit CADT Academy to explore my Software Engineering background, practical full-stack builds, and applied AI research.',
    dir: latLonToDir(0.16, 0.68),
    doorOffset: latLonToDir(0.0, 0.62),
  },
  work: {
    id: 'work',
    eyebrow: 'MY WORK',
    title: 'My Work',
    summary:
      'Step into my mustard-roofed workshop to explore full-stack platforms, offline POS systems, NLP tools, and QML research.',
    dir: latLonToDir(-0.22, 1.75),
    doorOffset: latLonToDir(-0.06, 1.62),
  },
  contact: {
    id: 'contact',
    eyebrow: 'CONTACT',
    title: 'Contact',
    summary:
      'Drop a postcard at the teal pavilion! I’m always happy to chat about software engineering, collaborations, or creative ideas.',
    dir: latLonToDir(0.22, -2.48),
    doorOffset: latLonToDir(0.06, -2.35),
  },
};

export const POND_DIR = latLonToDir(0.44, 0.14);
export const SUV_DIR = latLonToDir(0.2, -0.61);

export const EXTRA_BUILDINGS = {
  school: {
    name: 'CADT School',
    dir: latLonToDir(0.16, 0.68),
    door: latLonToDir(0.0, 0.62),
  },
  cafe: {
    name: 'Brudus Café',
    dir: latLonToDir(-0.26, -1.48),
    door: latLonToDir(-0.1, -1.42),
  },
  cottageNE: {
    name: 'Hilltop House',
    dir: latLonToDir(0.42, 2.45),
    door: latLonToDir(0.26, 2.42),
  },
  cottageS: {
    name: 'Meadow House',
    dir: latLonToDir(-0.52, 0.28),
    door: latLonToDir(-0.36, 0.26),
  },
  cottageSB: {
    name: 'Pinewood House',
    dir: latLonToDir(-0.46, 2.75),
    door: latLonToDir(-0.3, 2.72),
  },
} as const;

export const ROAD_WAYPOINTS = [
  ZONES.about.doorOffset.clone(),
  latLonToDir(0.2, 0.12),
  EXTRA_BUILDINGS.school.door.clone(),
  latLonToDir(-0.04, 1.14),
  ZONES.work.doorOffset.clone(),
  latLonToDir(0.1, 2.08),
  EXTRA_BUILDINGS.cottageNE.door.clone(),
  latLonToDir(0.22, 3.02),
  ZONES.contact.doorOffset.clone(),
  latLonToDir(-0.04, -1.92),
  EXTRA_BUILDINGS.cafe.door.clone(),
  latLonToDir(0.02, -0.88),
];

export const SOUTH_BRANCH_WAYPOINTS = [
  ZONES.about.doorOffset.clone(),
  latLonToDir(-0.14, -0.06),
  EXTRA_BUILDINGS.cottageS.door.clone(),
  latLonToDir(-0.3, 0.96),
  ZONES.work.doorOffset.clone(),
];

export const BACK_BRANCH_WAYPOINTS = [
  EXTRA_BUILDINGS.cottageS.door.clone(),
  latLonToDir(-0.56, 1.48),
  EXTRA_BUILDINGS.cottageSB.door.clone(),
  latLonToDir(-0.06, 2.66),
  EXTRA_BUILDINGS.cottageNE.door.clone(),
];

export interface NpcSeed {
  name: string;
  greeting: string;
  route: 'main' | 'south' | 'back';
  progress: number;
  speed: number;
  dirSign: 1 | -1;
  shirtColor: number;
  pantsColor: number;
  hairColor: number;
  glasses?: boolean;
  hatColor?: number;
  backpackColor?: number;
}

export const NPC_SEEDS: NpcSeed[] = [
  {
    name: 'Student',
    greeting: 'Heading to CADT class! 🎒',
    route: 'main',
    progress: 0.14,
    speed: 0.017,
    dirSign: 1,
    shirtColor: 0x3a6c88,
    pantsColor: 0x29323c,
    hairColor: 0x1d1b1a,
    backpackColor: 0xc65a3a,
    glasses: true,
  },
  {
    name: 'Barista',
    greeting: 'Fresh iced latte at Brudus Café! ☕',
    route: 'main',
    progress: 0.82,
    speed: 0.015,
    dirSign: -1,
    shirtColor: 0x2b5e4b,
    pantsColor: 0x3d352e,
    hairColor: 0x3b281e,
    hatColor: 0x23473a,
  },
  {
    name: 'Designer',
    greeting: 'Love the papercraft vibe! ✨',
    route: 'main',
    progress: 0.42,
    speed: 0.016,
    dirSign: 1,
    shirtColor: 0xd49b42,
    pantsColor: 0x31363e,
    hairColor: 0x261e1b,
  },
  {
    name: 'Mail Carrier',
    greeting: 'Delivering postcards to Contact! ✉',
    route: 'main',
    progress: 0.65,
    speed: 0.018,
    dirSign: 1,
    shirtColor: 0x2e7e80,
    pantsColor: 0x28363b,
    hairColor: 0x4a3628,
    hatColor: 0x256567,
    backpackColor: 0x8f5b3c,
  },
  {
    name: 'Hiker',
    greeting: 'What a cozy pine forest! 🌲',
    route: 'south',
    progress: 0.35,
    speed: 0.042,
    dirSign: 1,
    shirtColor: 0xb8563e,
    pantsColor: 0x4d4638,
    hairColor: 0x2c2119,
    backpackColor: 0x3d5e3c,
  },
  {
    name: 'Jogger',
    greeting: 'Great morning for a run! 🏃',
    route: 'back',
    progress: 0.55,
    speed: 0.048,
    dirSign: -1,
    shirtColor: 0x5d4c7a,
    pantsColor: 0x23252a,
    hairColor: 0x1a1a1d,
    hatColor: 0xd8a24a,
  },
];
