export const meta = {
  title: "The Quiet Resistance: Australia's Libraries",
  kicker: 'A data essay',
  dek: `They fought surveillance. They survived the internet. They endured a pandemic. Over 1,000 libraries still stand across Australia — and they matter more than ever.`,
};

export const story = {
  privacy: {
    kicker: 'Where the story begins',
    heading: 'Librarians as the original privacy advocates',
    body: [
      `In the 1970s and 1980s, agents from the Internal Revenue Service and the FBI began visiting American public libraries, demanding circulation records — no subpoenas required. The FBI's Library Surveillance Program went further still: it asked librarians to report what "suspicious-looking foreigners" had been reading. To flag patrons "with accents" or "with foreign-sounding last names."`,
      `The library profession's response was swift and unambiguous: no.`,
      `The American Library Association repeatedly affirmed librarians' commitment to privacy. The community rallied members of Congress. Representative Don Edwards, a former FBI agent, publicly rebuked the bureau: <em>"You have not measured what you are doing to freedom of speech and privacy… And it is real."</em>`,
      `This wasn't stubbornness. It was principle. Librarians understood that intellectual freedom — the right to seek and receive information without fear — only exists when reading is private. The moment people suspect they are being watched, they read differently. They self-censor. They reach for the safe choice.`,
      `Australian libraries have carried the same ethic. The freedom to read what you want, without record or judgement, without your interests being collated and sold, is one of the last truly free things a public institution offers. It is also, in the age of algorithmic recommendation and surveillance capitalism, increasingly rare.`,
    ],
  },
  overview: {
    kicker: 'The landscape',
    heading: 'Libraries across Australia: a picture of the country',
    body: [
      `Australia's first public library opened in Melbourne in 1854 — the same year as the Eureka Stockade. For 170 years, libraries have been woven into the fabric of Australian civic life: in gold-rush towns, outer suburbs, remote communities, and inner-city laneways.`,
      `Today there are over 1,500 public library service points across the country, serving every state and territory. The map below shows every library we could locate with GPS coordinates — drawn from Wikidata, it captures the major branches, though the true number of community reading rooms and mobile libraries is higher still.`,
      `The distribution is striking. Population hugs the coast, and libraries follow. But peer at the outback — at those scattered dots across the Northern Territory and inland Queensland — and you see a different story: communities where the library van is the only public service that reaches you.`,
    ],
  },
  internet: {
    kicker: 'The internet era',
    heading: 'How the internet changed everything — except the library',
    body: [
      `When the web arrived in the 1990s, the library's death was widely predicted. Why go to a building to access information when information would come to you? The reference desk would become a relic. The stacks would gather dust.`,
      `The prediction was wrong, but not entirely. Physical circulation of books did fall. Reference desk queries dropped. But something else happened: libraries evolved.`,
      `Free public internet access — first via desktop terminals, then WiFi — turned libraries into digital equity infrastructure. In 2022–23, Australian public libraries recorded over 12 million WiFi sessions. Over 14,000 public-access internet devices were available nationally. For low-income Australians, recent migrants, and the elderly, the library's free internet connection is not a courtesy — it is essential.`,
      `Libraries also expanded what they offered: 3D printers, recording studios, coding workshops, digital literacy classes for seniors. The building changed its contents. The principle — free, open, equitable access to knowledge and tools — did not.`,
    ],
  },
  covid: {
    kicker: 'The pandemic',
    heading: 'COVID-19 and the great library shock',
    body: [
      `In March 2020, Australian libraries closed their doors. For the first time in living memory, the public library — perhaps the most reliably open public space in the country — went dark.`,
      `The numbers tell the story bluntly. National physical visits fell from 110 million in 2018–19 to 58 million in 2020–21. In Queensland, visits more than halved — from 21 million to 12 million. Some libraries reported single-digit monthly visitor counts.`,
      `And yet membership barely moved. Australians kept their library cards. They borrowed e-books and downloaded digital resources at record rates. Website visits surged. The physical library was closed, but people did not abandon the idea of it.`,
      `When doors reopened, visits began recovering. By 2022–23, national figures had climbed back to 79 million. Not the pre-pandemic peak — but unmistakably trending back. The library, it turned out, was not a habit easily broken.`,
    ],
  },
  community: {
    kicker: 'Why it matters',
    heading: 'The third place: calm in a world that won\'t stop shouting',
    body: [
      `There is a concept in urban sociology called the "third place" — somewhere that is neither home nor work, where people come simply to be. The pub. The barbershop. The park. The café.`,
      `The library is the only third place that is genuinely free, genuinely quiet, and genuinely for everyone.`,
      `In an attention economy that has weaponised every idle moment — that serves you outrage while you wait for a bus, that turns a lunch break into a content feed — the library offers something radical: permission to be bored. To wander. To pick up a book about a subject you had no intention of exploring and spend an hour somewhere completely else.`,
      `No algorithm chose that book for you. No one is measuring your engagement. No notification is waiting. You are simply a person in a public space, reading.`,
      `This is not nostalgia. It is an increasingly scarce resource. And it is free.`,
    ],
  },
};

export const services = [
  { icon: '📚', label: 'Books, audiobooks & e-books', desc: 'Free access to millions of titles — no subscription required.' },
  { icon: '💻', label: 'Free internet & computers', desc: 'Public terminals and WiFi available at virtually every branch.' },
  { icon: '🎨', label: 'Maker spaces & 3D printing', desc: 'Many libraries now offer fabrication labs, sewing machines, and recording studios.' },
  { icon: '🧒', label: 'Children\'s programs', desc: 'Storytime, school holiday activities, and literacy programs.' },
  { icon: '📰', label: 'Newspapers & research databases', desc: 'Access to historical archives and academic journals not available elsewhere for free.' },
  { icon: '🏛️', label: 'Community meeting rooms', desc: 'Free or low-cost spaces for community groups, classes, and events.' },
  { icon: '👴', label: 'Digital literacy for seniors', desc: 'Help with smartphones, banking apps, and staying connected.' },
  { icon: '🌍', label: 'Multicultural collections', desc: 'Materials in dozens of languages supporting new Australians.' },
];

export const sections = [
  { id: 'map', kicker: 'The map', heading: 'Where are Australia\'s libraries?', body: `Every dot below is a library documented in Wikidata with GPS coordinates. The distribution reveals the obvious — population hugs the coast — but also how thinly remote communities are served.` },
  { id: 'growth', kicker: 'Over time', heading: 'When were they built?', body: `The wave of library construction in the mid-20th century reflects postwar investment in public infrastructure. Wikidata\'s inception dates are incomplete — this chart understates how many opened before systematic digital records existed.` },
  { id: 'states', kicker: 'By state', heading: 'Libraries per state', body: `Raw counts favour the larger states, but per-capita the picture shifts. Numbers are drawn from Wikidata.` },
];
