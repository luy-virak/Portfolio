import { LandmarkId } from '@shared/types/portfolio';

export const ISLAND_RADIUS = 22.0;
export const ISLAND_SAFE_RADIUS = 20.2;
export const MOVE_SPEED = 7.0;
export const JUMP_VELOCITY = 6.8;

export const LANDMARK_POSITIONS: Record<
  LandmarkId,
  {
    building: [number, number, number];
    walkTarget: [number, number, number];
    marker: [number, number, number];
  }
> = {
  about: {
    building: [-11.5, 0, -2.5],
    walkTarget: [-8.6, 0, -0.6],
    marker: [-11.5, 6.8, -2.5],
  },
  experience: {
    building: [0, 0, -4.0],
    walkTarget: [0, 0, -0.6],
    marker: [0, 7.6, -4.0],
  },
  work: {
    building: [11.5, 0, -2.5],
    walkTarget: [8.6, 0, -0.6],
    marker: [11.5, 7.0, -2.5],
  },
  contact: {
    building: [3.5, 0, 12.8],
    walkTarget: [2.8, 0, 9.6],
    marker: [3.5, 7.4, 12.8],
  },
};

export const TREE_COORDS: [number, number, number][] = [
  [-17.5, -4.5, 1.35],
  [-16.0, 3.0, 1.2],
  [-14.5, 7.5, 1.1],
  [-18.0, 0.5, 1.4],
  [-15.0, -9.0, 1.25],
  [-12.5, -13.5, 1.3],
  [-8.5, -15.0, 1.15],
  [17.5, -4.0, 1.35],
  [16.5, 3.5, 1.25],
  [15.0, 8.0, 1.15],
  [18.2, 1.0, 1.4],
  [15.5, -9.5, 1.2],
  [12.8, -13.0, 1.3],
  [8.0, -15.5, 1.1],
  [-4.0, -16.5, 1.4],
  [0.0, -17.5, 1.5],
  [4.5, -16.5, 1.35],
  [-6.5, -12.0, 1.1],
  [6.5, -11.5, 1.05],
  [-11.0, 12.0, 1.2],
  [-7.5, 15.0, 1.15],
  [-3.5, 16.5, 1.05],
  [8.0, 14.5, 1.15],
  [12.0, 11.5, 1.2],
  [-7.0, -4.5, 0.95],
  [7.0, -4.5, 0.95],
  [-5.5, 6.2, 0.9],
];

export const CLOUD_CONFIGS = [
  { x: -26, y: 15, z: -15, s: 1.25, speed: 0.42 },
  { x: 24, y: 17, z: -18, s: 1.4, speed: 0.52 },
  { x: 28, y: 13, z: 12, s: 1.1, speed: 0.36 },
  { x: -24, y: 18, z: 16, s: 1.35, speed: 0.46 },
  { x: 0, y: 20, z: -28, s: 1.5, speed: 0.32 },
  { x: -16, y: 14, z: 26, s: 1.15, speed: 0.44 },
  { x: 19, y: 18.5, z: 24, s: 1.2, speed: 0.38 },
];

export interface CameraProfile {
  fov: number;
  exploreRadius: number;
  exploreHeight: number;
  homeRadius: number;
  homeHeight: number;
  modalScale: number;
  followPanFactor: number;
}

/**
 * Aspect-ratio & viewport-aware 3D camera framing for Phone, iPad/Tablet, and Desktop.
 */
export function getResponsiveCameraProfile(width: number, height: number): CameraProfile {
  const safeH = Math.max(1, height);
  const aspect = width / safeH;

  if (width < 640 && aspect < 0.85) {
    const ultraTallBoost = aspect < 0.5 ? 1.08 : 1.0;
    return {
      fov: 50,
      exploreRadius: 45.5 * ultraTallBoost,
      exploreHeight: 33.5 * ultraTallBoost,
      homeRadius: 58.0 * ultraTallBoost,
      homeHeight: 36.5 * ultraTallBoost,
      modalScale: 1.55,
      followPanFactor: 0.32,
    };
  }

  if (aspect < 1.0) {
    const narrowTabletBoost = aspect < 0.72 ? 1.06 : 1.0;
    return {
      fov: 46,
      exploreRadius: 39.5 * narrowTabletBoost,
      exploreHeight: 29.0 * narrowTabletBoost,
      homeRadius: 51.5 * narrowTabletBoost,
      homeHeight: 32.5 * narrowTabletBoost,
      modalScale: 1.35,
      followPanFactor: 0.36,
    };
  }

  if (height < 520) {
    return {
      fov: 44,
      exploreRadius: 34.5,
      exploreHeight: 25.0,
      homeRadius: 46.0,
      homeHeight: 29.0,
      modalScale: 1.18,
      followPanFactor: 0.38,
    };
  }

  if (width < 1220 || aspect < 1.42) {
    return {
      fov: 43,
      exploreRadius: 34.5,
      exploreHeight: 25.2,
      homeRadius: 46.5,
      homeHeight: 29.2,
      modalScale: 1.18,
      followPanFactor: 0.4,
    };
  }

  return {
    fov: 40,
    exploreRadius: 27.5,
    exploreHeight: 20.5,
    homeRadius: 41.5,
    homeHeight: 26.0,
    modalScale: 1.0,
    followPanFactor: 0.46,
  };
}
