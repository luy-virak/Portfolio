import { ExperienceItem } from '@shared/types/portfolio';

export const JOB_EXPERIENCES: ExperienceItem[] = [
  {
    id: 'senior-creative-3d-engineer',
    indexTag: 'ROLE // 01',
    period: '2024 — PRESENT',
    role: 'Senior Creative Technologist & 3D Web Engineer',
    company: 'Atelier Spatial Studio',
    location: 'Phnom Penh · Hybrid',
    badge: 'CURRENT',
    summary:
      'Leading interactive 3D web experiences, spatial product configurators, and game-inspired React design systems running smoothly across desktop and mobile GPUs.',
    highlights: [
      'Architected React Three Fiber + Rapier physics scenes sustaining 60 FPS under <2ms CPU frame budgets.',
      'Built shared Tailwind & design-token HUD libraries bridging 2D UI accessibility with 3D WebGL viewports.',
    ],
    techStack: ['React Three Fiber', 'TypeScript', 'Rapier', 'GLSL', 'Tailwind CSS'],
  },
  {
    id: 'fullstack-frontend-engineer',
    indexTag: 'ROLE // 02',
    period: '2022 — 2024',
    role: 'Full-Stack & Interactive UI Engineer',
    company: 'Mekong Digital Systems',
    location: 'Phnom Penh, Cambodia',
    badge: 'FULL-TIME',
    summary:
      'Engineered real-time collaborative web platforms, low-latency WebSocket dashboards, and high-craft interactive marketing experiences.',
    highlights: [
      'Delivered 15+ production React & Next.js web applications with Node.js and PostgreSQL backends.',
      'Reduced initial bundle load by 42% through code-splitting, asset compression, and instanced WebGL geometry.',
    ],
    techStack: ['React', 'Next.js', 'Node.js', 'PostgreSQL', 'WebSockets'],
  },
  {
    id: 'creative-frontend-developer',
    indexTag: 'ROLE // 03',
    period: '2020 — 2022',
    role: 'Frontend & Motion Developer',
    company: 'Crafted Web Collective',
    location: 'Remote',
    badge: 'FOUNDATION',
    summary:
      'Crafted bespoke editorial websites, interactive Canvas/Three.js micro-sites, and component libraries for design-led startups.',
    highlights: [
      'Translated Figma & Stitch prototypes into pixel-accurate responsive interfaces with tactile micro-interactions.',
      'Created reusable Three.js scene templates and custom post-processing transitions.',
    ],
    techStack: ['Three.js', 'TypeScript', 'Vite', 'CSS Architecture', 'Figma'],
  },
];
