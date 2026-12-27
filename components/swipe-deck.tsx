"use client";

import Image from "next/image";
import { X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { Button } from "@/components/ui/button";
import { eyeBus } from "@/lib/eye-bus";

const PHOTOS = [
  { src: "crossing", alt: "Apartment blocks reflected in a flooded crossing" },
  { src: "yellow", alt: "A yellow house reflected in a puddle" },
  { src: "sunsetm", alt: "A sunset in a car's wing mirror" },
  { src: "cyclist", alt: "A cyclist reflected in water" },
  { src: "terrace", alt: "A white terrace reflected in a long puddle" },
  { src: "bauble", alt: "Palm trees reflected in a glass bauble" },
  { src: "slab", alt: "Trees reflected in a puddle on the pavement" },
];

type Way = 1 | -1;

type CardProps = {
  id: number;
  depth: number;
  order: Way | null;
  /** The card has started leaving, so the next one can come up. */
  onGone: (id: number) => void;
  /** The card has finished leaving. */
  onOut: (id: number) => void;
};

function Card({ id, depth, order, onGone, onOut }: CardProps) {
  const photo = PHOTOS[id % PHOTOS.length];
  const card = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-320, 320], still ? [0, 0] : [-11, 11]);
  const shown = useTransform(x, [10, 45], [0, 1]);
  const face = useRef<HTMLDivElement>(null);
  const badge = useRef<HTMLSpanElement>(null);
  const leaving = useRef(false);

  // Both ways share one distance, one duration and one fade, so a pass leaves exactly like a whoa.
  // It runs on the compositor, so nothing else the page is doing can make it stutter.
  const leave = useCallback(
    async (way: Way, speed = 0) => {
      if (leaving.current) return;
      leaving.current = true;
      x.stop();
      const el = face.current!;
      const rest = card.current!.parentElement!.getBoundingClientRect();
      const far = Math.max(rest.right, innerWidth - rest.left) + rest.width * 0.15 - Math.abs(x.get());
      const slowest = 320 + far * 0.24;
      const duration = still ? 300 : speed ? Math.max(260, Math.min(slowest, (far / speed) * 1500)) : slowest + 60;
      // sets off at the speed of the finger, and gathers speed when there wasn't one
      const pace = Math.min(3.2, Math.max(0.5, (speed * duration) / 1000 / far));
      const easing = `cubic-bezier(0.3, ${0.3 * pace}, 0.7, 0.9)`;

      eyeBus.current?.rest(duration);
      if (way > 0) {
        eyeBus.current?.ripple(rest.left + rest.width / 2, rest.top + rest.height / 2);
        badge.current!.animate({ opacity: 1 }, { duration: 90, fill: "forwards" });
      }
      if (!still) {
        const turn = way * 11 - rotate.get();
        el.animate({ transform: ["none", `translateX(${way * far}px) rotate(${turn}deg)`] }, { duration, easing, fill: "forwards" });
      }
      const fade = el.animate({ opacity: [1, 0] }, { duration: duration * (still ? 1 : 0.65), delay: still ? 0 : duration * 0.3, fill: "forwards" });
      onGone(id);
      await fade.finished;
      onOut(id);
    },
    [id, onGone, onOut, rotate, still, x],
  );

  useEffect(() => {
    if (order) leave(order);
  }, [order, leave]);

  return (
    <motion.div
      ref={card}
      className="deck-card"
      style={{ x, rotate, zIndex: 10 - depth }}
      initial={{ opacity: 0, scale: 0.86, y: 44 }}
      animate={{ opacity: depth > 2 ? 0 : 1, scale: 1 - Math.max(0, depth) * 0.055, y: Math.max(0, depth) * 22 }}
      transition={{ type: "spring", stiffness: 380, damping: 36 }}
      drag={depth === 0 ? "x" : false}
      dragSnapToOrigin
      dragElastic={1}
      dragConstraints={{ left: 0, right: 0 }}
      dragTransition={{ bounceStiffness: 320, bounceDamping: 28 }}
      onDrag={() => eyeBus.current?.rest(120)}
      onDragEnd={(_, { offset, velocity }) => {
        const far = Math.abs(offset.x) > card.current!.offsetWidth * 0.3;
        const fast = Math.abs(velocity.x) > 220 && Math.abs(offset.x) > 30 && offset.x * velocity.x > 0;
        if (far || fast) leave(offset.x > 0 ? 1 : -1, Math.abs(velocity.x));
      }}
    >
      <div ref={face} className="deck-face">
        <Image src={`/photos/${photo.src}.webp`} alt={depth === 0 ? photo.alt : ""} fill sizes="380px" loading="eager" fetchPriority="low" draggable={false} />
        <motion.span ref={badge} aria-hidden className="deck-badge glass" style={{ opacity: shown }}>
          whoa
        </motion.span>
      </div>
    </motion.div>
  );
}

export function SwipeDeck() {
  const [first, setFirst] = useState(0);
  const [leaving, setLeaving] = useState<number[]>([]);
  const [order, setOrder] = useState<{ way: Way; id: number } | null>(null);

  const onGone = useCallback((id: number) => {
    setLeaving((l) => [...l, id]);
    setFirst(id + 1);
  }, []);
  const onOut = useCallback((id: number) => setLeaving((l) => l.filter((n) => n !== id)), []);

  const ids = [...leaving, first, first + 1, first + 2, first + 3];

  return (
    <div className="deck" data-quiet>
      <div className="deck-stack">
        {ids.map((id) => (
          <Card key={id} id={id} depth={id - first} order={order?.id === id ? order.way : null} onGone={onGone} onOut={onOut} />
        ))}
      </div>
      <div className="flex items-center justify-center gap-3">
        <Button variant="glass" className="size-18" aria-label="Pass" onClick={() => setOrder({ way: -1, id: first })}>
          <X className="size-8" strokeWidth={1.5} />
        </Button>
        <Button variant="cream" className="h-18 px-10 pb-0.5 text-2xl font-semibold" onClick={() => setOrder({ way: 1, id: first })}>
          whoa
        </Button>
      </div>
    </div>
  );
}
