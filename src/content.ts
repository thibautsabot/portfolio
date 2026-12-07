// Everything personal on the site lives here. Edit this file to update the content.

export const profile = {
  name: "Thibaut Sabot",
  role: "Staff Front-End Engineer",
  location: "Paris",
  current: { company: "Qonto", url: "https://qonto.com" },
  pitch:
    "I build large React and Next.js frontends, keep them fast, and help the teams that work on them ship with confidence.",
  links: {
    github: "https://github.com/thibautsabot",
    linkedin: "https://www.linkedin.com/in/thibaut-sabot-2a133788/",
    x: "https://x.com/thibautsabot",
  },
  education: { school: "Epitech", degree: "Master's degree, software development", period: "2012 – 2017" },
  certification: "Accessible websites (RGAA 4)",
  languages: ["French (native)", "English (full professional)"],
};

export const about = [
  "I have been building for the web since 2013. I like the unglamorous parts of frontend work: architecture, build tooling, lint rules, CI, performance budgets. The things that keep a codebase pleasant when dozens of developers work in it every day.",
  "For eight years at leboncoin, one of France's ten most visited websites, I went from frontend developer to leading the web division of more than 60 developers, and drove the migration of the legacy frontend to Next.js. Today I'm a Staff Front-End Engineer at Qonto, working on credit and banking products.",
  "Outside work I take things apart. Unity games at runtime with Frida, Android binary formats, license checks. And I build small tools for my own life, like a Stream Deck plugin that runs my smart home.",
];

export type Role = {
  company: string;
  url?: string;
  title: string;
  /** ISO-ish year-month, used for ordering and timelines. */
  start: string;
  end: string | null;
  period: string;
  points: string[];
  tags?: string[];
};

export const career: Role[] = [
  {
    company: "Qonto",
    url: "https://qonto.com",
    title: "Staff Front-End Engineer",
    start: "2026-09",
    end: null,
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
    start: "2019-07",
    end: "2026-10",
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
    start: "2018-09",
    end: "2019-06",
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
    start: "2016-09",
    end: "2018-07",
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
    start: "2015-09",
    end: "2017-08",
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
    start: "2013-07",
    end: "2013-12",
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
  stars?: number;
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
    name: "android-axml-parser",
    url: "https://github.com/thibautsabot/android-axml-parser",
    kind: "Library",
    blurb: "Read Android's binary XML format (AndroidManifest.xml inside an APK) from Node.js, no Java toolchain needed.",
    stack: ["TypeScript", "Node.js"],
  },
  {
    name: "Bypassing a license check",
    url: "https://github.com/thibautsabot/bypass-license-verification",
    kind: "Write-up",
    blurb: "How I found and patched the license verification of an After Effects plugin, step by step.",
    stack: ["Reverse engineering"],
    stars: 26,
  },
  {
    name: "Random Chore Notification",
    url: "https://github.com/thibautsabot/Random-Chore-Notification",
    kind: "Android app",
    blurb: "Nags you at random times to do one small chore. Works better than a todo list.",
    stack: ["Kotlin", "Android"],
  },
];
