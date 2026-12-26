# whoa landing page

The waitlist page for whoa. Next.js, Tailwind, shadcn/ui, Motion, and a WebGL eye.

```bash
npm ci
npm run dev      # http://localhost:3000
npm run build && npm start
```

The font, Clash Display, isn't in this repository. The first `npm run dev` or `npm run build` downloads it from [Fontshare](https://www.fontshare.com/fonts/clash-display) into `app/fonts/`, so that run needs internet access. Use these commands rather than `next build` directly, including on your host.

## Wire the waitlist

Replace the body of `joinWaitlist` in `lib/join-waitlist.ts`. Both forms use it. Until then **no email is sent or saved**, even though the page shows "You're on the list."

Resolve to show the success state, or throw to show the error state.

## Where things are

| | |
|---|---|
| `app/page.tsx` | Section order and copy |
| `components/experience.tsx` | Intro, hero and the eye behind the page |
| `lib/intro-lock.ts` | Holds the page still while the intro plays |
| `components/roll.tsx`, `components/film.tsx` | Roll of fame, then tonight's film. Both use the photos in `lib/fame.ts` |
| `lib/eye-engine.ts`, `lib/eye-shaders.ts` | The WebGL eye |
| `app/globals.css` | Colours, type and section styles |
| `lib/credits.ts` | Photo credits shown on `/credits` |
| `scripts/fetch-font.mjs` | Downloads Clash Display when it's missing |
| `scripts/prepare-assets.py` | Rebuilds the images from the reel's photos |

## Rights

- 17 of the 24 photos are CC BY 2.0 and need credit. Keep the "Photo credits" link, and update `lib/credits.ts` when you change a photo.
- Clash Display is under the ITF Free Font License (`app/fonts/ClashDisplay-FFL.txt`). You can self-host it on the site, but not modify it or share it through a repository. Git ignores font files for that reason, so don't force-add one.
