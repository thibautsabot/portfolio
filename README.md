# thibautsabot — portfolio

Personal site built with Next.js 15 (App Router) and React 19, no UI library. Deployed on Vercel from `main`.

The page is a set of developer tools:

- **Network** (`src/components/Trace.tsx`): the hero, a DevTools-style trace that annotates FCP and LCP on the page.
- **Git** (`src/components/home/WorkGraph.tsx`): the career as a `git log --graph`.
- **Hex** (`src/components/home/ProjectsHex.tsx`): side projects as a hex editor with a binary template.
- **Console** (`src/components/home/Console.tsx`): tabs about things I like, including a chess puzzle.
- **Vitals** (`src/components/Vitals.tsx`): the visitor's real Core Web Vitals in the footer.

Content lives in `src/content.ts`, blog posts in `content/*.mdx`.

```sh
npm install
npm run dev
```
