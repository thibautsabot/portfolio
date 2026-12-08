# thibautsabot.io

My personal site. Next.js 16 with the App Router, deployed on Vercel from `main`.

The home page is made of fake dev tools: a network panel, a git log of my career, a hex dump of my side projects
and a console with a few demos (chess, lockpicking, Frida, smart home lights, a piano). Only the chess tab ships with
the page, the others load when you open them.

Most of the text is in `src/content.ts` and the posts are in `content/`. Design tokens are in `src/app/tokens.css`.

```sh
nvm use
npm install
npm run dev
```

`npm test` runs the unit tests with `node --test`. CI also runs oxfmt, oxlint, tsc and a build.
