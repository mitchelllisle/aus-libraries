export const meta = {
  title: "What's Happening to Libraries in Australia?",
  kicker: 'A data essay + call to action',
  dek: `There are over 1,000 documented libraries across Australia. Here's where they are, when they were built, and why they matter more than ever.`,
};

export const services = [
  { icon: '📚', label: 'Books, audiobooks & e-books', desc: 'Free access to millions of titles — no subscription required.' },
  { icon: '💻', label: 'Free internet & computers', desc: 'Public terminals and Wi-Fi available at virtually every branch.' },
  { icon: '🎨', label: 'Maker spaces & 3D printing', desc: 'Many libraries now offer fabrication labs, sewing machines, and recording studios.' },
  { icon: '🧒', label: 'Children\'s programs', desc: 'Storytime, school holiday activities, and literacy programs.' },
  { icon: '📰', label: 'Newspapers & research databases', desc: 'Access to historical archives and academic journals not available elsewhere for free.' },
  { icon: '🏛️', label: 'Community meeting rooms', desc: 'Free or low-cost spaces for community groups, classes, and events.' },
  { icon: '👴', label: 'Digital literacy for seniors', desc: 'Help with smartphones, banking apps, and staying connected.' },
  { icon: '🌍', label: 'Multicultural collections', desc: 'Materials in dozens of languages supporting new Australians.' },
];

export const sections = [
  {
    id: 'services',
    kicker: 'Beyond books',
    heading: 'Libraries are community infrastructure',
    body: `Ask most people what a library does and they'll say "lend books." That's true — but it's a fraction of the story. Modern Australian public libraries are one of the last truly free public spaces: no entry fee, no minimum spend, no algorithm deciding what you see.`,
  },
  {
    id: 'map',
    kicker: 'The map',
    heading: 'Where are Australia\'s libraries?',
    body: `Every dot below is a library documented in Wikidata with GPS coordinates. The distribution reveals the obvious — population hugs the coast — but also how thinly regional and remote communities are served.`,
  },
  {
    id: 'growth',
    kicker: 'Over time',
    heading: 'When were they built?',
    body: `The wave of library construction in the mid-20th century reflects postwar investment in public infrastructure. Note that Wikidata's inception dates are incomplete — this chart understates how many libraries opened before systematic digital records existed.`,
  },
  {
    id: 'states',
    kicker: 'By state',
    heading: 'Which states have the most?',
    body: `Raw counts favour the larger states, but per-capita the picture shifts. Numbers are drawn from Wikidata and will undercount branches that haven't been added yet.`,
  },
  {
    id: 'cta',
    kicker: 'Get involved',
    heading: 'Find your local library',
    body: `A library card is free. The average Australian lives within a few kilometres of a branch. If you haven't visited recently, your library has almost certainly added new services since your last visit.`,
  },
];
