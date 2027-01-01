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

/* ---- light, on its way: a bright spot that goes from one place to another ---- */

const way = (x: number, y = 0) => ({ "--x": `${x}px`, "--y": `${y}px` }) as React.CSSProperties;

function Light({ x, y, to }: { x: number; y: number; to: Point }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle className="d-hot-fill d-travel" r="3.5" style={way(to[0] - x, to[1] - y)} />
    </g>
  );
}

function Sun({ x, y, r = 15 }: { x: number; y: number; r?: number }) {
  const rays = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
    const [c, s] = [Math.cos((i * Math.PI) / 4), Math.sin((i * Math.PI) / 4)];
    return `M${(c * (r + 4)).toFixed(1)} ${(s * (r + 4)).toFixed(1)}L${(c * (r + 8)).toFixed(1)} ${(s * (r + 8)).toFixed(1)}`;
  });
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle className="d-fill" r={r} />
      <path className="d-line" d={rays.join("")} />
    </g>
  );
}

/* ---- Voyager 1: 256 across is 24 hours, so four hours is 43, and the Sun is one and a half from here ---- */

function Voyager() {
  return (
    <>
      <path className="d-line d-faint" d="M6 58H250M49 52V64" />
      <circle className="d-fill" cx="6" cy="58" r="5" />
      <g transform="translate(264 58)">
        <path className="d-line" d="M-4-9Q-10 0-4 9ZM-7 0H-12M-3 0H8M1 0 9-9M1 0 9 9" />
      </g>
      <Light x={6} y={58} to={[250, 58]} />
      <text x="0" y="16" className="d-start">
        Earth, Moon and Sun
      </text>
      <text x="0" y="32" className="d-start">
        all fit in this dot
      </text>
      <text x="280" y="32" className="d-end d-hot">
        Voyager 1
      </text>
      <text x="49" y="84">
        Neptune
      </text>
      <text x="49" y="100" className="d-small">
        4 hours
      </text>
      <text x="280" y="84" className="d-end d-hot">
        24 hours
      </text>
      <text x="280" y="100" className="d-end d-small">
        To scale
      </text>
    </>
  );
}

/* ---- one pixel: the Sun is 2.4 wide, and Earth is 107.5 Suns away ---- */

function Pixel() {
  return (
    <>
      <path className="d-dash" d="M14 34H254" />
      <circle className="d-hot-fill" cx="8" cy="34" r="1.2" />
      <circle className="d-line" cx="266" cy="34" r="8" />
      <text x="0" y="14" className="d-start">
        The Sun
      </text>
      <text x="280" y="14" className="d-end">
        Earth
      </text>
      <text x="140" y="58" className="d-hot">
        About 107 Suns apart
      </text>
      <text x="280" y="84" className="d-end">
        Too small to see
      </text>
      <text x="0" y="84" className="d-start d-small">
        To scale
      </text>
    </>
  );
}

/* ---- Mars: which colour is spread out, and which gets through. The blue is the real one, so it's allowed here ---- */

const BLUE = "#7ba7dc";
const RED = "#f0694c";
const TAN = "#d9a56c";

function Sunset() {
  const row = (y: number, where: string, spread: string, through: string, words: string, result: string) => (
    <g transform={`translate(0 ${y})`}>
      <text x="0" y="12" className="d-start d-strong">
        {where}
      </text>
      <text x="280" y="12" className="d-end">
        {words}
      </text>
      <rect className="d-soft" x="70" y="24" width="112" height="62" rx="6" />
      <g fill="none" strokeWidth="2" strokeLinecap="round">
        <path stroke={spread} d="M38 50H118M132 44 144 33M134 50H152M132 56 142 65M125 42V32M125 58V66M118 42 107 33M118 58 108 66" />
        <path stroke={through} d="M38 76H238" />
      </g>
      <Sun x={14} y={63} r={9} />
      <Eye x={258} y={76} turn={180} />
      <text x="280" y="54" className="d-end">
        {result}
      </text>
    </g>
  );
  return (
    <>
      {row(0, "Earth", BLUE, RED, "Air spreads the blue", "Red sunset")}
      {row(106, "Mars", TAN, BLUE, "Dust spreads the rest", "Blue sunset")}
    </>
  );
}

