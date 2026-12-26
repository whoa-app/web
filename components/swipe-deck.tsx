"use client";

import Image from "next/image";
import { X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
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
/** Seconds a card takes to leave. */
const LEAVE = 1;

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
  const fade = useMotionValue(1);
  /** Space between the resting card and the right edge of the screen. */
  const room = useRef(0);
  const tag = useRef<HTMLSpanElement>(null);
  const badge = useTransform(x, [18, 95], [0, 1]);
  // stays in the top right of whatever part of the photo is still on screen
  const badgeX = useTransform(x, (v) => {
    const most = tag.current ? card.current!.offsetWidth - tag.current.offsetWidth - 40 : 0;
    return -Math.min(most, Math.max(0, v - room.current));
  });
  const badgeScale = useTransform(x, [18, 95], [0.82, 1]);
  const leaving = useRef(false);

  const measure = () => {
    const rest = card.current!.parentElement!.getBoundingClientRect();
    room.current = innerWidth - rest.right;
    return rest;
  };

  // Both ways share one distance, one duration and one fade, so a pass leaves exactly like a whoa.
  const leave = useCallback(
    async (way: Way, speed?: number) => {
      if (leaving.current) return;
      leaving.current = true;
      const rest = measure();
      if (way > 0) eyeBus.current?.ripple(rest.left + rest.width / 2, rest.top + rest.height / 2);
      // a button press pauses first, so you see what it did
      if (speed === undefined) await animate(x, way * 104, { duration: 0.26, ease: [0.23, 1, 0.32, 1] });
      onGone(id);
      if (still) await animate(fade, 0, { duration: 0.3, ease: "linear" });
      else {
        const far = Math.max(rest.right, innerWidth - rest.left) + rest.width * 0.15;
        animate(fade, 0, { duration: LEAVE * 0.65, delay: LEAVE * 0.2, ease: "linear" });
        // sets off at the speed of the finger, with a slow start when there wasn't one
        const pace = Math.min(2.2, Math.max(0.35, ((speed ?? 0) * LEAVE) / far));
        await animate(x, way * far, { duration: LEAVE, ease: [0.42, 0.42 * pace, 0.6, 1] });
      }
      onOut(id);
    },
    [fade, id, onGone, onOut, still, x],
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
      transition={{ type: "spring", stiffness: 260, damping: 30 }}
      drag={depth === 0 ? "x" : false}
      dragSnapToOrigin
      dragElastic={1}
      dragConstraints={{ left: 0, right: 0 }}
      dragTransition={{ bounceStiffness: 320, bounceDamping: 28 }}
      onDragStart={measure}
      onDragEnd={(_, { offset, velocity }) => {
        const far = Math.abs(offset.x) > card.current!.offsetWidth * 0.3;
        const fast = Math.abs(velocity.x) > 220 && Math.abs(offset.x) > 30 && offset.x * velocity.x > 0;
        if (far || fast) leave(offset.x > 0 ? 1 : -1, Math.abs(velocity.x));
      }}
    >
      <motion.div className="deck-face" style={{ opacity: fade }}>
        <Image src={`/photos/${photo.src}.webp`} alt={depth === 0 ? photo.alt : ""} fill sizes="380px" loading="eager" fetchPriority="low" draggable={false} />
        <motion.span ref={tag} aria-hidden className="deck-badge glass" style={{ x: badgeX, opacity: badge, scale: badgeScale }}>
          whoa
        </motion.span>
      </motion.div>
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
