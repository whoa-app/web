/** Small drawings for the explanations. Each is 280 wide and shows the one thing that's hard to picture from words. */

type Drawing = { height: number; alt: string; draw: () => React.ReactNode };
type Point = [number, number];

const line = (points: Point[]) => `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`;
const steps = (n: number) => Array.from({ length: n + 1 }, (_, i) => i / n);

/** Someone's eye, looking along `turn` degrees. */
function Eye({ x, y, turn = 0 }: { x: number; y: number; turn?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <path className="d-line" d="M9-8Q-5-7-9 0-5 7 9 8M6-7.2q5 7.2 0 14.4" />
      <circle className="d-fill" cx="5.6" r="2.6" />
    </g>
  );
}

/* ---- the squares ---- */

const around = [-1, 0, 1].flatMap((r) => [-1, 0, 1].map((c): Point => [c, r])).filter(([c, r]) => c || r);

function Squares() {
  const patch = (x: number, name: string, beside: string) => (
    <g transform={`translate(${x} 55)`}>
      <g className="d-beside" fill={beside}>
        {around.map(([c, r]) => (
          <rect key={`${c}${r}`} x={c * 35 - 17.5} y={r * 35 - 17.5} width="35" height="35" fill={c && r ? "#6b6b6b" : undefined} />
        ))}
      </g>
      <rect x="-17.5" y="-17.5" width="35" height="35" fill="#6b6b6b" />
      <text className="d-strong" y="4.5">
        {name}
      </text>
    </g>
  );
  return (
    <>
      <rect className="d-bridge" x="84" y="46" width="112" height="18" fill="#6b6b6b" />
      {patch(66, "A", "#bdbdbd")}
      {patch(214, "B", "#3d3d3d")}
    </>
  );
}

/* ---- the tube: its rim is worked out so it's a circle seen from one side, and a square from the other ---- */

const RIM = steps(40).map((t): Point => {
  const y = 2 * t - 1;
  // half way between the circle and the square, both seen at 45 degrees
  let x = 0;
  for (let low = 0, high = 1, i = 0; i < 30; i++) {
    x = (low + high) / 2;
    if ((Math.sqrt(1 - x * x) + 1 - x) / 2 > Math.abs(y)) low = x;
    else high = x;
  }
  return [140 + y * 37, 74 - (Math.sign(y) * 37 * (Math.sqrt(1 - x * x) - 1 + x)) / 2];
});

function Tube() {
  return (
    <>
      <path className="d-soft" d={`${line(RIM)}V126H103Z`} />
      <path className="d-dash" d="M87 21 103 74M87 21l73 41M193 21 177 74M193 21l-73 57" />
      <path className="d-red" d={line(RIM)} />
      <Eye x={80} y={14} turn={45} />
      <Eye x={200} y={14} turn={135} />
      <circle className="d-line" cx="40" cy="16" r="13" />
      <path className="d-line" d="M240 1 255 16 240 31 225 16Z" />
      <text x="0" y="50" className="d-start">
        From the front
      </text>
      <text x="280" y="50" className="d-end">
        In the mirror
      </text>
    </>
  );
}

/* ---- the dome ---- */

const EYE: Point = [66, 113];
const FLAT = 74;
const SEEN: Point[] = [
  [122, 34],
  [160, 9],
  [198, 34],
  [198, FLAT],
];
/** Where the ceiling is crossed on the way to a point above it. */
const crossing = ([x, y]: Point) => EYE[0] + ((x - EYE[0]) * (EYE[1] - FLAT)) / (EYE[1] - y);

function Dome() {
  return (
    <>
      <path className="d-dash" d={SEEN.map((p) => `M${EYE.join(" ")}L${p.join(" ")}`).join("")} />
      <path className="d-line d-ghost" d={`M122 ${FLAT}V34C124 1 196 1 198 34V${FLAT}`} />
      <path className="d-line" d={`M0 ${FLAT}H280`} />
      <path className="d-red d-thick" d={`M${Math.min(...SEEN.map(crossing)).toFixed(1)} ${FLAT}H198`} />
      <circle className="d-fill" cx="60" cy="113" r="6.5" />
      <path className="d-fill" d="M50 136v-7q0-7 10-7t10 7v7z" />
      <text x="208" y="28" className="d-start">
        The dome
      </text>
      <text x="208" y="43" className="d-start">
        you see
      </text>
      <text x="208" y="94" className="d-start d-hot">
        Flat paint
      </text>
      <text x="82" y="130" className="d-start">
        The one right spot
      </text>
    </>
  );
}

/* ---- the 12 dots ---- */

