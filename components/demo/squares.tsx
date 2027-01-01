"use client";

import { animate, motion, useMotionValue, useMotionValueEvent } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Words } from "@/components/demo/card-body";
import type { Source, Why } from "@/components/demo/day";
import { Explained, WhyButton } from "@/components/demo/why";

type Props = { active: boolean; calm: boolean; next: string; onTold: (told: boolean) => void; onDone: () => void };
type Point = [number, number];

const WHY: Why = {
  label: "Why B looks lighter",
  ask: "So why does B look lighter?",
  diagram: "squares",
  lines: [
    "A sits by light squares, so it looks dark. B sits by dark ones, so it looks light.",
    "B is in the shadow, too. Your brain knows shadows make things darker, so it brightens B up.",
    "It’s why a white shirt still looks white at dusk.",
    "Take the board away, and they’re the same grey.",
  ],
};

/** The board, seen at an angle: `P` turns a column and row into a place in the drawing. */
const ACROSS: Point = [56, 15];
const DOWN: Point = [-27, 41];
const P = (c: number, r: number): Point => [148 + c * ACROSS[0] + r * DOWN[0], 60 + c * ACROSS[1] + r * DOWN[1]];
const poly = (points: Point[]) => points.map((p) => p.join()).join(" ");
const tile = (c: number, r: number) => poly([P(c, r), P(c + 1, r), P(c + 1, r + 1), P(c, r + 1)]);
const down = ([x, y]: Point): Point => [x, y + 16];

/** Both marked squares are this grey, and nothing is ever drawn over them. */
const GREY = "#6b6b6b";
const TILES = Array.from({ length: 25 }, (_, i): Point => [i % 5, Math.floor(i / 5)]);
const SIDE = 0.95 / Math.SQRT2;
const SHADOW = poly([P(4 - SIDE, 1 - SIDE), P(4 + SIDE, 1 + SIDE), P(-2 + SIDE, 7 + SIDE), P(-2 - SIDE, 7 - SIDE)]);
const [CX, CY] = P(4, 1);

const A: Point = [1, 0];
const B: Point = [2, 2];
/** From A to B. */
const APART: Point = [P(...B)[0] - P(...A)[0], P(...B)[1] - P(...A)[1]];
/** Let go this close and it settles into place. */
const NEAR = 32;

export const SOURCES: Source[] = [
  { title: "Try it live", by: "Michael Bach", why: "Press “Animate”, and watch one square slide over", url: "https://michaelbach.de/ot/lum-adelsonCheckShadow/" },
  { title: "The checker shadow", by: "Illusions Index", why: "Who made it, and why it works", url: "https://www.illusionsindex.org/i/adelson-s-checker-shadow-illusion" },
];