/* ---- the hammer and the feather ---- */

function Fall() {
  const pull = (x: number, long: number, wide: number) => (
    <path className="d-red" style={{ strokeWidth: wide }} d={`M${x} ${-long / 2}V${long / 2}m${-wide * 1.6} ${-wide * 1.6}l${wide * 1.6} ${wide * 1.6} ${wide * 1.6} ${-wide * 1.6}`} />
  );
  return (
    <>
      <path className="d-line d-faint" d="M0 122H126M154 122H280" />
      <g transform="translate(58 26)">
        <g className="d-fall">
          <path className="d-fill" d="M-22-13h13v26h-13zM-9-3H26v6H-9z" />
          {pull(46, 36, 4)}
        </g>
      </g>
      <g transform="translate(212 26)">
        <g className="d-fall">
          <path className="d-fill" d="M-22 7C-20-6 4-14 24-9 18 4-2 12-22 7Z" />
          <path className="d-line" d="M-31 11.5-21 7" />
          {pull(42, 12, 2)}
        </g>
      </g>
      <text x="142" y="12" className="d-small">
        Not to scale
      </text>
      <text x="63" y="145">
        Big pull,
      </text>
      <text x="63" y="161">
        lots to move
      </text>
      <text x="217" y="145">
        Small pull,
      </text>
      <text x="217" y="161">
        little to move
      </text>
    </>
  );
}

/* ---- the light in a photo of the sky ---- */

function Daylight() {
  return (
    <>
      <path className="d-dash" d="M52 44H238" />
      <Sun x={23} y={44} />
      <Eye x={262} y={44} turn={180} />
      <Light x={52} y={44} to={[240, 44]} />
      <text x="0" y="94" className="d-start">
        Leaves at 12:00
      </text>
      <text x="280" y="94" className="d-end d-hot">
        Reaches you at 12:08
      </text>
      <text x="280" y="14" className="d-end d-small">
        Not to scale
      </text>
    </>
  );
}

function Moonlight() {
  return (
    <>
      <path className="d-dash" d="M52 40H226M234 58 172 101" />
      <Sun x={23} y={40} />
      <circle className="d-moon" cx="250" cy="40" r="20" />
      <circle className="d-crater" cx="244" cy="33" r="4" />
      <circle className="d-crater" cx="256" cy="46" r="5.5" />
      <Eye x={158} y={111} turn={-34} />
      <g transform="translate(52 40)">
        <circle className="d-hot-fill d-bounce" r="3.5" />
      </g>
      <text x="139" y="28">
        8 minutes
      </text>
      <text x="280" y="98" className="d-end d-hot">
        1.3 seconds
      </text>
      <text x="0" y="84" className="d-start">
        The Sun
      </text>
      <text x="0" y="122" className="d-start d-small">
        Not to scale
      </text>
    </>
  );
}

const STAR = "M0-8 2-2 8 0 2 2 0 8-2 2-8 0-2-2Z";

function Starlight() {
  return (
    <>
      <path className="d-dash" d="M130 29 242 59M22 81 242 66" />
      <path className="d-fill" transform="translate(120 26)" d={STAR} />
      <path className="d-fill" transform="translate(10 82)" d={STAR} />
      <Eye x={262} y={64} turn={180} />
      <Light x={22} y={81} to={[242, 66]} />
      <Light x={130} y={29} to={[242, 59]} />
      <text x="0" y="22" className="d-start">
        Left over
      </text>
      <text x="0" y="38" className="d-start">
        4 years ago
      </text>
      <text x="0" y="112" className="d-start">
        Left long before that
      </text>
      <text x="280" y="96" className="d-end d-hot">
        Both here
      </text>
      <text x="280" y="112" className="d-end d-hot">
        tonight
      </text>
      <text x="280" y="14" className="d-end d-small">
        Not to scale
      </text>
    </>
  );
}

/* ---- the sea: how thin it is, and all of it in a ball that's 1,385 km across beside the Earth's 12,742 ---- */

