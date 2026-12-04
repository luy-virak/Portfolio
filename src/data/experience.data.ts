import { ExperienceItem } from '@shared/types/portfolio';

export const JOB_EXPERIENCES: ExperienceItem[] = [
  {
    id: 'cadt-software-engineering',
    period: '2023 — PRESENT',
    role: 'B.Sc. in Computer Science (Software Engineering)',
    company: 'Cambodia Academy of Digital Technology (CADT)',
    location: 'Phnom Penh, Cambodia',
    summary:
      'Pursuing a Bachelor’s degree specializing in Software Engineering—combining strong computer science fundamentals with hands-on full-stack web, mobile, and applied AI software projects.',
    highlights: [
      'Engineered end-to-end web and desktop software including bilingual POS systems, RESTful FastAPI services, and interactive Three.js 3D experiences.',
      'Conducted applied AI and Quantum Machine Learning experiments (NLP multi-label classification, QSVM, and QCNN).',
    ],
    techStack: ['React.js', 'TypeScript', 'Python', 'FastAPI', 'Flutter', 'Three.js'],
  },
  {
    id: 'fullstack-pos-developer',
    period: '2024 — PRESENT',
    role: 'Full-Stack & Offline-First Application Builder',
    company: 'Brudus Café & Pharmacy Banan Projects',
    location: 'Phnom Penh · Independent',
    summary:
      'Designed and shipped real-world point-of-sale and operational platforms tailored for Cambodian retail and café workflows.',
    highlights: [
      'Built Brudus Café POS with bilingual Khmer/English ordering, real-time kitchen tickets, and daily sales analytics.',
      'Delivered Pharmacy Banan POS running 100% offline with instant QR/barcode scanning, batch expiry tracking, and receipt printing.',
    ],
    techStack: ['React.js', 'TypeScript', 'Firebase', 'REST APIs', 'Cloudflare Pages'],
  },
  {
    id: 'creative-web-ai-workflow',
    period: '2024 — PRESENT',
    role: 'Interactive 3D Web & AI-Assisted Engineering',
    company: 'Personal & Collaborative Builds',
    location: 'Phnom Penh, Cambodia',
    summary:
      'Crafting responsive, playful web applications backed by automated GitHub Actions CI/CD pipelines and modern AI-assisted development workflows.',
    highlights: [
      'Created Virak’s World—a 60fps 3D miniature planet portfolio with procedural textures, spherical collision physics, and Cloudflare Workers Edge API.',
      'Streamlined prototyping, debugging, refactoring, and UI design using Figma, Google Stitch, and AI coding agents.',
    ],
    techStack: ['Three.js', 'WebGL', 'GitHub Actions', 'Figma', 'Cloudflare Workers'],
  },
];

