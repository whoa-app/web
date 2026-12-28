const kept = new Map<string, Promise<void>>();

const attempt = (src: string) =>
  new Promise<void>((resolve, reject) => {
    const img = new Image();
    // give up on a stalled connection and ask again
    const stalled = setTimeout(() => {
      reject(new Error("stalled"));
      img.src = "";
    }, 20000);
    img.src = src;
    img
      .decode()
      .then(() => {
        loaded.push(img);
        resolve();
      }, reject)
      .finally(() => clearTimeout(stalled));
  });

/** Held on to, so the browser can show them again without asking the network. */
const loaded: HTMLImageElement[] = [];

async function persist(src: string) {
  for (let wait = 400; ; wait = Math.min(wait * 2, 8000)) {
    try {
      return await attempt(src);
    } catch {
      await new Promise((r) => setTimeout(r, wait));
    }
  }
}

/** Downloads and decodes a photo, trying again until it arrives. */
export function loadPhoto(src: string) {
  if (!kept.has(src)) kept.set(src, persist(src));
  return kept.get(src)!;
}
