"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

/** Shows between the two forms, when neither is on screen. */
export function SiteHeader() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const seen = new Map<Element, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) seen.set(e.target, e.isIntersecting);
        setShow(![...seen.values()].some(Boolean));
      },
      { rootMargin: "0px 0px -35% 0px" },
    );
    document.querySelectorAll(".hero, #join, .foot").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const join = () => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const section = document.getElementById("join")!;
    section.querySelector<HTMLInputElement>("input")?.focus({ preventScroll: true });
    section.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
  };

  return (
    <header className="site-header" data-show={show || undefined} inert={!show}>
      <a href="#top" className="-m-3 p-3 text-xl leading-none font-semibold">
        whoa
      </a>
      <Button variant="glass" size="xl" className="h-11" onClick={join}>
        Join the waitlist
      </Button>
    </header>
  );
}
