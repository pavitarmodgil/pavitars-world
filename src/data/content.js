// The world IS the navigation. Every house is a chapter of the story.
// Houses ring the central lake at radius ~16.5 (every 45°). Ground height auto-samples.

export const PROFILE = {
  name: 'PAVITAR',
  world: "Pavitar's Resume",
  roles: ['Full-Stack Developer', 'Automation Engineer', 'DSA / Problem Solver'],
};

export const HOUSES = [
  {
    id: 'developer-house',
    name: 'Developer House',
    kicker: 'Where I build',
    style: 'cabin',
    icon: 'gear',
    color: '#7cc5ff',
    pos: [-16.5, 0],
    blurb: 'Full-stack, end to end — this is where ideas turn into running software.',
    items: [
      { title: 'React / Vite', tag: 'Frontend', body: 'Production UIs for a live ERP and client sites — React 19, Tailwind, component-driven builds.' },
      { title: 'Three.js / WebGL', tag: '3D', body: 'The voxel terrain engine running this world, in real time.' },
      { title: 'Node / Express', tag: 'Backend', body: 'REST APIs, JWT auth, and a TallyPrime XML/HTTP integration syncing live wholesale orders.' },
      { title: 'PostgreSQL / MongoDB / Redis', tag: 'Data', body: 'PostgreSQL with Prisma for relational schemas, MongoDB for order data, Redis for OTPs and rate limits.' },
    ],
  },
  {
    id: 'projects-workshop',
    name: 'Projects Workshop',
    kicker: 'Things I have built',
    style: 'workshop',
    icon: 'hammer',
    color: '#ffcf7a',
    pos: [16.5, 0],
    blurb: 'Live systems, not portfolio filler.',
    items: [
      { title: 'WhatsApp Ordering + TallyPrime Sync', tag: 'Shipped', body: 'WhatsApp ordering, GST invoicing and exactly-once TallyPrime sync for a wholesale distributor, saving ~4 hours of manual entry a day. TypeScript monorepo, 633 automated tests.', href: 'https://github.com/pavitarmodgil/tally-automation' },
      { title: 'College ERP', tag: 'Open Source', body: 'Role-based university ERP with 51 REST endpoints, an auto-timetable generator and an ML at-risk model. React 19, Express, PostgreSQL/Prisma, Redis.', href: 'https://github.com/pavitarmodgil/College-ERP' },
      { title: 'Healthy Smile', tag: 'Client Work', body: 'Website and management platform for a 4-location clinic group: billing, revenue, doctor commissions and Excel/PDF reports.', href: 'https://healthysmile4u.com' },
      { title: 'DSA Studio', tag: 'Open Source', body: 'Local-first DSA classroom for Java: 73 step-through algorithm visualizers and a real javac/java playground with time and memory limits.', href: 'https://github.com/pavitarmodgil/dsa-studio' },
    ],
  },
  {
    id: 'war-room',
    name: 'War Room',
    kicker: 'Hidden underground',
    style: 'lab',
    icon: 'brain',
    color: '#b78cff',
    pos: [0, 16.5],
    hidden: true, // rises from the ground with a beacon
    blurb: 'Where ideas get pressure-tested before a single line of unnecessary code gets written.',
    items: [
      { title: 'FitLayer Post-Mortem', tag: 'Case Study', body: "A cross-platform fashion aggregator concept — a user's photo would generate a body-model avatar to preview whether clothes would fit or run loose before buying. Evaluated end to end, killed before it cost real build time." },
      { title: 'Multi-Tenant Architecture', tag: 'System Design', body: 'Mapped Tally XML delta-sync, cloud ERP REST APIs, and an on-prem sync agent pattern to scale one automation system into real SaaS.' },
      { title: 'ML, Applied', tag: 'Shipped', body: 'Trained a Random Forest at-risk student model (ROC-AUC 0.88, recall 0.86) in Python and scikit-learn, then served it in plain Node inside the College ERP.' },
      { title: 'No-Code Replication Assessment', tag: 'Build vs Buy', body: "Tested whether the Tally automation could be rebuilt on Make.com, n8n, or Zapier. Conclusion: the XML/HTTP push into Tally needs custom code — that's the one part no-code tools can't touch." },
    ],
  },
  {
    id: 'achievement-hall',
    name: 'Achievement Hall',
    kicker: 'Earned & celebrated',
    style: 'hall',
    icon: 'trophy',
    color: '#ffd86b',
    pos: [-11.67, 11.67],
    blurb: 'Real numbers only.',
    items: [
      { title: 'Semester 5, Chitkara University', tag: 'Career', body: 'Full-stack development track with a game design specialization — chosen deliberately to keep runway for self-directed building.' },
      { title: '5 Systems Shipped', tag: 'Impact', body: '2 production systems, 2 freelance builds, and this site — built and deployed, not just prototyped.' },
      { title: 'Freelance Client Work', tag: 'Impact', body: 'SEO strategy and a full website build for paying clients, outside coursework.' },
      { title: 'Open Source', tag: 'Community', body: 'College ERP, Tally Automation and DSA Studio, public on GitHub.', href: 'https://github.com/pavitarmodgil' },
    ],
  },
  {
    id: 'startup-garage',
    name: 'Startup Garage',
    kicker: 'Ventures in motion',
    style: 'garage',
    icon: 'rocket',
    color: '#5effc9',
    pos: [0, -16.5],
    blurb: 'Where companies get built. Engines warm, ideas revving.',
    items: [
      { title: 'The Thesis', tag: 'Why', body: 'Backend infrastructure, real-time systems, and game economies — the engine, not the paint job.' },
      { title: 'Building Now', tag: 'Active', body: 'Closing the execution gap — solo-rebuilding project modules without AI assistance, targeting job-ready fluency within 2–3 months.' },
      { title: 'The Playbook', tag: 'How', body: "Ship it, understand the internals, don't outsource the parts that matter." },
    ],
  },
  {
    id: 'contact-tower',
    name: 'Contact Tower',
    kicker: 'Reach me',
    style: 'tower',
    icon: 'message',
    color: '#ff7cc5',
    pos: [11.67, 11.67],
    blurb: 'Send a signal — let’s build something.',
    items: [
      { title: 'Email', tag: '→', body: 'pavitarmodgil001@gmail.com', href: 'mailto:pavitarmodgil001@gmail.com' },
      { title: 'GitHub', tag: '→', body: 'Where the code lives.', href: 'https://github.com/pavitarmodgil' },
      { title: 'LinkedIn', tag: '→', body: 'For roles, ventures & collaborations.', href: 'https://www.linkedin.com/in/pavitar-modgil-85250128b/' },
      { title: 'LeetCode', tag: '→', body: 'DSA, backed by proof.', href: 'https://leetcode.com/u/pavitarmodgil/' },
    ],
  },
  {
    id: 'innovation-center',
    name: 'Innovation Center',
    kicker: 'How I think',
    style: 'dome',
    icon: 'bulb',
    color: '#7cffd8',
    pos: [-11.67, -11.67],
    blurb: 'Not vibes — actual decisions.',
    items: [
      { title: 'First Principles', tag: 'Mindset', body: 'Evaluated FitLayer end to end and killed it before it cost build time — conviction that ideas should survive scrutiny before code does.' },
      { title: 'Systems Thinking', tag: 'Approach', body: 'Designed the Tally XML delta-sync and on-prem agent architecture to scale one automation tool into multi-tenant SaaS.' },
      { title: 'Taste + Speed', tag: 'Craft', body: "Shipped a client site fast by consciously deferring SEO and performance optimization to hit the deadline — a deliberate trade-off, not a shortcut I didn't notice." },
    ],
  },
  {
    id: 'future-vision',
    name: 'Future Vision Observatory',
    kicker: 'The long view',
    style: 'observatory',
    icon: 'telescope',
    color: '#9ec5ff',
    pos: [11.67, -11.67],
    blurb: 'Where this is headed.',
    items: [
      { title: 'The Mission', tag: 'North Star', body: "Tools and systems that remove the manual grind — starting with the ones I've already automated." },
      { title: 'The 5-Year Map', tag: 'Roadmap', body: 'Solo builder shipping production systems now → a company built around backend infrastructure and automation.' },
    ],
  },
];

export const TIME_PHASES = ['Sunrise', 'Midday', 'Sunset', 'Night'];
