# whoa landing page

The waitlist page for whoa. Next.js, Tailwind, shadcn/ui, Motion, and a WebGL eye.

```bash
npm ci
npm run dev      # http://localhost:3000
npm run build && npm start
```

The font, Clash Display, isn't in this repository. The first `npm run dev` or `npm run build` downloads it from [Fontshare](https://www.fontshare.com/fonts/clash-display) into `app/fonts/`, so that run needs internet access. Use these commands rather than `next build` directly, including on your host.

## Waitlist

Both forms save to a Google Sheet through a Google Apps Script web app. Copy the example file, then fill in both values:

```bash
cp .env.example .env.local
```

| | |
|---|---|
| `WAITLIST_URL` | The web app's URL, ending in `/exec` |
| `WAITLIST_SECRET` | The same secret as in the script |

Set the same two variables on your host. Git ignores `.env.local`, so keep the real values there and never in `.env.example`.

`lib/join-waitlist.ts` sends the signup from the server, so neither value reaches the browser. The script gets `{ email, secret }` as JSON and must answer `{ "ok": true }`. For any other answer, or none within 20 seconds, the form shows an error and the reason goes to the server log.

Deploy the script with access set to **Anyone**. After changing it, publish a new version of the same deployment so the URL stays the same.

The page now needs a Node.js server or a host that runs Next.js, not a static export.

## Where things are

| | |
|---|---|
| `app/page.tsx` | Section order and copy |
| `components/experience.tsx` | Intro, hero and the eye behind the page |
| `lib/intro-lock.ts` | Holds the page still while the intro plays |
| `components/try-day.tsx` | The playable day: in a phone on large screens, full screen on small ones |
| `components/demo/` | The day itself: an opening (`fact.tsx`, `hello.tsx`, `squares.tsx` or `ball.tsx`), then its cards. Each day is one file in `days/`, with its media in `public/<day>/` (`share.jpg` is its share image). To add one: write that file with its `date`, list it in `days/index.ts` and copy a small `app/<day>/page.tsx`. Each day opens by itself at midnight on its date, by the visitor’s own clock (`lib/today.ts`). Before that its page says when it opens, and once there’s no day for the date the newest one stays up as “the latest”. To look at a day early, add `?preview=1`, or `?preview=2027-01-01` to see the site as on that date. `/explore` lists them all. The poll’s percentages are an example, labelled as one, until there are real votes. What someone writes on a discussion card stays in the page, and only the question can be shared. Nothing in it is saved or sent |
| `components/play/big-button.tsx` | The big button. Its nine surprises are listed at the top, each in its own file beside it |
| `components/play/` | Also the Moon, the sound, the dive and the line you add. `sketch.tsx` runs every canvas, only while it's on screen |
| `lib/eye-engine.ts`, `lib/eye-shaders.ts` | The WebGL eye |
| `app/globals.css` | Colours, type and section styles |
| `lib/join-waitlist.ts` | Sends a signup to the sheet |
| `lib/credits.ts` | Credits and fact sources shown on `/credits`. Add a source with every new claim |
| `scripts/fetch-font.mjs` | Downloads Clash Display when it's missing |
| `scripts/prepare-assets.py` | Rebuilds the eye's tiles and the media in `public/play/` |

## Rights

- Almost everything shown is public domain, CC0 or under the Pexels licence, none of which needs credit. The exception is `public/skyline/shibam-*.webp`: CC BY-SA 3.0, so keep the credit on its card and on `/credits`, and share any edited version under the same licence. Update `lib/credits.ts` when you change something, and check its licence allows the file in a public repository.
- Clash Display is under the ITF Free Font License (`app/fonts/ClashDisplay-FFL.txt`). You can self-host it on the site, but not modify it or share it through a repository. Git ignores font files for that reason, so don't force-add one.
