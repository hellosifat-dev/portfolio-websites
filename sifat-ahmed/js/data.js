// Everything the site says about Sifat and his products lives here.
// Facts come from his portfolio config (sifat.email) and the sifat.codes content file.

export const PROFILE = {
  name: 'Sifat Ahmed',
  role: 'Full-stack developer',
  basedIn: 'Narsingdi, Bangladesh',
  email: 'hello@sifat.email',
  availability: 'Open for freelance work',
  headline: ['I write the code', 'and run the servers', 'it ships to.'],
  intro: 'I’m Sifat, a self-taught developer from Narsingdi, Bangladesh. I build apps, design AI agents, and run the infrastructure behind them.',
  about: [
    'I build mobile and web applications, real-time APIs, AI agents, and the self-hosted infrastructure behind them.',
    'I like understanding how the whole thing works. My projects are at different stages; most source repositories are private, and my portfolio is open on GitHub.'
  ],
  site: 'https://sifat.email',
  showcase: 'https://sifat.codes'
};

export const SOCIALS = [
  { label: 'GitHub', handle: 'hellosifat-dev', url: 'https://github.com/hellosifat-dev' },
  { label: 'Instagram', handle: '@sifat.ahmed_', url: 'https://www.instagram.com/sifat.ahmed_' },
  { label: 'WhatsApp', handle: '+880 1881 202149', url: 'https://wa.me/8801881202149' },
  { label: 'Portfolio', handle: 'sifat.email', url: 'https://sifat.email' },
  { label: 'Website showcase', handle: 'sifat.codes', url: 'https://sifat.codes' }
];

// Each skill lists words that, when found in a product's stack or description, link the two.
export const SKILLS = [
  { name: 'React Native / Expo', keys: ['React Native', 'Expo'] },
  { name: 'HTML / CSS / JavaScript', keys: ['HTML', 'CSS', 'JavaScript'] },
  { name: 'TypeScript', keys: ['TypeScript'] },
  { name: 'Node.js / Express', keys: ['Node.js', 'Express'] },
  { name: 'Socket.IO / WebRTC', keys: ['Socket.IO', 'WebRTC'] },
  { name: 'PostgreSQL / SQLite', keys: ['PostgreSQL', 'SQLite'] },
  { name: 'REST APIs / Authentication', keys: [' API', 'JWT', 'login'] },
  { name: 'Python / AI Agents', keys: ['Python', 'AI Agent'] },
  { name: 'Local LLMs / Ollama / Qwen', keys: ['Ollama', 'Qwen', 'Local Inference'] },
  { name: 'Git / GitHub', keys: ['GitHub'] },
  { name: 'Linux / Docker / Self-hosting', keys: ['Linux', 'Docker', 'Self-hosted', 'self-host'] }
];

export const SERVICES = [
  {
    name: 'Websites',
    what: 'Portfolio, business and landing pages that load fast, read well on a phone and are easy to update.',
    gets: ['Custom design, no templates', 'Contact and booking forms', 'SEO basics and link previews', 'Hosting and a domain set up for you'],
    stack: ['HTML', 'CSS', 'JavaScript', 'Next.js']
  },
  {
    name: 'Web apps and dashboards',
    what: 'Admin panels, booking systems, inventory, accounts: the tools a business runs on every day.',
    gets: ['Login and user roles', 'Database and REST API', 'Tables, filters and reports', 'Real-time updates'],
    stack: ['React', 'Node.js', 'Laravel', 'PostgreSQL']
  },
  {
    name: 'Mobile apps',
    what: 'Android and iOS apps from one codebase, with chat, calls, notifications and offline data.',
    gets: ['Screens designed for touch', 'Push notifications', 'Real-time chat and calls', 'Play Store release'],
    stack: ['React Native', 'Expo', 'Socket.IO', 'WebRTC']
  },
  {
    name: 'AI agents and automation',
    what: 'Assistants that answer in Bengali or English, read your documents and take care of repetitive work.',
    gets: ['Chat over your own documents', 'Local or cloud models', 'Voice read-aloud', 'Workflow automation'],
    stack: ['Python', 'Ollama', 'Qwen']
  },
  {
    name: 'Hosting and deployment',
    what: 'Your app on a server you control, with HTTPS, backups and automatic deploys from GitHub.',
    gets: ['Linux server setup', 'Docker deployments', 'SSL and custom domains', 'Deploy on every push'],
    stack: ['Linux', 'Docker', 'Nginx', 'GitHub']
  }
];