function Water() {
  return (
    <>
      <circle className="d-soft" cx="62" cy="52" r="50" />
      <circle className="d-red" cx="62" cy="52" r="50" />
      <circle className="d-soft" cx="218" cy="52" r="50" />
      <circle className="d-line d-faint" cx="218" cy="52" r="50" />
      <circle className="d-hot-fill" cx="218" cy="52" r="5.4" />
      <text x="62" y="126" className="d-hot">
        The sea, spread out
      </text>
      <text x="62" y="142" className="d-small">
        Drawn too thick
      </text>
      <text x="218" y="126" className="d-hot">
        All of it, in a ball
      </text>
      <text x="218" y="142" className="d-small">
        To scale
      </text>
    </>
  );
}

/* ---- the bay: a little higher at one end, a lot higher at the other ---- */

function Bay() {
  return (
    <>
      <path className="d-soft" d="M0 74C120 72 210 50 272 8V92C220 92 160 84 0 84Z" />
      <path className="d-red" d="M0 74C120 72 210 50 272 8" />
      <path className="d-line" d="M0 84C160 84 220 92 272 92" />
      <path className="d-line" d="M0 122C110 122 190 100 272 97V8" />
      <text x="0" y="60" className="d-start">
        Open sea
      </text>
      <text x="206" y="26" className="d-end d-hot">
        High tide
      </text>
      <text x="262" y="78" className="d-end">
        Low tide
      </text>
      <text x="0" y="146" className="d-start d-small">
        Not to scale
      </text>
      <text x="274" y="124" className="d-end">
        End of the bay
      </text>
    </>
  );
}

/* ---- the glow: a light that points out the thief ---- */

const FISH = "M-20 0C-8-14 12-13 22 0 12 13-8 14-20 0ZM-20 0-33-10V10Z";

function Glow() {
  return (
    <>
      <circle className="d-beam" cx="40" cy="46" r="30" />
      <circle className="d-hot-fill" cx="40" cy="46" r="3.5" />
      <path className="d-red" d="M40 33V25M40 59v8M27 46H19M53 46h8M31 37l-6-6M49 37l6-6M31 55l-6 6M49 55l6 6" />
      <g transform="translate(100 46) scale(-.62 .62)">
        <path className="d-line" d={FISH} />
        <circle className="d-fill" cx="12" cy="-3" r="2.5" />
      </g>
      <g transform="translate(222 46) scale(-1.6 1.6)">
        <path className="d-line" d={FISH} />
        <circle className="d-fill" cx="12" cy="-3" r="1.8" />
      </g>
      <path className="d-dash" d="M184 46H128" />
      <text x="40" y="98" className="d-hot">
        The flash
      </text>
      <text x="108" y="98">
        The thief
      </text>
      <text x="222" y="98">
        The thief’s hunter
      </text>
      <text x="280" y="122" className="d-end d-small">
        Not to scale
      </text>
    </>
  );
}

/* ---- the North Pacific: two loops that share the stream in the middle, which is where the ducks fell in ---- */

function Drift() {
  const head = (x: number, y: number, turn: number, hot = false) => (
    <path className={hot ? "d-red" : "d-line"} transform={`translate(${x} ${y}) rotate(${turn})`} d="M-5-5 1 0-5 5" />
  );
  return (
    <>
      <path className="d-line" strokeOpacity="0.6" d="M58 78C58 118 90 136 140 136S222 118 222 78" />
      <path className="d-line" strokeOpacity="0.6" d="M140 14C94 14 74 30 74 46S94 76 130 78" />
      <path className="d-line" strokeOpacity="0.6" d="M58 78H130M150 78H222" />
      <path className="d-red" d="M130 78C184 78 206 64 206 44S184 14 140 14" />
      {head(180, 73, -16, true)}
      {head(172, 17, 192, true)}
      {head(140, 136, 180)}
      {head(77, 38, 105)}
      <g transform="translate(128 66)">
        <path className="d-fill" d="M-11 0Q-10-5-4-3 0-3 1-6A5 5 0 1 1 9-5Q11 7 0 7-10 7-11 0Z" />
        <path className="d-hot-fill" d="M10-8 15-6.5 10-5Z" />
      </g>
      <text x="0" y="82" className="d-start">
        Asia
      </text>
      <text x="280" y="82" className="d-end">
        America
      </text>
      <text x="280" y="22" className="d-end d-hot">
        Alaska
      </text>
      <text x="140" y="112">
        North Pacific
      </text>
      <text x="0" y="150" className="d-start d-small">
        Not to scale
      </text>
    </>
  );
}

