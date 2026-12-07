// Everything personal on the site lives here. Edit this file to update the content.

const githubUsername = "thibautsabot";
const chessComUsername = "ginjiban";

export type Role = {
  company: string;
  url?: string;
  title: string;
  period: string;
  points: [string, ...string[]];
  tags?: string[];
};

export const career = {
  qonto: {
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
  leboncoinLead: {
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
  leboncoinDeveloper: {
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
  matters: {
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
  edenbeat: {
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
  grandLyon: {
    company: "Grand Lyon",
    title: "Software Manager",
    period: "Jul – Dec 2013",
    points: [
      "Media management service for the archive department of the Lyon metropolitan authority.",
      "Ran UNIX development and production servers, and wrote guides for non-technical staff.",
    ],
  },
} satisfies Record<string, Role>;

// Starting a new job: add it to career above, then point this at it.
const currentJob = career.qonto;

export const profile = {
  name: "Thibaut Sabot",
  role: currentJob.title,
  location: "Paris",
  current: { company: currentJob.company, url: currentJob.url },
  /** The year I started building for the web. */
  buildingSince: 2013,
  pitch:
    "I build large React and Next.js frontends, keep them fast, and help the teams that work on them ship with confidence.",
  email: "thibaut.sabot+portfolio@protonmail.com",
  githubUsername,
  chessComUsername,
  links: {
    github: `https://github.com/${githubUsername}`,
    chessCom: `https://www.chess.com/member/${chessComUsername}`,
    linkedin: "https://www.linkedin.com/in/thibaut-sabot-2a133788/",
    x: "https://x.com/thibautsabot",
  },
  education: { school: "Epitech", degree: "Master's degree, software development" },
  certification: "Accessible websites (RGAA 4)",
  languages: ["French (native)", "English (full professional, TOEFL certified)"],
};

export const about = [
  `I'm a French software engineer based in ${profile.location}, currently working as a ${profile.role} at ${profile.current.company}. I've been building for the web since ${profile.buildingSince}, with a particular interest in software architecture, web performance and developer tooling.`,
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
  {
    title: "Thinking outside the game",
    text: "When a game challenges the very idea of a game. — The Stanley Parable",
    icon: "◇",
  },
  {
    title: "Just one more build…",
    text: "Character builds, progression and mastery. Waiting for the full release of Path of Exile 2.",
    icon: "?",
    locked: true,
  },
];

/** How many of my pull requests each upstream repository merged, in the order they are shown. */
export const mergedPullRequestsByRepo = {
  "vercel/next.js": 9,
  "jest-community/jest-extended": 1,
  "strophe/strophejs": 1,
  "istanbuljs/babel-plugin-istanbul": 1,
  "excalidraw/excalidraw": 1,
  "renke/import-sort": 1,
} satisfies Record<string, number>;

export const nextjsMergedPullRequests = mergedPullRequestsByRepo["vercel/next.js"];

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
    url: `https://github.com/${githubUsername}/streamdeck-plugin-smartthings`,
    kind: "Plugin",
    blurb:
      "Control lights, scenes and devices from an Elgato Stream Deck. OAuth flow, live device state, used by people I've never met.",
    stack: ["TypeScript", "Stream Deck SDK", "OAuth2"],
    stars: 66,
  },
  {
    name: "AURA",
    url: `https://github.com/${githubUsername}/android-unified-reverse-analyzer`,
    kind: "Reverse engineering",
    blurb:
      "Explore and inspect Unity IL2CPP Android apps while they run, by injecting Frida and walking the managed runtime.",
    stack: ["TypeScript", "Frida", "IL2CPP"],
  },
  {
    name: "Unlocker for Google Maps",
    url: `https://github.com/${githubUsername}/google-maps-unlocker-extension`,
    kind: "Extension",
    blurb:
      'Knocks down the "sign in to see more" wall on Google Maps: full opening hours, and review search and sorting. For Chrome and Firefox.',
    stack: ["JavaScript", "Browser extension"],
    firefoxAddon: "unlocker-for-google-maps",
    chromeExtension:
      "https://chromewebstore.google.com/detail/unlocker-%E2%80%94-for-google-map/jekkpekmgniicmbhnpejageopllocbea",
  },
  {
    name: "Bypassing a license check",
    url: `https://github.com/${githubUsername}/bypass-license-verification`,
    kind: "Write-up",
    blurb: "How I found and patched the license verification of an After Effects plugin, step by step.",
    stack: ["Reverse engineering"],
    stars: 26,
  },
];

/** The repository URL of one of the projects above, or my GitHub profile when there is no such project. */
export const getProjectUrl = (projectName: string) =>
  projects.find((project) => project.name === projectName)?.url ?? profile.links.github;