/** Two squares that don't look like the same grey, until one is moved onto the other. */
export function Squares({ active, calm, next, onTold, onDone }: Props) {
  // which square was put on the other
  const [moved, setMoved] = useState<string | null>(null);
  const done = moved !== null;
  const [bare, setBare] = useState(false);
  const [touched, setTouched] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const start = useRef<HTMLButtonElement>(null);

  const match = (name: string) => {
    setTouched(true);
    setMoved(name);
    setBare(true);
  };

  useEffect(() => onTold(done), [done, onTold]);

  useEffect(() => {
    if (done && stage.current?.contains(document.activeElement)) start.current?.focus({ preventScroll: true });
  }, [done]);

  // a small push towards B, once, to show that it moves
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  useEffect(() => {
    if (!active || calm || touched) return;
    const move = { delay: 1.4, duration: 1.3, ease: "easeInOut" } as const;
    const nudges = [animate(x, [0, APART[0] * 0.3, 0], move), animate(y, [0, APART[1] * 0.3, 0], move)];
    return () => nudges.forEach((n) => n.stop());
  }, [active, calm, touched, x, y]);

  const send = async () => {
    setTouched(true);
    stage.current?.focus({ preventScroll: true });
    const move = calm ? { duration: 0 } : ({ duration: 1.5, ease: [0.45, 0, 0.2, 1] } as const);
    await Promise.all([animate(x, APART[0], move), animate(y, APART[1], move)]);
    match("A");
  };

  const piece = { calm, done, over: bare ? moved : null, touched, onTouch: () => setTouched(true), onMatch: match };
  return (
    <motion.div
      ref={stage}
      className="fact squares"
      data-bare={bare || undefined}
      tabIndex={-1}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: calm ? 0.2 : 0.5 } }}
      exit={{ opacity: 0, transition: { duration: 0.35, delay: calm ? 0 : 0.35 } }}
    >
      <Explained here={active} calm={calm}>
        <svg className="board" viewBox="0 0 440 372" role="group" aria-label="A checkerboard. A cylinder throws a shadow across it. Square A is in the light, and square B is in the shadow.">
          <defs>
            <linearGradient id="squares-side">
              <stop offset="0" stopColor="#6b2415" />
              <stop offset=".55" stopColor="#c94b30" />
              <stop offset=".85" stopColor="#f0795c" />
              <stop offset="1" stopColor="#d9583c" />
            </linearGradient>
            <filter id="squares-soft" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3.5" />
            </filter>
            <clipPath id="squares-edge">
              <polygon points={poly([P(0, 0), P(5, 0), P(5, 5), P(0, 5)])} />
            </clipPath>
          </defs>
          <g className="board-rest">
            <polygon fill="#3a3937" points={poly([P(0, 5), P(5, 5), down(P(5, 5)), down(P(0, 5))])} />
            <polygon fill="#55534f" points={poly([P(5, 5), P(5, 0), down(P(5, 0)), down(P(5, 5))])} />
            {TILES.map(([c, r]) => (
              <polygon key={`${c}${r}`} fill={(c + r) % 2 ? GREY : "#bdbdbd"} points={tile(c, r)} />
            ))}
            <g clipPath="url(#squares-edge)">
              <polygon filter="url(#squares-soft)" fillOpacity=".434" points={SHADOW} />
            </g>
            <path fill="url(#squares-side)" d={`M${CX - 48} ${CY - 112}V${CY}a48 21 0 0 0 96 0V${CY - 112}z`} />
            <ellipse cx={CX} cy={CY - 112} rx="48" ry="21" fill="#f3937b" />
          </g>
          <Square name="A" at={A} />
          <Square name="B" at={B} />
          <Piece name="B" at={B} to={[-APART[0], -APART[1]]} {...piece} />
          <Piece name="A" at={A} to={APART} x={x} y={y} {...piece} />
        </svg>
        <div aria-live="polite">
          {done ? (
            <Words
              key="done"
              fresh
              kind="First, a whoa fact"
              light="Same grey."
              bold="All along."
              detail="Scientist Edward Adelson made this trick in 1995. The shadow and the squares around them fooled you."
            >
              <div className="actions">
                <button ref={start} className="button solid" onClick={onDone}>
                  {next}
                </button>
                <WhyButton why={WHY} className="button glass" />
                <button className="button glass" onClick={() => setBare(!bare)}>
                  {bare ? "Show board" : "Hide board"}
                </button>
              </div>
            </Words>
          ) : (
            <Words key="ask" kind="First, a whoa fact" light="These two squares are" bold="the same grey." detail="Don’t believe it? Drag one onto the other.">
              <button className="button solid" data-start onClick={send}>
                Move it for me
              </button>
            </Words>
          )}
        </div>
        {!done && (
          <button className="skip" onClick={onDone}>
            Skip
          </button>
        )}
      </Explained>
    </motion.div>
  );
}

function Square({ name, at: [c, r] }: { name: string; at: Point }) {
  const [x, y] = P(c + 0.5, r + 0.5);
  return (
    <>
      <polygon fill={GREY} points={tile(c, r)} />
      <text className="board-name" x={x} y={y + 6} textAnchor="middle" aria-hidden>
        {name}
      </text>
    </>
  );
}