/* ---- the same three points, in the sky and on a shark ---- */

const THREE: Point[] = [
  [-26, 18],
  [4, -26],
  [30, 10],
];
const REST: Point[] = [
  [-44, -14],
  [-20, -34],
  [38, -28],
  [2, 32],
  [46, 34],
  [-46, 36],
];

function Spots() {
  const triangle = `${line(THREE)}Z`;
  return (
    <>
      <g transform="translate(62 50)">
        <path className="d-red" d={triangle} />
        {[...THREE, ...REST].map(([x, y], i) => (
          <path key={i} className="d-fill" transform={`translate(${x} ${y}) scale(${i < 3 ? 0.9 : 0.5})`} d={STAR} />
        ))}
      </g>
      <g transform="translate(214 50)">
        <rect className="d-soft" x="-66" y="-50" width="132" height="100" rx="26" />
        <path className="d-red" d={triangle} />
        {[...THREE, ...REST].map(([x, y], i) => (
          <circle key={i} className="d-fill" cx={x} cy={y} r={i < 3 ? 5 : 3} />
        ))}
      </g>
      <text x="62" y="126">
        Stars
      </text>
      <text x="214" y="126">
        A shark’s spots
      </text>
    </>
  );
}

/* ---- how far down each colour gets. These colours are the real ones, so they're allowed here ---- */

const SINKING: [string, number, string][] = [
  ["Red", 34, RED],
  ["Yellow", 62, "#e2c25a"],
  ["Green", 92, "#6fae7a"],
  ["Blue", 132, BLUE],
];

function Red() {
  return (
    <>
      <path className="d-line" d={`M0 28${"q4.375-5 8.75 0t8.75 0".repeat(16)}`} />
      {SINKING.map(([name, deep, colour], i) => (
        <g key={name} transform={`translate(${41 + i * 66} 0)`}>
          <path d={`M-11 38H11L0 ${38 + deep}Z`} fill={colour} />
          <text y="12">{name}</text>
        </g>
      ))}
      <text x="0" y="160" className="d-start">
        Deeper water
      </text>
      <text x="0" y="176" className="d-start d-small">
        Not to scale
      </text>
    </>
  );
}

/* ---- one body, many jobs ---- */

function Colony() {
  return (
    <>
      <path className="d-line" d="M20 48H260" />
      {[32, 60, 88].map((x) => (
        <path key={x} className="d-line" d={`M${x} 48C${x - 14} 40 ${x - 14} 14 ${x} 14S${x + 14} 40 ${x} 48Z`} />
      ))}
      {[120, 142, 164].map((x) => (
        <path key={x} className="d-red" d={`M${x} 48C${x - 10} 58 ${x - 9} 74 ${x - 5} 80H${x + 5}C${x + 9} 74 ${x + 10} 58 ${x} 48Z`} />
      ))}
      {[200, 218, 236, 254].map((x) => (
        <path key={x} className="d-line" d={`M${x} 48c-8 10 8 18 0 28s8 16 0 26`} />
      ))}
      <text x="60" y="126">
        Swimmers
      </text>
      <text x="142" y="126" className="d-hot">
        Eaters
      </text>
      <text x="227" y="126">
        Catchers
      </text>
    </>
  );
}

/* ---- whales: one pattern of clicks, then two ways of changing it ---- */

function Clicks() {
  const row = (y: number, at: number[], extra?: number) => (
    <>
      <path className="d-line d-faint" d={`M128 ${y}H280`} />
      {at.map((x) => (
        <circle key={x} className="d-fill" cx={x} cy={y} r="4.5" />
      ))}
      {extra && <circle className="d-hot-fill" cx={extra} cy={y} r="4.5" />}
    </>
  );
  return (
    <>
      {row(14, [134, 160, 186, 212, 238])}
      {row(54, [134, 150, 166, 182, 198])}
      {row(94, [134, 160, 186, 212, 238], 264)}
      <text x="0" y="18" className="d-start">
        One pattern
      </text>
      <text x="0" y="58" className="d-start">
        Faster
      </text>
      <text x="0" y="98" className="d-start d-hot">
        One more click
      </text>
    </>
  );
}

