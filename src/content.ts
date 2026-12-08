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
      "Explore and integrate AI agents into engineering workflows to improve developer productivity and automate complex tasks.",
      "Contributing to architecture and engineering standards across teams.",
      "Identify systemic engineering challenges and turn them into shared tooling and scalable solutions.",
      "Support engineers through technical guidance, architectural discussions and mentoring.",
    ],
    tags: ["React", "TypeScript", "CI/CD", "AI Agents", "Vitest", "Storybook"],
  },
  leboncoinLead: {
    company: "leboncoin",
    logo: "/logos/leboncoin.jpg",
    url: "https://www.leboncoin.fr",
    title: "Lead Frontend Developer",
    period: "Jul 2019 – Sep 2026",
    points: [
      "Led the frontend web division of more than 60 developers, supporting a platform with 30 million monthly visitors.",
      "Shaped the frontend technical strategy and drove cross-team engineering initiatives.",
      "Identified recurring engineering pain points and built shared tooling to improve developer experience at scale.",
      "Drove web performance, from measurement and monitoring to optimization.",
      "Fostered knowledge sharing and technical alignment through guild meetings, workshops and mentoring.",
      "Initiated the modernization of the frontend architecture, including the migration to Next.js.",
    ],
    tags: ["Guild", "Leadership", "React", "Next.js", "Accessibility", "Jest", "Playwright"],
  },
  leboncoinDeveloper: {
    company: "leboncoin",
    logo: "/logos/leboncoin.jpg",
    url: "https://www.leboncoin.fr",
    title: "Frontend Developer",
    period: "Sep 2018 – Jun 2019",
    points: [
      "Part of the Contact feature team, split between Paris and Barcelona.",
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
      "A free music app with the whole web as its catalog, across all your streaming services.",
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
  buildingSince: 2010,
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
    text: "Editorial board of dotConferences: helping choose the speakers for the JavaScript conference.",
  },
  {
    logo: "/logos/welovespeed.jpg",
    text: "Speaker at WeLoveSpeed in 2024, on performance monitoring: what to measure and how, from our experience at leboncoin.",
    link: { text: "Watch the talk (in French)", url: "https://www.youtube.com/watch?v=wc--VhDhFwA" },
  },
];

export const about = [
  `I'm a French software engineer based in ${profile.location}, currently working as a ${profile.role} at ${profile.current.company}. I've been building for the web since ${profile.buildingSince}, with a particular interest in software architecture, web performance and developer tooling.`,
  "I spent eight years at leboncoin, where I grew from a frontend developer to leading the web division with more than 60 engineers. My work gradually shifted from solving messaging-related tasks to shaping technical strategy, improving engineering practices and solving problems at scale for the entire company.",
  "I'm naturally curious and rarely satisfied with simply knowing that something works. I enjoy figuring out what's happening beneath the surface (which sometimes turns simple questions into surprisingly deep rabbit holes 🙈).",
];

export const hobbies = {
  mechanisms: [
    "I love to learn and to understand how things work. Lately I've been picking locks to see how they work. Have fun unlocking the one below.",
  ],
  reverseEngineering: [
    "Reverse engineering is an amazing way to learn. In my toolbox: LineageOS (a custom Android ROM), microG (open-source Google services), LSPosed (hooks apps and the system), mitmproxy (reads network traffic) and Frida (injects code into running apps). For me, understanding how something works is often more satisfying than using it.",
  ],
  smartHome: [
    "My home is my test bench. Devices forgotten at the bottom of a drawer, working together and staying local: Home Assistant, Zigbee, MQTT, ESP32, SmartThings. Current obsession: telling appliances apart from the whole house's electricity consumption (NILM).",
  ],
  games: [
    "Depending on my mood, I'm either sweating in a competitive FPS or peacefully optimizing a virtual factory.",
    "Some of the best games I've played were the ones I expected nothing from.",
  ],
  chess: [
    "I'm around 1500 on chess.com, so please don't ask me about the Sicilian 😂",
    `I'm always up for a game or a puzzle, feel free to [challenge me.](${profile.links.chessCom})`,
  ],
  piano: [
    "I'm learning the piano, and it's humbling: only practice and discipline make it work. You repeat it until your hands get it.",
    "(I swear the dust on the piano is because of the vacuum cleaner).",
  ],
};

/** logo is a file in public/logos/games. */
type Achievement = { title: string; text: string; logo: string; locked?: boolean };

export const gameAchievements: Achievement[] = [
  {
    title: "Competitive nature",
    text: "When you pretend that buying a new keyboard will make you better. — Overwatch",
    logo: "/logos/games/overwatch.png",
  },
  {
    title: "Just one more build…",
    text: "Farming weeks to gain 1% more damage. — Path of Exile 2",
    logo: "/logos/games/path-of-exile-2.png",
    locked: true,
  },
  {
    title: "The factory must grow",
    text: "There's always something left to optimize. — Satisfactory",
    logo: "/logos/games/satisfactory.png",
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
      "Control lights, scenes and devices from an Elgato Stream Deck. OAuth flow, live device and automation status, installed by 5,000+ people worldwide.",
    stack: ["TypeScript", "Stream Deck SDK", "OAuth2"],
    stars: 66,
  },
  {
    name: "AURA",
    url: `https://github.com/${githubUsername}/android-unified-reverse-analyzer`,
    kind: "Reverse engineering",
    blurb:
      "Explore and inspect Unity IL2CPP Android apps while they run, by injecting Frida and walking the managed runtime.",
    stack: ["TypeScript", "Frida", "IL2CPP", "Ghidra", "Assembly"],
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
    name: "Reverse engineering a licensing system",
    url: `https://github.com/${githubUsername}/bypass-license-verification`,
    kind: "Write-up",
    blurb:
      "A technical exploration of an Adobe After Effects plugin's licensing mechanism, from decoding obfuscated scripts to analyzing network traffic.",
    stack: ["Reverse engineering"],
    stars: 26,
  },
];

/** Repo URL of a project above, or my profile if it isn't one. */
export const getProjectUrl = (projectName: string) =>
  projects.find((project) => project.name === projectName)?.url ?? profile.links.github;

/** GitHub owners whose avatar is in public/logos/github (the others get a dot). */
export const githubOwnersWithLogo = new Set(["vercel", "jest-community", "strophe", "istanbuljs", "excalidraw"]);