type PieceProps = {
  name: string;
  at: Point;
  /** How far away the other one is. */
  to: Point;
  x?: ReturnType<typeof useMotionValue<number>>;
  y?: ReturnType<typeof useMotionValue<number>>;
  calm: boolean;
  done: boolean;
  /** Which one is lying on the other: only while the board is hidden, so the board always has its A and its B. */
  over: string | null;
  touched: boolean;
  onTouch: () => void;
  onMatch: (name: string) => void;
};

/** One of the two, free to move. An identical one stays behind on the board. */
function Piece({ name, at, to, x: givenX, y: givenY, calm, done, over, touched, onTouch, onMatch }: PieceProps) {
  const el = useRef<SVGGElement>(null);
  const ownX = useMotionValue(0);
  const ownY = useMotionValue(0);
  const x = givenX ?? ownX;
  const y = givenY ?? ownY;
  const held = useRef<{ from: DOMPoint; x: number; y: number } | null>(null);
  const other = name === "A" ? "B" : "A";

  const place = () => el.current?.setAttribute("transform", `translate(${x.get()} ${y.get()})`);
  useMotionValueEvent(x, "change", place);
  useMotionValueEvent(y, "change", place);

  const [toX, toY] = over === name ? to : [0, 0];
  useEffect(() => {
    if (!done) return;
    const move = { duration: calm ? 0 : 0.45, ease: [0.45, 0, 0.2, 1] } as const;
    const moves = [animate(x, toX, move), animate(y, toY, move)];
    return () => moves.forEach((m) => m.stop());
  }, [done, calm, toX, toY, x, y]);

  const point = (e: React.PointerEvent) => new DOMPoint(e.clientX, e.clientY).matrixTransform(el.current!.ownerSVGElement!.getScreenCTM()!.inverse());
  const settle = async (reach: number) => {
    if (Math.hypot(x.get() - to[0], y.get() - to[1]) > reach) return;
    const move = { duration: calm ? 0 : 0.22, ease: "easeOut" } as const;
    await Promise.all([animate(x, to[0], move), animate(y, to[1], move)]);
    onMatch(name);
  };
  const go = (dx: number, dy: number) => {
    // kept within the drawing
    const [px, py] = P(at[0] + 0.5, at[1] + 0.5);
    x.set(Math.min(Math.max(dx, 40 - px), 400 - px));
    y.set(Math.min(Math.max(dy, 28 - py), 344 - py));
  };

  return (
    <g
      ref={el}
      className="piece"
      data-touched={touched || undefined}
      role="button"
      tabIndex={done ? -1 : 0}
      aria-hidden={done}
      aria-label={`Square ${name}. Move it with the arrow keys, or press Enter to put it on square ${other}.`}
      onPointerDown={(e) => {
        if (done || !e.isPrimary) return;
        onTouch();
        e.currentTarget.setPointerCapture(e.pointerId);
        x.stop();
        y.stop();
        held.current = { from: point(e), x: x.get(), y: y.get() };
      }}
      onPointerMove={(e) => {
        const h = held.current;
        if (!h || done) return;
        const now = point(e);
        go(h.x + now.x - h.from.x, h.y + now.y - h.from.y);
      }}
      onPointerUp={() => {
        if (!held.current) return;
        held.current = null;
        if (!done) void settle(NEAR);
      }}
      onPointerCancel={() => (held.current = null)}
      onKeyDown={(e) => {
        const step = ({ ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] } as Record<string, Point>)[e.key];
        if (done || (!step && e.key !== "Enter" && e.key !== " ")) return;
        e.preventDefault();
        e.stopPropagation();
        onTouch();
        if (step) {
          x.stop();
          y.stop();
          go(x.get() + step[0], y.get() + step[1]);
        }
        void settle(step ? 9 : Infinity);
      }}
    >
      <Square name={name} at={at} />
      <polygon className="piece-edge" points={tile(...at)} />
    </g>
  );
}
