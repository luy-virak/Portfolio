import {
  Bot,
  Cloud,
  Code2,
  Cpu,
  Database,
  Figma,
  Flame,
  GitBranch,
  Github,
  Globe,
  Kanban,
  Layers,
  MonitorSmartphone,
  Package,
  Palette,
  PlayCircle,
  Smartphone,
  Sparkles,
  SunMedium,
  Webhook,
  Zap,
} from 'lucide-react';
import { TechIconKey } from '@shared/types/portfolio';

export function TechItemIcon({ id }: { id: TechIconKey }) {
  const cls = 'w-3.5 h-3.5 shrink-0';

  switch (id) {
    case 'react':
      return (
        <svg
          viewBox="0 0 24 24"
          className={`${cls} text-[#0b7ea4]`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="12" cy="12" r="2.2" fill="currentColor" />
          <ellipse cx="12" cy="12" rx="10" ry="4.2" />
          <ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(120 12 12)" />
        </svg>
      );
    case 'html5':
      return (
        <svg viewBox="0 0 24 24" className={`${cls} text-[#d84924]`} fill="currentColor">
          <path d="M4 2h16l-1.5 17L12 22l-6.5-3L4 2zm3.3 5l.4 4.5h6.8l-.2 2.4-2.3.6-2.3-.6-.1-1.6H7.4l.3 3.4L12 17l4.3-1.3.6-6.2H9.5l-.2-2.2h7.8l.2-2.3H7.3z" />
        </svg>
      );
    case 'css3':
      return (
        <svg viewBox="0 0 24 24" className={`${cls} text-[#1b73ba]`} fill="currentColor">
          <path d="M4 2h16l-1.5 17L12 22l-6.5-3L4 2zm12.9 5H7.1l.2 2.2h7.3l-.2 2.2H7.6l.2 2.2h6.4l-.3 2.5-1.9.5-1.9-.5-.1-1.5H7.8l.3 3.2L12 19l3.9-1.2.8-8.6.2-2.2z" />
        </svg>
      );
    case 'threejs':
      return (
        <svg
          viewBox="0 0 24 24"
          className={`${cls} text-[#381f10]`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        >
          <polygon points="4,4 20,9 9,20" />
          <polygon points="9.5,9.5 15,11 11,15" />
        </svg>
      );
    case 'responsive':
      return <MonitorSmartphone className={`${cls} text-[#2b4c3f]`} />;
    case 'flutter':
      return <Smartphone className={`${cls} text-[#027dfd]`} />;
    case 'fastapi':
      return <Zap className={`${cls} text-[#059669]`} />;
    case 'rest':
      return <Webhook className={`${cls} text-[#2d587b]`} />;
    case 'firebase':
      return <Flame className={`${cls} text-[#d97706]`} />;
    case 'javascript':
      return (
        <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-[3px] bg-[#eab308] text-[#1f1605] font-mono font-black text-[8px] leading-none shrink-0">
          JS
        </span>
      );
    case 'typescript':
      return (
        <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-[3px] bg-[#2563eb] text-white font-mono font-black text-[8px] leading-none shrink-0">
          TS
        </span>
      );
    case 'python':
      return <Database className={`${cls} text-[#2563eb]`} />;
    case 'cloudflare':
      return <Cloud className={`${cls} text-[#d97706]`} />;
    case 'git':
      return <GitBranch className={`${cls} text-[#dc2626]`} />;
    case 'github':
      return <Github className={`${cls} text-[#241914]`} />;
    case 'gh-actions':
      return <PlayCircle className={`${cls} text-[#1d4ed8]`} />;
    case 'vscode':
      return <Code2 className={`${cls} text-[#0284c7]`} />;
    case 'yarn':
      return <Package className={`${cls} text-[#2c8ebb]`} />;
    case 'jira':
      return <Kanban className={`${cls} text-[#1d4ed8]`} />;
    case 'figma':
      return <Figma className={`${cls} text-[#c026d3]`} />;
    case 'canva':
      return <Palette className={`${cls} text-[#0891b2]`} />;
    case 'stitch':
      return <Layers className={`${cls} text-[#a6341d]`} />;
    case 'claude':
      return <SunMedium className={`${cls} text-[#c2410c]`} />;
    case 'gemini':
      return <Sparkles className={`${cls} text-[#2563eb]`} />;
    case 'chatgpt':
      return <Globe className={`${cls} text-[#059669]`} />;
    case 'ai-agents':
      return <Bot className={`${cls} text-[#381f10]`} />;
    default:
      return <Cpu className={cls} />;
  }
}
