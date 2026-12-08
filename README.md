# thibautsabot — portfolio

Personal site built with Next.js 16 (App Router) and React 19, no UI library. Deployed on Vercel from `main`.

The page is a set of developer tools:

- **Network** (`src/components/NetworkPanel.tsx`, next to the server-rendered `Hero.tsx`): a DevTools-style trace of how I got here.
- **Git** (`src/components/home/WorkGraph.tsx`): the career as a `git log --graph`.
- **Hex** (`src/components/home/ProjectsHex.tsx`): side projects as a hex editor with a binary template.
- **Console** (`src/components/home/Console.tsx`): tabs about things I like. The chess puzzle is the first tab and is part of the page; the lockpick, the Frida demo, the lights and the piano load on demand.
- **Vitals** (`src/components/Vitals.tsx`): the Web Vitals of the visitor's own page load in the footer: LCP, INP and CLS, plus FCP and TTFB, measured with Google's [`web-vitals`](https://github.com/GoogleChrome/web-vitals).

Content lives in `src/content.ts`, blog posts in `content/*.mdx`.

Share images are generated (`opengraph-image.tsx`, one for the site and one per post).

Theme: follows the system, with a toggle (`ThemeToggle.tsx`) that saves the choice.

Styles: every component has a CSS module next to it, print rules included. `src/app/globals.css` only holds the reset and the base element styles. The Console demos share `consoleLine.module.css`, and the Git, Hex and Console windows share `toolWindow.module.css`.

Every colour, space, size and duration is a token in `src/app/tokens.css`. The few colours needed outside CSS (the theme-color meta tag and the share images) are repeated in `src/lib/theme.ts`.

Needs Node 24 (`.nvmrc`).

```sh
npm install
npm run dev
npm run build
npm run lint
npm run typecheck
npm test
npm run format
```

- Linting: [oxlint](https://oxc.rs) (`.oxlintrc.json`).
- Formatting: [oxfmt](https://oxc.rs/docs/guide/usage/formatter), 120 columns (`.oxfmtrc.json`). The version is pinned, because a new release can change the output.
- Types: `tsc` (TypeScript 7).
- Tests: `node --test` runs the `*.test.ts` files next to the code. Node 24 strips the types itself, so there is no test framework to install.
- CI: GitHub Actions (`.github/workflows/ci.yml`) runs the format check, lint, typecheck, tests and build on every pull request and every push to `main`. Lint warnings fail it too.
