const githubUsername = "thibautsabot";
const chessComUsername = "ginjiban";

export type Role = {
  company: string;
  url?: string;
  /** A file in public/logos. Without one, the work graph shows the initials. */
  logo?: string;
  title: string;
  period: string;
  points: [string, ...string[]];
  tags?: string[];
};

export const career = {
  qonto: {
    company: "Qonto",
    url: "https://qonto.com",
    logo: "/logos/qonto.jpg",
    title: "Staff Front-End Engineer",
    period: "Sep 2026 – now",
    points: [
      "Credit and banking products, helping deliver from design to production.",
      "Contributing to architecture and engineering standards across teams.",
      "Turning recurring friction into shared tooling, reusable patterns and better CI.",
      "Supporting engineers through code reviews, pairing and technical discussions.",
    ],
    tags: ["React", "TypeScript", "AI", "Vitest", "Storybook", "Playwright"],
  },
  leboncoinLead: {
    company: "leboncoin",
    logo: "/logos/leboncoin.jpg",
    url: "https://www.leboncoin.fr",
    title: "Lead Frontend Developer",
    period: "Jul 2019 – Sep 2026",
    points: [
      "Led the frontend web division: more than 60 developers, 30 million monthly visitors.",
      "Advised on the company's technical strategy.",
      "Kept the stack healthy with a focus on performance and user experience.",
      "Ran chapter meetings and workshops, for the whole Web Guild.",
      "Drove the migration of the legacy frontend to Next.js.",
      "Built dev tools and improved our tech stack on a daily basis.",
    ],
    tags: ["Guild", "Leadership", "React", "Next.js", "TypeScript", "Jest", "Storybook"],
  },
  leboncoinDeveloper: {
    company: "leboncoin",
    logo: "/logos/leboncoin.jpg",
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
    logo: "/logos/matters.jpg",
    title: "Software Engineer",
    period: "Sep 2016 – Jul 2018",
    points: [
      "Built products with entrepreneurs and startups from around the world.",
      "Led the frontend of a chatbot experience used by thousands of people.",
      "Built the React website and ported it to mobile with Cordova.",
      "Set up CI/CD and functional end-to-end tests.",
    ],
    tags: ["React", "Redux", "Node.js", "Elasticsearch", "Cordova"],
  },
  edenbeat: {
    company: "EdenBeat",
    logo: "/logos/edenbeat.jpg",
    title: "Co-founder, developer",
    period: "Sep 2015 – Aug 2017",
    points: [
      "A free music app with the whole web as a catalog (through all of your services).",
      "Built the API with Node.js, MongoDB and Redis.",
      "Co-led the iOS app in React Native.",
    ],
    tags: ["Node.js", "MongoDB", "Redis", "React Native"],
  },
  grandLyon: {
    company: "Grand Lyon",
    logo: "/logos/grandlyon.jpg",
    title: "Software Manager",
    period: "Jul – Dec 2013",
    points: [
      "Media management service for the archive department of the Lyon metropolitan authority.",
      "Ran UNIX development and production servers, and wrote guides for non-technical staff.",
    ],
  },
} satisfies Record<string, Role>;

// New job? Add it to career first, then point this at it.
const currentJob = career.qonto;

export const profile = {
  name: "Thibaut Sabot",
  role: currentJob.title,
  location: "Paris",
  current: { company: currentJob.company, url: currentJob.url },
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
  },
  education: { school: "Epitech", degree: "Master's degree, software development" },
  certification: "Accessible websites (RGAA 4)",
  languages: ["French (native)", "English (full professional, TOEFL certified)"],
};

/** Talks and community work that are not jobs. Each logo is a file in public/logos. */
export const community = [
  {
    logo: "/logos/dotconferences.jpg",
    text: "Editorial board of dotConferences: helping to pick the speakers of the JavaScript conference.",
  },
  {
    logo: "/logos/welovespeed.jpg",
    text: "Speaker at WeLoveSpeed in 2024, on performance monitoring: what to measure and how, from our experience at leboncoin.",
    link: { text: "Watch the talk (in French)", url: "https://www.youtube.com/watch?v=wc--VhDhFwA" },
  },
];

export const about = [
  `I'm a French software engineer based in ${profile.location}, currently working as a ${profile.role} at ${profile.current.company}. I've been building for the web since ${profile.buildingSince}, with a particular interest in software architecture, web performance and developer tooling.`,
  "I spent eight years at leboncoin, where I grew from a frontend developer to leading the web division with more than 60 engineers. My work gradually shifted from solving messaging related tasks to shaping technical strategy, improving engineering practices and solving problems at the scale for the entire company.",
  "I'm naturally curious and rarely satisfied with simply knowing that something works. I enjoy figuring out what's happening beneath the surface (which sometimes turns simple questions into surprisingly deep rabbit holes 🙈).",
];

export const hobbies = {
  mechanisms: [
    "I love to learn and to understand new mechanisms. Lately I've been picking locks to see how they work. Have fun picking the one below.",
  ],
  reverseEngineering: [
    "Reverse engineering is an amazing way to learn. In the toolbox: LineageOS (a custom Android ROM), microG (open-source Google services), LSPosed (hooks apps and the system), mitmproxy (reads network traffic) and Frida (injects code into running apps). Sometimes understanding how something works is more satisfying than using it.",
  ],
  smartHome: [
    "My home is my test bench. Devices that were never meant to talk to each other, working together and staying local: Home Assistant, Zigbee, MQTT, ESP32, SmartThings. Current obsession: telling appliances apart from the whole house's electricity consumption (NILM).",
  ],
  games: [
    "I play a lot of games. Competitive ones first: Overwatch (where I reached Grandmaster), Valorant and League of Legends, plus a long run in WoW.",
    "When I'm not competing I like to build, optimize and get lost: Satisfactory, Horizon, Subnautica. And the odd game that plays with the idea of a game.",
  ],
  chess: [
    "I'm around 1300 on chess.com, so please don't ask me about the Sicilian 😂.",
    "I'm always up for a game or a puzzle, so feel free to challenge me.",
  ],
  piano: [
    "I'm learning the piano, and it's humbling: only practice and discipline make it work, you repeat it until your hands get it.",
    "For once, there's no debugger to tell me what went wrong.",
  ],
};

type Achievement = { title: string; text: string; icon: string; locked?: boolean };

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

export const mergedPullRequestsByRepo = {
  "vercel/next.js": 9,
  "jest-community/jest-extended": 1,
  "strophe/strophejs": 1,
  "istanbuljs/babel-plugin-istanbul": 1,
  "excalidraw/excalidraw": 1,
  "renke/import-sort": 1,
} satisfies Record<string, number>;

export const nextjsMergedPullRequests = mergedPullRequestsByRepo["vercel/next.js"];

type Project = {
  name: string;
  url: string;
  kind: string;
  blurb: string;
  stack: string[];
  /** shown when GitHub is unreachable */
  stars?: number;
  /** addons.mozilla.org slug */
  firefoxAddon?: string;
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

/** Repo URL of a project above, or my profile if it isn't one. */
export const getProjectUrl = (projectName: string) =>
  projects.find((project) => project.name === projectName)?.url ?? profile.links.github;

/** GitHub owners whose avatar is in public/logos/github (the others get a dot). */
export const githubOwnersWithLogo = new Set(["vercel", "jest-community", "strophe", "istanbuljs", "excalidraw"]);