/* ---- the loneliest spot: 2,688 km to land is 242 wide, so 400 km up is 36 ---- */

function Alone() {
  return (
    <>
      <path className="d-line d-faint" d="M0 92H280" />
      <path className="d-dash" d="M22 84H250" />
      <path className="d-red" d="M12 84V59" />
      <circle className="d-fill" cx="12" cy="92" r="4" />
      <path className="d-line" d="M0 52H8M16 52H24M8 48H16V56H8ZM2 47V57M22 47V57" />
      <path className="d-soft" d="M254 92Q262 78 280 76V92Z" />
      <path className="d-line" d="M254 92Q262 78 280 76" />
      <text x="0" y="16" className="d-start">
        Space station
      </text>
      <text x="0" y="32" className="d-start d-hot">
        400 km up
      </text>
      <text x="280" y="46" className="d-end">
        Nearest land
      </text>
      <text x="280" y="62" className="d-end d-hot">
        2,688 km
      </text>
      <text x="0" y="114" className="d-start">
        You
      </text>
      <text x="280" y="114" className="d-end d-small">
        To scale
      </text>
    </>
  );
}

const DRAWINGS = {
  musicString: {
    height: 140,
    alt: "Two strings with the same thickness and tension. The full string spans 240 units; the shorter string spans exactly 120. Half the length vibrates twice as fast.",
    draw: () => (
      <>
        <path className="d-line" d="M20 32V58M260 32V58M20 88V114M140 88V114" />
        <path className="d-line" d="M20 45Q140 20 260 45" />
        <path className="d-red" d="M20 101Q80 76 140 101" />
        <text x="140" y="16">Full string</text>
        <text x="80" y="135" className="d-hot">Half the length</text>
        <text x="202" y="101">Twice as fast</text>
      </>
    ),
  },
  musicJudging: {
    height: 140,
    alt: "A silent video shows a musician's movement. An ear receives sound. In the original short clips, the silent video better matched the judges' choices; this is not a rule for all performances.",
    draw: () => (
      <>
        <rect className="d-line" x="20" y="22" width="95" height="72" rx="4" />
        <circle className="d-fill" cx="62" cy="45" r="6" />
        <path className="d-red" d="M62 52V70M62 59 43 49M62 59 87 40M62 70 47 82M62 70 78 82" />
        <path className="d-line" d="M193 82c-2-12 22-22 22-42 0-24-36-24-36-1M188 43c0-14 18-14 18 0 0 11-15 18-15 27" />
        <path className="d-dash" d="M225 40q14 12 0 24M237 31q24 22 0 42" />
        <text x="67" y="117" className="d-hot">Silent video</text>
        <text x="205" y="117">Sound only</text>
        <text x="140" y="139">In this study</text>
      </>
    ),
  },
  musicTheremin: {
    height: 145,
    alt: "A hand approaches the upright theremin antenna across an air gap. That changes an electrical circuit and raises the pitch. The schematic is not to scale.",
    draw: () => (
      <>
        <path className="d-line" d="M183 28V98M154 98h72v22h-72z" />
        <path className="d-line" d="M20 62h35l15-8h36q8 0 8 6t-8 6H79l21 9q9 4 4 9l-24-6-18 9H20" />
        <path className="d-red" d="M119 57H166m-8-6 8 6-8 6" />
        <path className="d-dash" d="M163 29q-17 32 0 56M151 22q-25 40 0 70" />
        <text x="53" y="22">Your hand</text>
        <text x="205" y="17">Antenna</text>
        <text x="140" y="140" className="d-hot">Closer = higher</text>
      </>
    ),
  },
  musicSea: {
    height: 150,
    alt: "A wave enters a pipe under the steps. The moving water pushes air through a sounding pipe. A schematic, not to scale.",
    draw: () => (
      <>
        <path className="d-line" d="M15 51h75V36h65V21h109M90 52h165v35H90" />
        <path className="d-line" d="M15 94q14-17 28 0t28 0t28 0" />
        <path className="d-red" d="M41 76H135m-9-6 9 6-9 6M150 76h79V53m-6 8 6-8 6 8" />
        <path className="d-dash" d="M243 44q12-8 0-17M253 48q18-14 0-27" />
        <text x="44" y="126">Wave</text>
        <text x="164" y="111" className="d-hot">Air moves</text>
        <text x="206" y="145">Pipe sounds</text>
      </>
    ),
  },
  musicCave: {
    height: 145,
    alt: "A key sends an electrical signal along a wire to a rubber-tipped mallet. The mallet strikes a hanging stalactite to make a note. Not to scale.",
    draw: () => (
      <>
        <path className="d-line" d="M18 58h64v37H18zM32 58V95M49 58V95M66 58V95M178 22h61l-32 85Z" />
        <path className="d-dash" d="M82 76h47V49h25" />
        <path className="d-line" d="M154 40h20v19h-20z" />
        <path className="d-red" d="M174 49h26m-8-6 8 6-8 6" />
        <circle className="d-hot-fill" cx="200" cy="49" r="3" />
        <text x="49" y="126">Key</text>
        <text x="127" y="102">Wire</text>
        <text x="151" y="25">Mallet</text>
        <text x="218" y="126" className="d-hot">Rock rings</text>
      </>
    ),
  },
  musicPiano: {
    height: 145,
    alt: "A hammer strikes a piano string, then falls away so the string is free to shake. A drawing of the idea, not to scale.",
    draw: () => (
      <>
        <path className="d-line" d="M15 40H121" />
        <path className="d-red" d="M159 40q26-14 53 0t53 0" />
        <rect className="d-fill" x="54" y="43" width="28" height="15" rx="4" />
        <rect className="d-fill" x="198" y="80" width="28" height="15" rx="4" />
        <path className="d-line" d="M68 58V108M212 95V112" />
        <path className="d-red" d="M100 96V62m-6 8 6-8 6 8M244 62v34m-6-8 6 8 6-8" />
        <text x="68" y="22">String</text>
        <text x="212" y="22">It rings</text>
        <text x="68" y="133">Hit</text>
        <text x="212" y="133" className="d-hot">Drop away</text>
      </>
    ),
  },
  musicMemory: {
    height: 145,
    alt: "A familiar song is a cue linked to a remembered scene from your life. The connection is an illustration, not a brain scan or a guarantee of recall.",
    draw: () => (
      <>
        <path className="d-line" d="M50 82V27l35-7v55M50 40l35-7" />
        <ellipse className="d-fill" cx="43" cy="84" rx="8" ry="5" />
        <ellipse className="d-fill" cx="78" cy="77" rx="8" ry="5" />
        <path className="d-red" d="M109 63h45m-8-6 8 6-8 6" />
        <rect className="d-line" x="171" y="20" width="87" height="78" rx="3" />
        <path className="d-line" d="M179 86l23-25 17 15 18-29 13 39M179 33h26" />
        <text x="65" y="129">A familiar song</text>
        <text x="211" y="129" className="d-hot">Your memory</text>
      </>
    ),
  },
  musicGrid: {
    height: 172,
    alt: "In Song Maker's grid, time runs from left to right, and higher rows play higher notes. A schematic example tune, not a screenshot.",
    draw: () => (
      <>
        {Array.from({ length: 5 }, (_, r) => Array.from({ length: 8 }, (_, c) => (
          <rect key={`${r}-${c}`} className={r === [4, 3, 1, 2, 0, 1, 3, 2][c] ? "d-hot-fill" : "d-line"} x={60 + c * 24} y={16 + r * 22} width="22" height="20" />
        )))}
        <path className="d-red" d="M36 112V25m-6 8 6-8 6 8M60 138h190m-8-6 8 6-8 6" />
        <text x="18" y="71" transform="rotate(-90 18 71)">Higher</text>
        <text x="155" y="162">Later</text>
      </>
    ),
  },
  musicGlass: {
    height: 145,
    alt: "Glass bowls of different sizes rotate on one rod. A wet finger rubs the rim of a spinning bowl, making the glass vibrate. Schematic, not to scale.",
    draw: () => (
      <>
        <path className="d-line" d="M22 79h235" />
        {[35, 31, 27, 23, 19, 15].map((r, i) => <ellipse key={r} className="d-line" cx={64 + i * 27} cy="79" rx="11" ry={r} />)}
        <path className="d-red" d="M116 17v17q0 8 8 8h8q8 0 8 8v3" />
        <circle className="d-hot-fill" cx="140" cy="53" r="3" />
        <path className="d-line" d="M236 51q22 6 22 25m-6-6 6 6 5-8" />
        <text x="67" y="23">Wet finger</text>
        <text x="136" y="137" className="d-hot">Spinning glass</text>
      </>
    ),
  },
  water: {
    height: 146,
    alt: "Two Earths. On one, the sea is a thin line round the edge, drawn too thick. On the other, all the water is a small ball in the middle, about a ninth as wide as the Earth.",
    draw: Water,
  },
  bay: {
    height: 150,
    alt: "The sea from the side, flowing into a bay that gets shallower. In the open sea, high tide is only a little above low tide. At the end of the bay, it’s far above.",
    draw: Bay,
  },
  glow: {
    height: 126,
    alt: "A tiny light flashes beside a small fish. A much bigger fish can see it.",
    draw: Glow,
  },
  drift: {
    height: 154,
    alt: "The North Pacific, with a current running across the middle from Asia to America. One branch curls up past Alaska and round. The other curls down and round. A duck floats in the middle.",
    draw: Drift,
  },
  spots: {
    height: 130,
    alt: "Three stars joined into a triangle, beside three spots on a shark joined into the very same triangle.",
    draw: Spots,
  },
  red: {
    height: 180,
    alt: "Four colours going down into the sea. Red stops first, then yellow, then green. Blue goes deepest.",
    draw: Red,
  },
  colony: {
    height: 130,
    alt: "One long stem with many small bodies joined to it. Some are swimmers, some are eaters and some are catchers.",
    draw: Colony,
  },
  clicks: {
    height: 104,
    alt: "Clicks drawn as dots. The first row is one pattern. The second is the same pattern, faster. The third has one more click on the end.",
    draw: Clicks,
  },
  alone: {
    height: 118,
    alt: "A line to scale. You’re at one end. The nearest land is 2,688 km away, at the other. The space station is only 400 km above you.",
    draw: Alone,
  },
  voyager: {
    height: 104,
    alt: "A line to scale, 24 light hours long. Earth, the Moon and the Sun all fit inside the dot at one end. Neptune is a sixth of the way along. Voyager 1 is at the other end.",
    draw: Voyager,
  },
  pixel: {
    height: 88,
    alt: "The Sun and Earth, to scale. The Sun is a tiny speck. Earth is all the way across the drawing, too small to see.",
    draw: Pixel,
  },
  sunset: {
    height: 194,
    alt: "Two sunsets. On Earth, air spreads the blue light out and red gets through to your eye. On Mars, dust spreads the other colours and blue gets through.",
    draw: Sunset,
  },
  fall: {
    height: 165,
    alt: "A hammer and a feather side by side, falling at the same speed. The hammer has a big pull and lots to move. The feather has a small pull and little to move.",
    draw: Fall,
  },
  daylight: {
    height: 98,
    alt: "Light leaves the Sun at 12:00 and reaches your eye at 12:08.",
    draw: Daylight,
  },
  moonlight: {
    height: 126,
    alt: "Light goes from the Sun to the Moon in 8 minutes, bounces off, and reaches your eye 1.3 seconds later.",
    draw: Moonlight,
  },
  starlight: {
    height: 116,
    alt: "Light from two stars reaches your eye on the same night. From the near one, it left over 4 years ago. From the far one, it left long before that.",
    draw: Starlight,
  },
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
    <svg
      className="diagram"
      data-tall={height > 150 || undefined}
      viewBox={`0 0 280 ${height}`}
      role="img"
      aria-label={alt}
    >
      <Draw />
    </svg>
  );
}
