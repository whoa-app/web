/** Makes eyes follow the pointer, or the middle of the screen while scrolling on touch. One loop for all of them. */
type Gaze = { el: HTMLElement; box: HTMLElement; range: number; x: number; y: number; tx: number; ty: number; seen: boolean };

const eyes = new Set<Gaze>();
let raf = 0;
let last = 0;
let at: [number, number] | null = null;
let observer: IntersectionObserver | null = null;

function tick(now: number) {
  const dt = Math.min(0.05, (now - last) / 1000 || 1 / 60);
  last = now;
  const target = at ?? [innerWidth / 2, innerHeight / 2];
  const live = [...eyes].filter((e) => e.seen);
  for (const e of live) {
    const r = e.box.getBoundingClientRect();
    const dx = target[0] - (r.left + r.width / 2);
    const dy = target[1] - (r.top + r.height / 2);
    const d = Math.hypot(dx, dy) || 1;
    const reach = (e.range * r.width * d) / (d + r.width * 0.8);
    e.tx = (dx / d) * reach;
    e.ty = (dy / d) * reach;
  }
  let moving = false;
  const k = 1 - Math.exp(-dt * 9);
  for (const e of live) {
    e.x += (e.tx - e.x) * k;
    e.y += (e.ty - e.y) * k;
    if (Math.abs(e.tx - e.x) + Math.abs(e.ty - e.y) > 0.05) moving = true;
    e.el.style.transform = `translate3d(${e.x.toFixed(2)}px,${e.y.toFixed(2)}px,0)`;
  }
  raf = moving ? requestAnimationFrame(tick) : 0;
}

function wake() {
  if (raf) return;
  last = performance.now();
  raf = requestAnimationFrame(tick);
}

const onPointer = (e: PointerEvent) => {
  at = e.pointerType === "mouse" ? [e.clientX, e.clientY] : null;
  wake();
};

export function follow(box: HTMLElement, el: HTMLElement, range: number) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  if (!eyes.size) {
    addEventListener("pointermove", onPointer, { passive: true });
    addEventListener("scroll", wake, { passive: true });
    observer = new IntersectionObserver((entries) => {
      for (const n of entries) for (const e of eyes) if (e.box === n.target) e.seen = n.isIntersecting;
      wake();
    });
  }
  const gaze: Gaze = { el, box, range, x: 0, y: 0, tx: 0, ty: 0, seen: false };
  eyes.add(gaze);
  observer!.observe(box);
  return () => {
    eyes.delete(gaze);
    observer?.unobserve(box);
    if (eyes.size) return;
    removeEventListener("pointermove", onPointer);
    removeEventListener("scroll", wake);
    observer?.disconnect();
    cancelAnimationFrame(raf);
    raf = 0;
  };
}
