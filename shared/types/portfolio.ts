export type LandmarkId = 'about' | 'experience' | 'work' | 'contact';

export type ActiveOverlay = 'none' | LandmarkId;

export type VirtualKeyName = 'w' | 'a' | 's' | 'd' | 'space';

export type ProjectCategory = 'All' | '3D WebGL' | 'Full-Stack' | 'Interactive UI';

export type TechIconKey =
  | 'react'
  | 'html5'
  | 'css3'
  | 'threejs'
  | 'responsive'
  | 'flutter'
  | 'fastapi'
  | 'rest'
  | 'firebase'
  | 'javascript'
  | 'typescript'
  | 'python'
  | 'cloudflare'
  | 'git'
  | 'github'
  | 'gh-actions'
  | 'vscode'
  | 'yarn'
  | 'jira'
  | 'figma'
  | 'canva'
  | 'stitch'
  | 'claude'
  | 'gemini'
  | 'chatgpt'
  | 'ai-agents';

export interface TechStackCategory {
  category: string;
  items: { name: string; icon: TechIconKey }[];
}

export interface PortfolioProject {
  id: string;
  indexTag: string;
  category: Exclude<ProjectCategory, 'All'>;
  domainBadge: string;
  title: string;
  subtitle: string;
  description: string;
  metrics: string;
  accentColor: string;
  previewType: 'biome' | 'navigator' | 'telegraph' | 'shader';
  techStack: string[];
  demoUrl: string;
  sourceUrl: string;
}

export interface ExperienceItem {
  id: string;
  indexTag: string;
  period: string;
  role: string;
  company: string;
  location: string;
  badge: string;
  summary: string;
  highlights: string[];
  techStack: string[];
}