// The products, in the order of his portfolio. `art` is only how the stage presents each one.
export const PRODUCTS = [
  {
    id: 'SyncAura', slug: 'syncaura', name: 'SyncAura',
    category: 'Messaging and workspace app',
    status: 'Beta · Play Store submission',
    caption: 'Chat, call, and get things done.',
    focus: 'Connect. Create.',
    tags: ['React Native', 'Expo', 'Node.js', 'Socket.IO', 'WebRTC', 'Railway'],
    highlights: ['1:1 and group chats', 'Voice and video calls', 'Workspace: to-dos, notes, calendar', '45 screens · 13 languages'],
    desc: 'A full-featured messaging and workspace app for Android. SyncAura brings 1:1 and group chats, voice and video calls, a personal workspace (to-dos, notes, calendar, focus timer), and a social layer (posts, spaces, groups) into one app. 45 screens, 13 languages. Built with React Native/Expo and a Node.js/Socket.IO backend deployed on Railway. Closed testing on Google Play is currently underway.',
    links: [{ url: 'https://syncaura.site', label: 'Visit site' }],
    art: { word: 'SyncAura', field: '#8e1526', glow: '#ff5a5f', ink: '#ffd9d4', pieces: ['bubble', 'sphere'], hue: ['#ffb4a8', '#ff5a5f', '#fff1e8'] }
  },
  {
    id: 'Bos', slug: 'bos', name: 'BOS',
    category: 'Business operating system · multi-tenant SaaS',
    status: 'Open source · All five phases built',
    caption: 'Run the whole business from one screen.',
    focus: 'Sell. Stock. Pay. Account.',
    tags: ['Laravel 12', 'React 18', 'TypeScript', 'PostgreSQL', 'Docker'],
    highlights: ['Point of sale with barcode lookup', 'Multi-warehouse inventory', 'HR, payroll and payslips', 'Automatic double-entry accounting'],
    desc: 'A multi-tenant business operating system for shops and companies with more than one branch: point of sale, multi-warehouse inventory, HR and payroll, and double-entry accounting in one app, where every sale posts its own journal entry. Laravel 12 API with a React/TypeScript front end, 11 built-in roles, an audit trail, and Docker or one-command Debian install. All five planned build phases are complete; the source is public on GitHub.',
    links: [{ url: 'https://bos.sifat.codes', label: 'Visit site' }, { url: 'https://github.com/hellosifat-dev/Bos', label: 'Source on GitHub' }],
    art: { word: 'BOS', field: '#1a3fc4', glow: '#5b8cff', ink: '#dbe6ff', pieces: ['box', 'coin'], hue: ['#9fc0ff', '#ffffff', '#4f7dff'] }
  },
  {
    id: 'SI-Agent', slug: 'si-agent', name: 'SI-Agent',
    category: 'AI agent · local-first',
    status: 'In development',
    caption: 'A personal AI agent, built step by step.',
    focus: 'Think. Plan. Act.',
    tags: ['Python', 'AI Agent', 'Ollama', 'Qwen', 'Bengali', 'Voice'],
    highlights: ['Local Ollama/Qwen chat', 'Bengali and English', 'Document, image and link tools', 'Local read-aloud'],
    desc: 'A local-first AI agent for Bengali and English that runs on-device with local Ollama/Qwen chat, read-only project file access, link reading, calculations, document and image tools, local read-aloud, and optional cloud text adapters. A human-governed multi-agent mode is planned; the full voice pipeline and production release remain in progress.',
    links: [{ url: 'https://agent.sifat.codes', label: 'Open the app (when the server is online)' }, { url: 'https://agent.sifat.cloud', label: 'Project site' }],
    art: { word: 'SI-Agent', field: '#0b6b43', glow: '#2fe08f', ink: '#d6ffe9', pieces: ['node', 'ring'], hue: ['#7dffc0', '#e9fff4', '#22c07a'] }
  },
  {
    id: 'CogNova-3.0', slug: 'cognova', name: 'CogNova Models',
    category: 'AI research · language models',
    status: 'Research & development',
    caption: 'Research before promises.',
    focus: 'Explore. Evaluate. Build.',
    tags: ['Python', 'AI Research', 'Language Models', 'Evaluation', 'Local Inference'],
    highlights: ['Four models: 3.0, 8.0, 9.0 and Media 1.0', '3.0 built from scratch, six declared experiments', '8.0 passed every case of its evaluation', 'Media 1.0 read 8 of 8 receipt strings'],
    desc: 'A family of Bangla-first language models, presented as a research report with one chapter per model. CogNova 3.0 is built from scratch on one consumer GPU: its own byte-level tokenizer, transformer and training loop, with six declared experiments and a 1.33M-parameter reference model that replays from a checkpoint with zero numerical difference. CogNova 8.0 (quick), 9.0 (careful) and Media 1.0 (reads pictures) are built on open-weight bases with their own identity, rules and settings, run locally inside SI Agent, and are measured with a fixed test suite whose every answer is kept. Known faults and limits are published next to the results.',
    links: [{ url: 'https://cognova.sifat.codes', label: 'Visit site' }],
    art: { word: 'CogNova', field: '#4b25b8', glow: '#9d7bff', ink: '#e9e0ff', pieces: ['crystal', 'node'], hue: ['#c9b6ff', '#ffffff', '#8a63ff'] }
  },
  {
    id: 'Sifat-Cloud-Platform', slug: 'sifat-cloud', name: 'Sifat.cloud',
    category: 'Infrastructure · self-hosted platform',
    status: 'Live · In development',
    caption: 'My infrastructure. My workspace.',
    focus: 'Build. Deploy. Own.',
    tags: ['TypeScript', 'OpenShip', 'Docker', 'Linux'],
    highlights: ['Runs on my own Linux server', 'Selected API and dashboard releases live', 'Built on OpenShip', 'Login-protected panel'],
    desc: 'My self-hosted deployment and management platform, running on a Linux server and built on OpenShip. Selected API and dashboard releases are live at sifat.cloud, and the panel requires login. Native host metrics and dashboard and alert services are implemented in source but not yet deployed; log search and a database workspace are future work, and full production qualification is still in progress.',
    links: [{ url: 'https://about.sifat.cloud', label: 'Visit site' }],
    art: { word: 'Sifat.cloud', field: '#0a5f74', glow: '#35d2ff', ink: '#d5f6ff', pieces: ['box', 'ring'], hue: ['#8ae8ff', '#ffffff', '#1fb6e0'] }
  },
  {
    id: 'Sifat-Portfolio', slug: 'portfolio', name: 'Sifat Portfolio',
    category: 'Web · personal portfolio',
    status: 'Live · Open source',
    caption: 'The person behind the projects.',
    focus: 'A little curiosity.',
    tags: ['HTML', 'CSS', 'JavaScript', 'Node.js', 'SQLite'],
    highlights: ['Interactive terminal', 'Graphical portfolio', 'One shared config', 'Open source on GitHub'],
    desc: 'My personal portfolio: an interactive terminal and a graphical experience sharing the same config, project list and contact info. The source is public on GitHub. An optional Node.js and SQLite account backend is implemented locally; the deployed site is static.',
    links: [{ url: 'https://sifat.email', label: 'Visit site' }],
    art: { word: 'Portfolio', field: '#a83a17', glow: '#ff8a4c', ink: '#ffe3d2', pieces: ['ring', 'sphere'], hue: ['#ffc39e', '#fff3e9', '#ff7a3a'] }
  },
  {
    id: 'cognova-mail', slug: 'cognova-mail', name: 'Cognova Mail',
    category: 'Email · self-hosted platform',
    status: 'In development',
    caption: 'An email workspace taking shape.',
    focus: 'Personal. Business. Developer.',
    tags: ['Next.js', 'TypeScript', 'Go', 'Self-hosted Email'],
    highlights: ['Personal, Business and Developer interfaces', 'Administration interface', 'Initial API scaffold', 'Mail stack selected, not yet running'],
    desc: 'A self-hostable email platform in development, with Personal, Business, Developer and Administration interfaces and an initial API scaffold. Postfix, Dovecot and Rspamd are the selected future mail stack; mail transport, persistent services and production deployment are not operational yet.',
    links: [{ url: 'https://mail.sifat.codes', label: 'Visit site' }, { url: 'https://mail-demo.sifat.codes', label: 'Try the live demo' }],
    art: { word: 'Mail', field: '#8a5506', glow: '#ffc24a', ink: '#fff0cf', pieces: ['envelope', 'sphere'], hue: ['#ffd98a', '#fff8e6', '#ffb21f'] }
  },
  {
    id: 'banglaxcreator', slug: 'framenest', name: 'FrameNest',
    category: 'Video · creator platform',
    status: 'MVP foundation · verification pending',
    caption: 'An idea for a creator community.',
    focus: 'Create. Share.',
    tags: ['HTML', 'JavaScript', 'Express', 'SQLite', 'JWT'],
    highlights: ['Accounts and video uploads', 'Creator tools and subscriptions', 'Moderation', 'Express/SQLite API'],
    desc: 'A full-stack creator-platform MVP with a frontend connected to an Express/SQLite API for accounts, video uploads, creator tools, subscriptions, wallet records and moderation. Local end-to-end verification and production readiness remain pending; real video processing, streaming, payouts, and email or SMS are not integrated.',
    links: [{ url: 'https://framenest.sifat.codes', label: 'Visit site' }],
    art: { word: 'FrameNest', field: '#9c1a68', glow: '#ff5fc4', ink: '#ffdcf1', pieces: ['play', 'crystal'], hue: ['#ffa6e0', '#ffffff', '#c86bff'] }
  }
];

export const HERO_ART = { word: 'SIFAT', field: '#140d09', glowAmt: 0.62, glow: '#ff7a2f', ink: '#f4ead9', pieces: ['ring', 'crystal'], hue: ['#ff8a3d', '#ffd2a8', '#ffb067'] };

export const shot = (p) => `assets/shots/${p.slug}.webp`;
export const productById = (id) => PRODUCTS.find((p) => p.id.toLowerCase() === String(id || '').toLowerCase());

export function productsForSkill(skill) {
  return PRODUCTS.filter((p) => {
    const text = ' ' + p.tags.join(' ') + ' ' + p.desc;
    return skill.keys.some((k) => text.toLowerCase().includes(k.toLowerCase()));
  });
}
