export type ZoneId = 'about' | 'experience' | 'work' | 'contact';

export type AppMode = 'landing' | 'explore' | 'scrapbook';

export type ControlKeyCode = 'KeyW' | 'KeyA' | 'KeyS' | 'KeyD' | 'Space';

export type ProjectCategory = 'All' | '3D WebGL' | 'Full-Stack' | 'AI / ML';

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

export interface TechStackItem {
  name: string;
  icon: TechIconKey;
}

export interface TechStackCategory {
  category: string;
  items: TechStackItem[];
}

export interface ScrapbookProject {
  id: string;
  indexTag: string;
  category: Exclude<ProjectCategory, 'All'>;
  title: string;
  subtitle: string;
  metrics: string;
  tags: string[];
  description: string;
  sourceUrl: string;
}

export interface ExperienceItem {
  id: string;
  period: string;
  role: string;
  company: string;
  location: string;
  summary: string;
  highlights: string[];
  techStack: string[];
}

export interface ZoneMeta {
  id: ZoneId;
  eyebrow: string;
  title: string;
  summary: string;
}
