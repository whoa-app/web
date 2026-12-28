"use client";

import Image from "next/image";
import { X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { Button } from "@/components/ui/button";
import { eyeBus, eyeLoaded } from "@/lib/eye-bus";
import { loadPhoto } from "@/lib/load-photo";
import { markDeckLoaded } from "@/lib/use-due";

/** `tiny` is a small blurred preview, for when a card is seen before its photo can be downloaded. */
const PHOTOS = [
  { src: "crossing", alt: "Apartment blocks reflected in a flooded crossing", tiny: "UklGRuwBAABXRUJQVlA4IOABAADQCgCdASogADkAPh0OhUIhBIGSBABxLOATplCQfJAdesUD26uzOPy8TXGiDYcGA7WQyr8USZd8qb+Y5MgtobwTdCG72p+SJyCCHPCKLagCt46ev9q18YA1roQdtT0VAAD+/6v6fvzz+NwgUnwUq8VR8Gvo4SlsntyDI49xp46SBoyOIW85MqO4Jq3a0DLf4HLzs+yu9PnaO7NRCIlz8EcsxPyKlDBshVJD8HJBb6ZBi5O0g41jLT5rNiwrJfpPkWpuQhP+8XeHjY1l9khf1iH7k9mZJHsgqNNxGU61A+bwandObDSByTuXD3bx6QRt+GZe09WsO6lQU3F9ieCUlfuEO84hpydOAmt0zDZvVagTXhYJazSf0IV6uRAr8QJheGarcqivsgTtAi38orw+Pgk/0AvLdXJv31STBlam9z/lavxjWqnohmiikQsHmKfWTMwzb2T0an05Z9iy8HWluLEY2wLLQGwyioghF/ew9USBXIkutxeDeS9Suy6jKtCxqskdTrt1e2QgXrkQmtOs/mtQW13zKuOsgtQSOjtNtLPKByc41KrZpXjxND1tfZj5mVXx2bgGcHwLkSlIOS+exwCrW6Tp6Frm4Sl9vj0Tx6UZ8xoZUH5pFMGeqy84UnLAAAA=" },
  { src: "yellow", alt: "A yellow house reflected in a puddle", tiny: "UklGRqoBAABXRUJQVlA4IJ4BAABwCgCdASogACwAPh0MhEGhBgKrVQQAcSyAE6ZQj1b2Pi+uDXwrq7kPC60LN7JtdP8GfBn6LP44gCtZNPm1rflOKGzaf9fKmq66fzi1eqHqVgkkq+qJRiWcdbbPGAD+/cc+hHeeN46nzGYmCUi35SOarXUnB83UPUJxh226B8wQzOWwEJi7bhu4P1JfLH8jXfcVV2f6ziE2/HvRPXP6DTh6AiWEe6/0w4RtHHCApLU7XzngKtaRxa2dcN5mgk+FEXkfiQ2Kcn+qKVaFp9AYbP/SFOsjS/6qgg3F/hUlEcDm6SBr1b2SLdkRPmq00HjcjSHDnNus8m2mGiH1g3s3/w6LG2rYzm1lJg6MrHOEUrdvR6b7Xwj6PyyR15GmaAdaAIkaMVXN7gp57naViW1CYU9ypN8V0syNrg9v9GykV6+vX3vG/DDaqv9dbMLqemQlSU+M1Uyy/UniZQBwj0yBm3zymOn+ehxmrS7hZeK5scynjMpaIir2sHOXpePZRErC6vvZqIwpLVaX8GFjnomEQfubPvSL7HtFe3FpZbK4AAA=" },
  { src: "sunsetm", alt: "A sunset in a car's wing mirror", tiny: "UklGRqoBAABXRUJQVlA4IJ4BAABwCgCdASogADkAPh0IgkEhBv9UBABxKAJ0yhILPrnG385wCnAjenrO/ICZRkAz1LJOj0EjWiYso3AoclWZn1TMiXH51pv76VCJPVU3AtOfa5j6jFuBETIA1nUoAAD+/y8M77+sjeNexbo9xNi5x9xH4P8Lj0IacG74ZDRqVtaC0DwNC8SlC851MRrXZ8dzh79UoNu716BfEPHSxhsDpQm7MNmnbtvSLpt03mdNvFpj+1t+RM7bNbIicMSsKHFkvfu8IyDkhhKPORdE8saI73htHDbN5iBezvSy5RCoXoBX81NAYyZoXbOUKpa400RLUB/LImglMbc3NhMmO/LbX3+ymFJMHKOfzwR3PT2tcNVIefEzt++MRjfflwV/y7rkg51cSr5q8PHQ3Gwr6g6qi9y2XPkX2FECvInWedTxtJhozzFrisWy4v90Jvhg6i/bsaPkANddEns38JqYTAPZ6DwGWm7ukOuZvOr0PYn2ajPQxNVB/CLX25yVfT0iIZp07RNpRMduORBIdJzQVNXHYFiCdlpseGRqRj099MwAAAA=" },
  { src: "cyclist", alt: "A cyclist reflected in water", tiny: "UklGRnoBAABXRUJQVlA4IG4BAAAQCQCdASogACwAPh0MhUGhBK2ZBABxKAJ0yhHw8gSsNMQLh7tMxyzj8FpP8PRAkaKImqgTW69Kd3yIdXzEFlBniBeYXcMIJu/AoKsohvATA6AA/v/+PkJYtnnC/bhM4V5flZJ4wfFsGbyHeb+cvvkvyGOyGSrnFMS3liifDI9G+ba9Mo/jXlb8Vrv+Fj6gRL7kT5pKD1flAKFystRyiUa2OQpFicoaMuDawHWcG/w8vpT8fVaNs90vDF+kBzbh3QBahYqMHKTu1/cBFz3MX1EleXPBvJq/ELi8TQ3c1ExGxSLV5bD6iRlzzOWCIrfF2B12fMVm3nzDyEcOpnjr6r7WoZZCrC4ieKTmkykx3W3wJ9i7b+CdtbTpDqy/C5hmncjFZnLfmTZAjNNYrO4KfW5CR7QAi84ozzTQ6mHsKnHTOu7H4iJirJVvHltdFJ0t4j6Oa+0O16g43LNzroKKi3G6Ht/IYUP8OvlwfDuUAAA=" },
  { src: "terrace", alt: "A white terrace reflected in a long puddle", tiny: "UklGRrQBAABXRUJQVlA4IKgBAABwCgCdASogADkAPh0KhEEhBn8zVQQAcSygFqNdn8Ygxyl73AaVL5uh+yK1wHq/7bzLt/tSfwgz6n3lInOA7jbevH/Q646ZwDtLHODkfGzN0Fa/7e4byvD5j8TbSAD++llj4KtpiA7L9FbmIIJP2vOiiFJPzpEYOi2S1PlsbX+Q3QIJ4T/1Jp7qPn8oA6eg1z3xeejD3x5rgHxOo1399KbpeADTuO5INY43PPxqpmgB1VZMQKbaqj6IPzTRx+gXfWO1nHiqKKyZmDGaPiXMEs2tjSR2LgHe96ynvlSUwYNysXr1cXaghfkZwqYGAyEezRrvgaPvhgwGZr6GyjvR2EXIZqz5iS7o4P5K7yj43+H3gUaafAbiwy5nvCumFLaGeSliiXaHhr3EMT5xBFKcXzoWXQjO9iMPSY6eiNHEjMI1ESW/DPdMbqlCOqwaQw+V/md+qCXTIhWtnun4OTF7aIOfUwXy3t8lRxpBpeHU+aL9N+2Yt/zX+D88JPf/gyj302pCfHDfNkaTzWT1wM2nt4i/DmrUqoWUf5hbqW7F24D343+QziIEgAAA" },
  { src: "bauble", alt: "Palm trees reflected in a glass bauble", tiny: "UklGRuwBAABXRUJQVlA4IOABAABwCwCdASogADkAPhkKg0EhBv6rgAQAYSxgE6ZXr130vk2azeYxttuAzHzOnwdrrGwp1W454QlRHvgNmG7RR9jPCC8j8TTqkzRMapY6SCHjRvoh36PxY6fwNaDrBwAu70pYBhuAAP7//nVshElb/vim39pGdA5wnuQpmXskPw5dvzT9cr+waYSXdazRTqnnVPRf5rDmvRL8DhVweNIqCwNoyWXIdgsB1x4rS3jyROZhPNPVToMIwd6HpLQ5j6C4EusijwtJAL0i+rB6dB2tBoLSBuaJ1BEGw4EisXw5svPpcCMpxVH4hns+V3FhVmBCRjX0O+od7pqv7oijQZIYe7iK9aqiF+LPPFq6Jqd7c1uqeAYIyhMvloyv1CCgaYG2stalZsIiqGZUk8t7I6ohNMei//uY70RdvfajY20+t0jNgHZOYOmiW9Tia2NP48Cxz1SgvaOFW9BFF9SXooYxHD3Et7Vs2tGHwfGZvhIyuZjK+vK/69L5IQryXRF8r1UrZsRyDktys92f9a0z4VClwSr1TfturMwCHK+uexXRPlHDxsHHLD0whdvOe/LVr7/DMs/fzElPlBGfFzT8bKjbEwUuImdnafq3hqj/EYRYZTOsGZ3nLgZGUsnD7kaJqT4QAAA=" },
  { src: "slab", alt: "Trees reflected in a puddle on the pavement", tiny: "UklGRn4BAABXRUJQVlA4IHIBAACwCQCdASogADkAPhkKg0EhBv0ABABhLOAVJagqp8ohCb9TLI9tBaJmI9SCIi4dbtO/oJyMipKFR+DuhWph71clodAEmISoD+FKvf8buwDQu/2733seAAD5SRA9/urKz4vXvSVs4/z4aYRGb811Nlp4xD34PGJpB1rgX7HDiRrGaN8GEKuWtQ49RdZXvsNN+oNuCzy+g4wn82Vx86AX8Qut/P+2IyFG+o0gsIiVi2P36LAQTpVUgcR9x9wKqbYBrUaLt/WAUdMSZ8EKkP8T/tWvwai2CF97ie3r50vqZsMxSFNL7O+UgFTfsOTvw48mZB3aiiTyeJzSZdLX9FpW3r2FoVJFfijYffgjySWNDnQr6w7eFu2Z6iJVOmuY/ow7Ox9vcQ0FJcY83uyrrqHBYZgRAexaDLU6giegLCXf7yqF/j6ie5EnLSlrsxTe7QnMbR5dClYM0uX7w0WM0ZpRz4ztH50a65AWChjHnjpBR9bIAAAA" },
];

const url = (photo: number) => `/photos/${PHOTOS[photo].src}.webp`;

type Slot = { id: number; photo: number };

/** Moves the nearest loaded photo up to `at` if the one there hasn't loaded. `not` was just swiped away. */
function promote(slots: Slot[], at: number, ready: Set<number>, not?: number) {
  if (ready.has(slots[at].photo)) return slots;
  const from = slots.findIndex((s, i) => i > at && s.photo !== not && ready.has(s.photo));
  if (from < 0) return slots;
  const next = [...slots];
  next.splice(at, 0, ...next.splice(from, 1));
  return next;
}

type Way = 1 | -1;

type CardProps = {
  id: number;
  photo: number;
  ready: boolean;
  depth: number;
  order: Way | null;
  /** The card has started leaving, so the next one can come up. */
  onGone: (id: number) => void;
  /** The card has finished leaving. */
  onOut: (id: number) => void;
};

function Card({ id, photo, ready, depth, order, onGone, onOut }: CardProps) {
  const { alt, tiny } = PHOTOS[photo];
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
        <div className="deck-tiny" style={{ backgroundImage: `url(data:image/webp;base64,${tiny})` }} />
        {ready && <Image src={url(photo)} alt={depth === 0 ? alt : ""} fill sizes="380px" loading="eager" decoding="sync" draggable={false} />}
        <motion.span ref={badge} aria-hidden className="deck-badge glass" style={{ opacity: shown }}>
          whoa
        </motion.span>
      </div>
    </motion.div>
  );
}