const CROSSINGS = [20, 60, 100, 140, 180, 220, 260].flatMap((x) => [22, 62, 102].map((y): Point => [x, y]));

function Dots() {
  const grid = (
    <>
      <path stroke="#7c7873" strokeWidth="6" d={[20, 60, 100, 140, 180, 220, 260].map((x) => `M${x} 0V124`).join("") + [22, 62, 102].map((y) => `M0 ${y}H280`).join("")} />
      {CROSSINGS.map(([x, y]) => (
        <circle key={`${x} ${y}`} cx={x} cy={y} r="4" fill="#fffdf8" stroke="#050404" strokeWidth="1.5" />
      ))}
    </>
  );
  return (
    <>
      <defs>
        <filter id="d-blur" x="0" y="0" width="1" height="1">
          <feGaussianBlur stdDeviation="4.5" />
        </filter>
        <clipPath id="d-spot">
          <circle cx="140" cy="62" r="29" />
        </clipPath>
      </defs>
      <g filter="url(#d-blur)" opacity=".8">
        <rect width="280" height="124" fill="#050404" />
        {grid}
      </g>
      <g clipPath="url(#d-spot)">
        <rect width="280" height="124" fill="#050404" />
        {grid}
      </g>
      <circle className="d-red" cx="140" cy="62" r="29" />
      <text x="140" y="147" className="d-hot">
        Sharp where you look
      </text>
      <text x="0" y="147" className="d-start">
        Blurry
      </text>
      <text x="280" y="147" className="d-end">
        Blurry
      </text>
    </>
  );
}

/* ---- the towers ---- */

/** A tower standing at `x` whose top is over `top`. */
function Tower({ x, top }: { x: number; top: number }) {
  const at = (t: number, side: number) => `${(x + (top - x) * t + side * (12 - 4.5 * t)).toFixed(1)} ${(104 - 84 * t).toFixed(1)}`;
  return (
    <>
      <path className="d-soft" d={`M${at(0, -1)}L${at(1, -1)}L${at(1, 1)}L${at(0, 1)}Z`} />
      <path className="d-line" d={`M${at(0, -1)}L${at(1, -1)}L${at(1, 1)}L${at(0, 1)}Z${[1, 2, 3, 4, 5].map((i) => `M${at(i / 6, -1)}L${at(i / 6, 1)}`).join("")}`} />
      <path className="d-red d-dots" d={`M${x} 104L${x + (top - x) * 1.22} 1.5`} />
    </>
  );
}

function Towers() {
  return (
    <>
      <Tower x={30} top={56} />
      <Tower x={92} top={80} />
      <Tower x={184} top={196} />
      <Tower x={244} top={256} />
      <path className="d-line d-faint" d="M0 104H126M154 104H280" />
      <text x="62" y="127">
        Two real towers
      </text>
      <text x="217" y="127">
        One photo, twice
      </text>
    </>
  );
}

/* ---- the wheel ---- */

const EIGHT = [0, 1, 2, 3, 4, 5, 6, 7];
const SLIDE = 2.4;

/** One dot, sliding along its own line through the middle. */
function Slider({ i }: { i: number }) {
  // where it rests when nothing moves
  const still = 48 * Math.cos(1.2 - (i * Math.PI) / 8);
  return (
    <g transform={`rotate(${i * 22.5})`}>
      <path className="d-line d-faint" d="M-48 0H48" />
      <circle className={i ? "d-fill d-slide" : "d-hot-fill d-slide"} r="4.5" style={{ transform: `translateX(${still.toFixed(1)}px)`, animationDelay: `${((i / 8) * SLIDE - 2 * SLIDE).toFixed(2)}s` }} />
    </g>
  );
}

function Wheel() {
  return (
    <>
      <g transform="translate(66 56)">
        <circle className="d-line d-faint" r="53" />
        <Slider i={0} />
      </g>
      <g transform="translate(214 56)">
        <circle className="d-line d-faint" r="53" />
        {EIGHT.map((i) => (
          <Slider key={i} i={i} />
        ))}
      </g>
      <text x="66" y="131">
        One dot
      </text>
      <text x="214" y="131">
        All eight
      </text>
    </>
  );
}

/* ---- the hill ---- */

