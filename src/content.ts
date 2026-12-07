// Everything personal on the site lives here. Edit this file to update the content.

const chessComUsername = "ginjiban";

export const profile = {
  name: "Thibaut Sabot",
  role: "Staff Front-End Engineer",
  location: "Paris",
  current: { company: "Qonto", url: "https://qonto.com" },
  pitch:
    "I build large React and Next.js frontends, keep them fast, and help the teams that work on them ship with confidence.",
  email: "thibaut.sabot+portfolio@protonmail.com",
  chessComUsername,
  links: {
    github: "https://github.com/thibautsabot",
    chessCom: `https://www.chess.com/member/${chessComUsername}`,
    linkedin: "https://www.linkedin.com/in/thibaut-sabot-2a133788/",
    x: "https://x.com/thibautsabot",
  },
  education: { school: "Epitech", degree: "Master's degree, software development" },
  certification: "Accessible websites (RGAA 4)",
  languages: ["French (native)", "English (full professional, TOEFL certified)"],
};

export const about = [
  "I'm a French software engineer based in Paris, currently working as a Staff Front-End Engineer at Qonto. I've been building for the web since 2013, with a particular interest in software architecture, web performance and developer tooling.",
  "I enjoy solving difficult problems and making things better for the people who use and build them. At leboncoin, that meant leading a web division of more than 60 developers and driving the migration of the legacy frontend to Next.js. These days, I work on credit and banking products.",
  "Outside work, I'm curious about anything with an interesting mechanism behind it: Android internals, home automation, mechanical clocks, chess and video games with intricate worlds or deep systems. I'm also learning to play the piano. I rarely leave things exactly as they came out of the box.",
];

export const hobbies = {
  mechanisms: [
    "There's something fascinating about objects you can understand just by watching them move.",
    "Mechanical clocks, gears, locks, kinetic sculptures and marble machines. I love seeing simple components work together to produce complex behaviour.",
    "Lately, I've been exploring lockpicking to understand the mechanisms inside everyday locks.",
  ],
  reverseEngineering: [
    "I like understanding software beyond its public API. From inspecting running Unity applications with Frida to exploring Android internals, custom ROMs and system hooks.",
    "Sometimes figuring out how something works is more satisfying than actually fixing it.",
    "Tools and rabbit holes: LineageOS, microG, LSPosed, mitmproxy and Frida.",
  ],
  smartHome: [
    "My home is a playground for software and hardware experiments. I like connecting devices that weren't designed to work together and making them run locally.",
    "Home Assistant, Zigbee, MQTT and ESP32. My latest rabbit hole: identifying individual appliances from the electricity consumption of my home (NILM).",
  ],
  games: [
    "I enjoy games that let me build, explore, experiment and master complex systems, as well as games that surprise me through their atmosphere or storytelling.",
  ],
  chess: [
    "Simple rules, seemingly endless complexity. I like understanding why a move works rather than just memorizing it. Around 1300 on Chess.com, still plenty to learn.",
    "I enjoy learning from Daniel Naroditsky, ChessNetwork and John Bartholomew.",
  ],
  piano: [
    "Currently learning to play the piano. It's refreshing to learn something where understanding the theory isn't enough: progress comes from repetition, patience and practice.",
    "For once, there's no debugger to tell me what went wrong.",
  ],
};

export type Achievement = { title: string; text: string; icon: string; locked?: boolean };

export const gameAchievements: Achievement[] = [
  { title: "The factory must grow", text: "There's always something left to optimize. — Satisfactory", icon: "⚙︎" },
  { title: "Into the unknown", text: "Discovering worlds worth getting lost in. — Horizon, Subnautica", icon: "⌖" },
  { title: "Thinking outside the game", text: "When a game challenges the very idea of a game. — The Stanley Parable", icon: "◇" },
  { title: "Just one more build…", text: "Character builds, progression and mastery. Waiting for the full release of Path of Exile 2.", icon: "?", locked: true },
];

export type Role = {
  company: string;
  url?: string;
  title: string;
  period: string;
  points: string[];
  tags?: string[];
};

export const career: Role[] = [
  {
    company: "Qonto",
    url: "https://qonto.com",
    title: "Staff Front-End Engineer",
    period: "Sep 2026 – now",
    points: [
      "Credit and banking products, helping my team deliver from design to production.",
      "Contributing to architecture and engineering standards across teams.",
      "Turning recurring friction into shared tooling, reusable patterns and better CI.",
      "Supporting engineers through code reviews, pairing and technical discussions.",
    ],
  },
  {
    company: "leboncoin",
    url: "https://www.leboncoin.fr",
    title: "Lead Frontend Developer",
    period: "Jul 2019 – Oct 2026",
    points: [
      "Led the frontend web division: more than 60 developers, 30 million monthly visitors.",
      "Drove the migration of the legacy frontend to Next.js.",
      "Kept the stack healthy with a focus on performance and user experience.",
      "Improved the CI/CD workflow used by every feature team.",
      "Ran chapter meetings and workshops, and advised on the company's technical strategy.",
    ],
    tags: ["React", "Next.js", "TypeScript", "Jest", "Storybook"],
  },
  {
    company: "leboncoin",
    url: "https://www.leboncoin.fr",
    title: "Frontend Developer",
    period: "Sep 2018 – Jun 2019",
    points: [
      "Contact feature team, spread between Paris and Barcelona.",
      "Built features for the messaging app between buyers and sellers.",
    ],
    tags: ["React", "Redux", "styled-components", "Ramda"],
  },
  {
    company: "Matters Startup Studio",
    title: "Software Engineer",
    period: "Sep 2016 – Jul 2018",
    points: [
      "Built products with entrepreneurs and startups from around the world.",
      "Led the frontend of a chatbot experience used by thousands of people.",
      "Set up CI/CD with GitLab CI and Docker, and unit, functional and end-to-end tests.",
    ],
    tags: ["React", "Redux", "Node.js", "Elasticsearch", "Cordova"],
  },
  {
    company: "EdenBeat",
    title: "Co-founder, developer",
    period: "Sep 2015 – Aug 2017",
    points: [
      "Free music search and streaming on a huge catalog.",
      "Built the API with Node.js, MongoDB and Redis.",
      "Co-led the iOS app in React Native.",
    ],
    tags: ["Node.js", "MongoDB", "Redis", "React Native"],
  },
  {
    company: "Grand Lyon",
    title: "Software Manager",
    period: "Jul – Dec 2013",
    points: [
      "Media management service for the archive department of the Lyon metropolitan authority.",
      "Ran UNIX development and production servers, and wrote guides for non-technical staff.",
    ],
  },
];