export function SwipeDeck() {
  const deck = useRef<HTMLDivElement>(null);
  const [{ slots, leaving }, setCards] = useState(() => ({ slots: PHOTOS.map((_, i): Slot => ({ id: i, photo: i })), leaving: [] as Slot[] }));
  const [order, setOrder] = useState<{ way: Way; id: number } | null>(null);
  const [ready, setReady] = useState<Set<number>>(new Set());
  const loaded = useRef(new Set<number>());

  // Every photo is fetched before anyone gets here: once the eye has what it needs, or when the deck is near.
  useEffect(() => {
    let live = true;
    let started = false;
    let close = false;
    let seen = false;
    const queue = PHOTOS.map((_, i) => i);
    // The order only changes for a photo that's still missing when the deck is about to show. After that the
    // top card stays put, but the one under it can change, since it shows as soon as a swipe begins.
    const arrange = () => {
      if (!close) return;
      const now = new Set(loaded.current);
      const top = !seen;
      setCards((c) => ({ ...c, slots: promote(top ? promote(c.slots, 0, now) : c.slots, 1, now) }));
    };
    const fetchNext = async () => {
      const photo = queue.shift();
      if (photo === undefined || !live) return;
      await loadPhoto(url(photo));
      if (!live) return;
      loaded.current.add(photo);
      setReady(new Set(loaded.current));
      if (loaded.current.size === PHOTOS.length) markDeckLoaded();
      arrange();
      fetchNext();
    };
    const start = () => {
      if (started || !live) return;
      started = true;
      for (let i = 0; i < 3; i++) fetchNext();
    };
    const near = new IntersectionObserver(([e]) => e.isIntersecting && start(), { rootMargin: "200% 0px" });
    near.observe(deck.current!);
    const approach = new IntersectionObserver(
      ([e]) => {
        close = e.isIntersecting || seen;
        arrange();
      },
      { rootMargin: "50% 0px" },
    );
    approach.observe(deck.current!);
    const inView = new IntersectionObserver(([e]) => (seen ||= e.isIntersecting));
    inView.observe(deck.current!);
    eyeLoaded.then(start);
    return () => {
      live = false;
      near.disconnect();
      approach.disconnect();
      inView.disconnect();
    };
  }, []);

  const onGone = useCallback((id: number) => {
    const now = new Set(loaded.current);
    setCards((c) => {
      const [gone, ...rest] = c.slots;
      if (gone.id !== id) return c;
      // round to the back, as a new card
      const next = [...rest, { id: Math.max(...c.slots.map((s) => s.id)) + 1, photo: gone.photo }];
      return { slots: promote(promote(next, 0, now, gone.photo), 1, now, gone.photo), leaving: [...c.leaving, gone] };
    });
  }, []);
  const onOut = useCallback((id: number) => setCards((c) => ({ ...c, leaving: c.leaving.filter((s) => s.id !== id) })), []);

  return (
    <div ref={deck} className="deck" data-quiet>
      <div className="deck-stack">
        {[...leaving, ...slots.slice(0, 4)].map(({ id, photo }, i) => (
          <Card
            key={id}
            id={id}
            photo={photo}
            ready={ready.has(photo)}
            depth={i - leaving.length}
            order={order?.id === id ? order.way : null}
            onGone={onGone}
            onOut={onOut}
          />
        ))}
      </div>
      <div className="flex items-center justify-center gap-3">
        <Button variant="glass" className="size-18" aria-label="Pass" onClick={() => setOrder({ way: -1, id: slots[0].id })}>
          <X className="size-8" strokeWidth={1.5} />
        </Button>
        <Button variant="cream" className="h-18 px-10 pb-0.5 text-2xl font-semibold" onClick={() => setOrder({ way: 1, id: slots[0].id })}>
          whoa
        </Button>
      </div>
    </div>
  );
}
