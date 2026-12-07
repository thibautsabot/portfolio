# thibautsabot — portfolio

Personal site built with Next.js 16 (App Router) and React 19, no UI library. Deployed on Vercel from `main`.

The page is a set of developer tools:

- **Network** (`src/components/NetworkPanel.tsx`, next to the server-rendered `Hero.tsx`): a DevTools-style trace of how I got here.
- **Git** (`src/components/home/WorkGraph.tsx`): the career as a `git log --graph`.
- **Hex** (`src/components/home/ProjectsHex.tsx`): side projects as a hex editor with a binary template.
- **Console** (`src/components/home/Console.tsx`): tabs about things I like. The chess puzzle is the first tab and is part of the page; the lockpick, the Frida demo, the lights and the piano load on demand.
- **Vitals** (`src/components/Vitals.tsx`): the visitor's real Core Web Vitals in the footer.

Content lives in `src/content.ts`, blog posts in `content/*.mdx`.

Share images are generated (`opengraph-image.tsx`, one for the site and one per post).

Theme: follows the system, with a toggle (`ThemeToggle.tsx`) that saves the choice. There is also a print stylesheet at the end of `globals.css`.

```sh
npm install
npm run dev
npm run lint
npm run typecheck
```

Linting is [oxlint](https://oxc.rs). 
Type errors are `tsc`'s job (TypeScript 7). 
GitHub Actions (`.github/workflows/ci.yml`) runs lint, typecheck and build on every push and pull request.
