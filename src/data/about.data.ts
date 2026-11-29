import { TechStackCategory } from '@shared/types/portfolio';

export const DEVELOPER_PROFILE = {
  fullName: 'LUY VIRAK',
  headline: 'SOFTWARE ENGINEERING STUDENT · PHNOM PENH, CAMBODIA',
  bio: 'Hi, I’m Luy Virak, a Software Engineering student based in Phnom Penh, Cambodia. I’m pursuing a Bachelor’s degree specializing in Software Engineering at the Cambodia Academy of Digital Technology. My primary focus is building full-stack web and software applications—pairing clean, responsive interfaces with reliable backend APIs and smooth cloud deployments. I learn quickly, take ownership of my work, and enjoy turning real-world problems into practical software.',
  connectTagline:
    'I’m currently open to internships, junior software engineering roles, and collaborative projects.',
  email: 'luyvireak@gmail.com',
  githubUrl: 'https://github.com/luy-virak',
  githubLabel: 'github.com/luy-virak',
  linkedinUrl: 'https://www.linkedin.com/in/virak-luy',
  linkedinLabel: 'linkedin.com/in/virak-luy',
};

export const CORE_TECH_STACK: TechStackCategory[] = [
  {
    category: 'Frontend',
    items: [
      { name: 'React.js', icon: 'react' },
      { name: 'HTML5', icon: 'html5' },
      { name: 'CSS3', icon: 'css3' },
      { name: 'Three.js', icon: 'threejs' },
      { name: 'Responsive UI/UX', icon: 'responsive' },
    ],
  },
  {
    category: 'Mobile',
    items: [{ name: 'Flutter', icon: 'flutter' }],
  },
  {
    category: 'Backend & Databases',
    items: [
      { name: 'FastAPI', icon: 'fastapi' },
      { name: 'REST APIs', icon: 'rest' },
      { name: 'Firebase', icon: 'firebase' },
    ],
  },
  {
    category: 'Languages',
    items: [
      { name: 'JavaScript', icon: 'javascript' },
      { name: 'TypeScript', icon: 'typescript' },
      { name: 'Python', icon: 'python' },
    ],
  },
  {
    category: 'Cloud & DevOps',
    items: [
      { name: 'Cloudflare Pages', icon: 'cloudflare' },
      { name: 'Git', icon: 'git' },
      { name: 'GitHub', icon: 'github' },
      { name: 'GitHub Actions (CI/CD)', icon: 'gh-actions' },
    ],
  },
  {
    category: 'Dev & Collaboration Tools',
    items: [
      { name: 'VS Code', icon: 'vscode' },
      { name: 'Yarn', icon: 'yarn' },
      { name: 'Jira', icon: 'jira' },
    ],
  },
  {
    category: 'Design & Prototyping',
    items: [
      { name: 'Figma', icon: 'figma' },
      { name: 'Canva', icon: 'canva' },
      { name: 'Google Stitch', icon: 'stitch' },
    ],
  },
  {
    category: 'AI-Assisted Workflow',
    items: [
      { name: 'Claude', icon: 'claude' },
      { name: 'Gemini', icon: 'gemini' },
      { name: 'ChatGPT', icon: 'chatgpt' },
      {
        name: 'AI Coding Agents (prototyping, debugging, refactoring, and documentation)',
        icon: 'ai-agents',
      },
    ],
  },
];