export type Contribution = { repo: string; title: string; url: string; year: number };

export const contributions: Contribution[] = [
  { repo: "vercel/next.js", title: "Add ESLint rule to prevent importing next/server outside of middleware", url: "https://github.com/vercel/next.js/pull/30973", year: 2021 },
  { repo: "vercel/next.js", title: "Don't use yarn if a package-lock.json file is found", url: "https://github.com/vercel/next.js/pull/31926", year: 2022 },
  { repo: "vercel/next.js", title: "Ignore .d.ts files inside the pages folder", url: "https://github.com/vercel/next.js/pull/30728", year: 2022 },
  { repo: "vercel/next.js", title: "Fix no-server-import-in-page for subfolder middleware", url: "https://github.com/vercel/next.js/pull/32139", year: 2021 },
  { repo: "jest-community/jest-extended", title: "Add the toHaveBeenCalledOnceWith matcher", url: "https://github.com/jest-community/jest-extended/pull/430", year: 2022 },
  { repo: "strophe/strophejs", title: "Export node and default modules", url: "https://github.com/strophe/strophejs/pull/712", year: 2024 },
  { repo: "istanbuljs/babel-plugin-istanbul", title: "Update dependencies", url: "https://github.com/istanbuljs/babel-plugin-istanbul/pull/292", year: 2024 },
  { repo: "excalidraw/excalidraw", title: "Add French translation", url: "https://github.com/excalidraw/excalidraw/pull/522", year: 2020 },
  { repo: "renke/import-sort", title: "Support an import-sort-ignore comment", url: "https://github.com/renke/import-sort/pull/77", year: 2019 },
];

export const nextjsPrCount = 9;

/** Merged PRs per upstream repo. Only some Next.js PRs are listed above, so it uses the real total. */
export function mergedPrCounts(): { repo: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const c of contributions) counts.set(c.repo, (counts.get(c.repo) ?? 0) + 1);
  counts.set("vercel/next.js", nextjsPrCount);
  return [...counts].map(([repo, count]) => ({ repo, count }));
}

export type Project = {
  name: string;
  url: string;
  kind: string;
  blurb: string;
  stack: string[];
  /** Star count to show if GitHub cannot be reached (the live count is fetched daily). Without it, no stars are shown. */
  stars?: number;
  /** Slug of the Firefox add-on, to show its live user count and rating. */
  firefoxAddon?: string;
  /** Chrome Web Store page of the same extension. */
  chromeExtension?: string;
};

export const projects: Project[] = [
  {
    name: "Stream Deck × SmartThings",
    url: "https://github.com/thibautsabot/streamdeck-plugin-smartthings",
    kind: "Plugin",
    blurb: "Control lights, scenes and devices from an Elgato Stream Deck. OAuth flow, live device state, used by people I've never met.",
    stack: ["TypeScript", "Stream Deck SDK", "OAuth2"],
    stars: 66,
  },
  {
    name: "AURA",
    url: "https://github.com/thibautsabot/android-unified-reverse-analyzer",
    kind: "Reverse engineering",
    blurb: "Explore and inspect Unity IL2CPP Android apps while they run, by injecting Frida and walking the managed runtime.",
    stack: ["TypeScript", "Frida", "IL2CPP"],
  },
  {
    name: "Unlocker for Google Maps",
    url: "https://github.com/thibautsabot/google-maps-unlocker-extension",
    kind: "Extension",
    blurb: "Knocks down the \"sign in to see more\" wall on Google Maps: full opening hours, and review search and sorting. For Chrome and Firefox.",
    stack: ["JavaScript", "Browser extension"],
    firefoxAddon: "unlocker-for-google-maps",
    chromeExtension: "https://chromewebstore.google.com/detail/unlocker-%E2%80%94-for-google-map/jekkpekmgniicmbhnpejageopllocbea",
  },
  {
    name: "Bypassing a license check",
    url: "https://github.com/thibautsabot/bypass-license-verification",
    kind: "Write-up",
    blurb: "How I found and patched the license verification of an After Effects plugin, step by step.",
    stack: ["Reverse engineering"],
    stars: 26,
  },
];
