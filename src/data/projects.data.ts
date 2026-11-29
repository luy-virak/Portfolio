import { PortfolioProject, ProjectCategory } from '@shared/types/portfolio';

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'All',
  '3D WebGL',
  'Full-Stack',
  'Interactive UI',
];

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: 'procedural-miniature-biome',
    indexTag: '#01',
    category: '3D WebGL',
    domainBadge: 'WEBGL // R3F',
    title: 'Procedural Miniature Biome',
    subtitle: 'Interactive Voxel & Low-Poly Terrarium Engine',
    description:
      'Real-time procedural island generator with Rapier rigid-body physics, custom atmospheric fog shaders, dynamic day/night sun arcs, and spatial WebAudio foliage synthesis locked at 60 FPS.',
    metrics: '60 FPS · 1.8ms Draw',
    accentColor: '#2d587b',
    previewType: 'biome',
    techStack: ['React Three Fiber', 'Rapier Physics', 'GLSL Shaders', 'TypeScript'],
    demoUrl: '#biome-demo',
    sourceUrl: 'https://github.com/luy-virak',
  },
  {
    id: 'tactile-spatial-navigator',
    indexTag: '#02',
    category: 'Interactive UI',
    domainBadge: 'SPATIAL HUD // UI',
    title: 'Tactile Craft HUD System',
    subtitle: 'Diegetic Game-Inspired Design System for Web Worlds',
    description:
      'Composable React + Tailwind interface toolkit pairing torn-parchment physical craft affordances, mechanical keyboard telemetry, and billboarded 3D waypoint markers over WebGL viewports.',
    metrics: 'Zero Layout Shift · A11y',
    accentColor: '#2b4c3f',
    previewType: 'navigator',
    techStack: ['React 18', 'TypeScript', 'Tailwind CSS', 'Drei'],
    demoUrl: '#hud-demo',
    sourceUrl: 'https://github.com/luy-virak',
  },
  {
    id: 'telegraph-realtime-studio',
    indexTag: '#03',
    category: 'Full-Stack',
    domainBadge: 'PROTOCOL // SYNC',
    title: 'Telegraph Multiplayer Studio',
    subtitle: 'Low-Latency Collaborative Canvas & Audio Dispatch',
    description:
      'Distributed collaborative workspace combining WebSocket state synchronization, synthesized tactile Morse & spatial audio cues, and persistent PostgreSQL room snapshots.',
    metrics: '< 28ms Sync Latency',
    accentColor: '#c45e22',
    previewType: 'telegraph',
    techStack: ['FastAPI', 'WebSockets', 'Firebase', 'TypeScript'],
    demoUrl: '#telegraph-demo',
    sourceUrl: 'https://github.com/luy-virak',
  },
];
