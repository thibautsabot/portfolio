# thibautsabot — portfolio

Personal site built with Next.js 16 (App Router) and React 19, no UI library. Deployed on Vercel from `main`.

The page is a set of developer tools:

- **Network** (`src/components/NetworkPanel.tsx`, next to the server-rendered `Hero.tsx`): a DevTools-style trace of how I got here. The waterfall is CSS animation; only the counters are written from JS.
- **Git** (`src/components/home/WorkGraph.tsx`): the career as a `git log --graph`.
- **Hex** (`src/components/home/ProjectsHex.tsx`): side projects as a hex editor with a binary template.
- **Console** (`src/components/home/Console.tsx`): tabs about things I like. The chess puzzle and the lights load on demand (`ConsoleExtras.tsx`).
- **Vitals** (`src/components/Vitals.tsx`): the visitor's real Core Web Vitals in the footer.

Content lives in `src/content.ts`, blog posts in `content/*.mdx`.

SEO: `robots.ts`, `sitemap.ts`, `/feed.xml` (RSS), generated share images (`opengraph-image.tsx`, one for the site and one per post), and JSON-LD for the person and for each post. The canonical origin comes from `VERCEL_PROJECT_PRODUCTION_URL` (see `src/lib/site.ts`).

Theme: follows the system, with a toggle (`ThemeToggle.tsx`) that saves the choice. There is also a print stylesheet at the end of `globals.css`.

```sh
npm install
npm run dev
npm run lint
npm run typecheck
```

Linting is [oxlint](https://oxc.rs) (`.oxlintrc.json`): the React, React hooks, jsx-a11y and Next.js rule sets, no ESLint or `typescript-eslint` needed. Type errors are `tsc`'s job.

TypeScript 7 runs side by side with the 6.0 API: `tsc` (the `typecheck` script) is TypeScript 7, while `typescript` itself is aliased to `@typescript/typescript6`, because TypeScript 7 ships no JS API yet and Next.js still imports one for its build-time type check. Drop the alias once Next.js supports TypeScript 7.1.
