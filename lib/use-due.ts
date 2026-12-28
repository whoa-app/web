import { useEffect, useState, type RefObject } from "react";

let settle = () => {};

/** The swipe deck has its photos, so the ones further down the page can have the network. */
const deckLoaded = new Promise<void>((resolve) => (settle = resolve));
export const markDeckLoaded = () => settle();

/** Whether a section below the deck should load its photos: after the deck's, or once it's nearly in view. */
export function useDue(section: RefObject<HTMLElement | null>) {
  const [due, setDue] = useState(false);

  useEffect(() => {
    let live = true;
    const start = () => live && setDue(true);
    const near = new IntersectionObserver(([e]) => e.isIntersecting && start(), { rootMargin: "25% 0px" });
    near.observe(section.current!);
    deckLoaded.then(start);
    return () => {
      live = false;
      near.disconnect();
    };
  }, [section]);

  return due;
}
