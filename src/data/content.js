// The world IS the navigation. Every house is a chapter of the story.
// Edit freely — positions are [x, z]; the ground height is sampled at runtime.

export const PROFILE = {
  name: 'PAVITAR',
  world: "PAVITAR'S WORLD",
  roles: ['Builder', 'Developer', 'AI Engineer', 'Creator', 'Entrepreneur'],
};

export const HOUSES = [
  {
    id: 'developer',
    name: 'Developer House',
    kicker: 'Where I build',
    style: 'cabin',
    color: '#7cc5ff',
    pos: [-13, -3],
    blurb: 'A warm workshop of code. This is where ideas become software.',
    items: [
      { title: 'React / Next.js', tag: 'Frontend', body: 'Component systems & buttery 60fps interfaces.' },
      { title: 'Three.js / WebGL', tag: '3D', body: 'Real-time graphics, GLSL shaders, this very world.' },
      { title: 'Node / APIs', tag: 'Backend', body: 'Durable services, auth, realtime, queues.' },
      { title: 'Databases', tag: 'Data', body: 'Postgres, vector stores, schema design that scales.' },
    ],
  },
  {
    id: 'ailab',
    name: 'AI Lab',
    kicker: 'Hidden underground',
    style: 'lab',
    color: '#b78cff',
    pos: [14, 11],
    hidden: true, // rises from the ground with a beacon
    blurb: 'A secret subterranean lab. Models, agents, and experiments hum below the surface.',
    items: [
      { title: 'LLM Agents', tag: 'Applied', body: 'Tool-using agents that plan and ship real work.' },
      { title: 'RAG Pipelines', tag: 'Retrieval', body: 'Embeddings, vector search, grounded answers.' },
      { title: 'Fine-tuning', tag: 'ML', body: 'Shaping models to a task and a voice.' },
      { title: 'Experiments', tag: 'R&D', body: 'Half-built prototypes of what comes next.' },
    ],
  },
  {
    id: 'workshop',
    name: 'Project Workshop',
    kicker: 'Things I have built',
    style: 'workshop',
    color: '#ffcf7a',
    pos: [16, -8],
    blurb: 'Machines, demos and inventions on display like museum exhibits.',
    items: [
      { title: 'Automation Engine', tag: 'Shipped', body: 'Workflows that replaced hours of manual ops.' },
      { title: 'ERP Control System', tag: 'Enterprise', body: 'Inventory, billing & analytics, unified.' },
      { title: 'Analytics Terminal', tag: 'Data', body: 'Realtime streams turned into decisions.' },
      { title: 'World Engine', tag: 'Tool', body: 'The voxel tech powering this experience.' },
    ],
  },
  {
    id: 'achievements',
    name: 'Achievement Hall',
    kicker: 'Earned & celebrated',
    style: 'hall',
    color: '#ffd86b',
    pos: [-16, 8],
    blurb: 'A grand hall of trophies. Numbers that took years to earn.',
    items: [
      { title: '40+ Projects Shipped', tag: 'Career', body: 'Weekend hacks to production systems.' },
      { title: 'AI in Production', tag: 'Impact', body: 'Models running live, not just notebooks.' },
      { title: 'Open Source', tag: 'Community', body: 'Tools other builders rely on.' },
      { title: 'Founder', tag: 'Milestone', body: 'Zero to something people actually use.' },
    ],
  },
  {
    id: 'garage',
    name: 'Startup Garage',
    kicker: 'Ventures in motion',
    style: 'garage',
    color: '#5effc9',
    pos: [4, -18],
    blurb: 'Where companies get built. Engines warm, ideas revving.',
    items: [
      { title: 'The Thesis', tag: 'Why', body: 'AI + automation makes ambitious people 10x.' },
      { title: 'Building Now', tag: 'Active', body: 'Products at the edge of AI and craft.' },
      { title: 'The Playbook', tag: 'How', body: 'Ship fast, talk to users, compound.' },
    ],
  },
  {
    id: 'contact',
    name: 'Contact Tower',
    kicker: 'Reach me',
    style: 'tower',
    color: '#ff7cc5',
    pos: [-7, 17],
    blurb: 'A beacon by the river. Send a signal — let’s build something.',
    items: [
      { title: 'Email', tag: '→', body: 'pavitarmodgil1512@gmail.com' },
      { title: 'GitHub', tag: '→', body: 'Where the code lives.' },
      { title: 'LinkedIn', tag: '→', body: 'For roles, ventures & collaborations.' },
      { title: 'X / Twitter', tag: '→', body: 'Thoughts on building & AI.' },
    ],
  },
  {
    id: 'innovation',
    name: 'Innovation Center',
    kicker: 'How I think',
    style: 'dome',
    color: '#7cffd8',
    pos: [19, 2],
    blurb: 'A glowing dome of ideas, principles and the way I work.',
    items: [
      { title: 'First Principles', tag: 'Mindset', body: 'Strip a problem to its base, rebuild upward.' },
      { title: 'Taste + Speed', tag: 'Craft', body: 'Ship fast without shipping ugly.' },
      { title: 'Systems Thinking', tag: 'Approach', body: 'Design the machine, not just the part.' },
    ],
  },
  {
    id: 'observatory',
    name: 'Future Vision Observatory',
    kicker: 'On the mountain',
    style: 'observatory',
    color: '#9ec5ff',
    pos: [40, 38],
    blurb: 'The long view from the highest peak. Where this is all headed.',
    items: [
      { title: 'The Mission', tag: 'North Star', body: 'Tools that multiply human capability.' },
      { title: 'The 5-Year Map', tag: 'Roadmap', body: 'Solo builder → a studio shipping worlds.' },
      { title: 'The Dream', tag: 'Someday', body: 'Software that feels like magic, made by few.' },
    ],
  },
];

export const TIME_PHASES = ['Sunrise', 'Midday', 'Sunset', 'Night'];