function Hill() {
  return (
    <>
      <path className="d-soft" d="M0 34 280 124V138H0Z" />
      <path className="d-line d-faint" d="M0 34 280 124" />
      <path className="d-dash" d="M0 34H280" />
      <path className="d-red d-thick" d="M0 34 280 70" />
      <g transform="translate(0 34) rotate(7.33)">
        <g className="d-roll">
          <path className="d-fill" d="M-17-5v-6q0-2 2-2.5l5-1 4.5-5.5q1-1 2.5-1h8q1.5 0 2.5 1l3.5 5 4.5 1q2.500.5 2.5 3V-5z" />
          <circle className="d-wheel" cx="-9" cy="-5" r="3.8" />
          <circle className="d-wheel" cx="10" cy="-5" r="3.8" />
        </g>
      </g>
      <text x="280" y="25" className="d-end">
        Truly level
      </text>
      <text x="280" y="51" className="d-end d-hot">
        The road
      </text>
      <text x="280" y="90" className="d-end">
        The land
      </text>
      <text x="8" y="130" className="d-start d-small">
        Not to scale
      </text>
    </>
  );
}

/* ---- the duck, or the rabbit ---- */

function Animal({ x, hot }: { x: number; hot: string }) {
  return (
    <g transform={`translate(${x} -2)`}>
      <path className="d-line" d="M54 23C62 15 72 14 83 16 97 19 105 31 106 39 107 47 99 52 89 58 86 60 86 64 87 70M47 43C49 51 48 60 46 70" />
      <path className="d-red" d="M54 23C42 23 35 19 25 14 19 11 13 10 9 11 5 12 1 15 1 17 1 20 7 20 13 22L29 26 M29 26C19 26 11 23 3 24 2 26 5 30 7 33 12 37 21 35 31 38 37 40 42 42 47 43" />
      <circle className="d-fill" cx="77" cy="32" r="3.5" />
      <text x="56" y="92" className="d-hot">
        {hot}
      </text>
    </g>
  );
}

function Duck() {
  return (
    <>
      <Animal x={4} hot="A bill, facing left" />
      <Animal x={164} hot="Ears, facing right" />
    </>
  );
}

/* ---- the Moon ---- */

function Moon() {
  return (
    <>
      <path className="d-beam" d="M24 62 280 21V103Z" />
      <path className="d-dash" d="M24 62 280 21M24 62 280 103" />
      <circle className="d-moon" cx="238" cy="62" r="33.8" />
      <circle className="d-crater" cx="228" cy="50" r="7" />
      <circle className="d-crater" cx="248" cy="70" r="9" />
      <circle className="d-crater" cx="226" cy="76" r="4" />
      <g className="d-finger">
        <path d="M81 45.4V29M81 78.6V95" />
      </g>
      <Eye x={12} y={62} />
      <text x="81" y="123">
        Fingers, close
      </text>
      <text x="238" y="123">
        Moon, far
      </text>
      <text x="0" y="14" className="d-start d-small">
        Not to scale
      </text>
    </>
  );
}

const DRAWINGS = {
  squares: {
    height: 110,
    alt: "Squares A and B on plain black, joined by a bar of the same grey. You can’t see where one ends and the next begins.",
    draw: Squares,
  },
  tube: {
    height: 128,
    alt: "The tube from the side. Its rim dips at the front and rises at the back. An eye at the front sees a circle. An eye at the back, where the mirror looks, sees a square.",
    draw: Tube,
  },
  dome: {
    height: 138,
    alt: "A person under a flat ceiling. Lines from their eye pass through the paint and carry on up to a tall dome that isn’t there.",
    draw: Dome,
  },
  dots: {
    height: 151,
    alt: "White dots on grey lines. Inside a small circle, where you look, they’re sharp. Everywhere else they blur into the lines.",
    draw: Dots,
  },
  towers: {
    height: 131,
    alt: "Two pairs of towers. The two real towers draw closer together at the top. The two copies of one photo stay the same distance apart.",
    draw: Towers,
  },
  wheel: {
    height: 135,
    alt: "On the left, one dot slides along a straight line. On the right, eight dots do the same on eight lines, and together they make a ring.",
    draw: Wheel,
  },
  hill: {
    height: 138,
    alt: "A road and a car from the side. The road drops a little below a level line. The land beside it drops much more, so the road is higher and higher above it.",
    draw: Hill,
  },
  duck: {
    height: 94,
    alt: "The same outline twice. On the left, its two long points are a bill, and the duck faces left. On the right, they’re ears, and the rabbit faces right.",
    draw: Duck,
  },
  moon: {
    height: 127,
    alt: "An eye looks past two fingers to the Moon. The small gap between the fingers and the huge Moon fit between the same two lines.",
    draw: Moon,
  },
} satisfies Record<string, Drawing>;

export type DiagramName = keyof typeof DRAWINGS;

export function Diagram({ name }: { name: DiagramName }) {
  const { height, alt, draw: Draw } = DRAWINGS[name];
  return (
    <svg className="diagram" viewBox={`0 0 280 ${height}`} role="img" aria-label={alt}>
      <Draw />
    </svg>
  );
}
