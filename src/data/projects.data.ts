import { ProjectCategory, ScrapbookProject } from '@shared/types/portfolio';

export const PROJECT_CATEGORIES: ProjectCategory[] = ['All', '3D WebGL', 'Full-Stack', 'AI / ML'];

export const SCRAPBOOK_PROJECTS: ScrapbookProject[] = [
  {
    id: 'viraks-world',
    indexTag: '#01',
    category: '3D WebGL',
    title: "Virak's World",
    subtitle: 'Interactive 3D Miniature Planet & Full-Stack Portfolio',
    metrics: '60 FPS · Three.js + Cloudflare Workers',
    tags: ['Three.js', 'WebGL', 'TypeScript', 'Cloudflare Workers'],
    description:
      'An interactive 3D miniature planet portfolio with handcrafted papercraft aesthetics, spherical collision physics, dynamic sun-following lighting, cutting-mat rip intro, and vintage paper modals.',
    sourceUrl: 'https://github.com/luy-virak',
  },
  {
    id: 'brudus-cafe-pos',
    indexTag: '#02',
    category: 'Full-Stack',
    title: 'Brudus Café POS',
    subtitle: 'Bilingual Khmer/English Real-Time Café Ordering Platform',
    metrics: 'Real-Time Sync · Khmer & EN',
    tags: ['React.js', 'Khmer / EN', 'Firebase', 'Real-Time POS'],
    description:
      'Bilingual Khmer/English real-time ordering and point-of-sale web application designed for fast café workflows, live kitchen tickets, and daily sales analytics.',
    sourceUrl: 'https://github.com/luy-virak',
  },
  {
    id: 'pharmacy-banan-pos',
    indexTag: '#03',
    category: 'Full-Stack',
    title: 'Pharmacy Banan POS',
    subtitle: '100% Offline Desktop Point-of-Sale & Inventory Suite',
    metrics: '100% Offline · QR & Barcode',
    tags: ['100% Offline', 'QR / Barcode', 'Inventory', 'Receipts'],
    description:
      'Reliable 100% offline desktop point-of-sale and inventory management system featuring instant QR/barcode scanning, batch expiry tracking, and receipt printing.',
    sourceUrl: 'https://github.com/luy-virak',
  },
  {
    id: 'movie-genre-nlp',
    indexTag: '#04',
    category: 'AI / ML',
    title: 'Movie Genre NLP Predictor',
    subtitle: 'Multi-Label Plot Synopsis Classifier & FastAPI Service',
    metrics: 'Low-Latency FastAPI · Multi-Label NLP',
    tags: ['FastAPI', 'React.js', 'Python', 'NLP'],
    description:
      'End-to-end machine learning pipeline that predicts multi-label movie genres from plot synopses, served via a low-latency FastAPI backend and interactive React UI.',
    sourceUrl: 'https://github.com/luy-virak',
  },
  {
    id: 'quantum-ml-research',
    indexTag: '#05',
    category: 'AI / ML',
    title: 'Quantum Machine Learning Research',
    subtitle: 'Hybrid Classical-Quantum Classification Benchmarks',
    metrics: 'QSVM & QCNN · PennyLane / Qiskit',
    tags: ['PennyLane', 'Qiskit', 'QSVM / QCNN', 'Python'],
    description:
      'Experimental research exploring Quantum Support Vector Machines (QSVM) and Quantum Convolutional Neural Networks (QCNN) for hybrid classical-quantum classification.',
    sourceUrl: 'https://github.com/luy-virak',
  },
];
