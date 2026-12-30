import type { Picture } from "@/components/demo/today";

/** The phone on the page, or the whole screen when it is opened on a real one. Pictures are cropped to cover it. */
export const SIZES = "(min-width: 48rem) and (min-height: 37.5rem) 420px, max(100vw, 57vh)";

export const srcOf = (p: Picture) => `${p.src}-1440.webp`;
export const srcSetOf = (p: Picture) => `${p.src}-900.webp 900w, ${p.src}-1440.webp 1440w`;

/** Held on to, so the browser never has to ask for them again. */
const kept = new Map<string, Promise<void>>();

const attempt = (p: Picture) =>
  new Promise<void>((resolve, reject) => {
    const img = new Image();
    const stalled = setTimeout(() => {
      reject(new Error("stalled"));
      img.srcset = "";
      img.src = "";
    }, 20000);
    img.sizes = SIZES;
    img.srcset = srcSetOf(p);
    img.src = srcOf(p);
    img
      .decode()
      .then(() => {
        loaded.push(img);
        resolve();
      }, reject)
      .finally(() => clearTimeout(stalled));
  });

const loaded: HTMLImageElement[] = [];

async function persist(p: Picture) {
  for (let wait = 400; ; wait = Math.min(wait * 2, 8000)) {
    try {
      return await attempt(p);
    } catch {
      await new Promise((r) => setTimeout(r, wait));
    }
  }
}

/** Downloads and decodes a picture, trying again until it arrives. */
export function loadPicture(p: Picture) {
  if (!kept.has(p.src)) kept.set(p.src, persist(p));
  return kept.get(p.src)!;
}
