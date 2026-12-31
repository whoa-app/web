/** The space between lines, where 100 is the height of the card. */
const GAP = 3.2;
const TOP = 11;
const range = (from: number, to: number, by = 1) => Array.from({ length: Math.floor((to - from) / by) + 1 }, (_, i) => from + i * by);
const at = (x: number, y: number) => `${x * GAP} ${TOP + y * GAP}`;

const GRID = [...range(-46, 46).map((x) => `M${at(x, -4)}L${at(x, 30)}`), ...range(-3, 28).map((y) => `M${at(-46, y)}L${at(46, y)}`)].join("");
// only where there isn't a dot
const SLANTS = range(-77, 77, 2)
  .map((d) => `M${at(d + 4, -4)}L${at(d - 30, 30)}M${at(d - 4, -4)}L${at(d + 30, 30)}`)
  .join("");
const DOTS = [0, 4, 8].flatMap((y) => [-6, -2, 2, 6].map((x) => [x * GAP, TOP + y * GAP]));

/** Twelve white dots where grey lines cross. Few can be seen at once, until `out` makes them bigger. */
export function Dots({ out }: { out: boolean }) {
  return (
    <svg
      className="dots"
      viewBox="-150 0 300 100"
      preserveAspectRatio="xMidYMid slice"
      data-out={out || undefined}
      role="img"
      aria-label="A pattern of crossing grey lines, with 12 small white dots where some of them cross"
    >
      <g className="dots-lines" fill="none" stroke="#7c7873">
        <path strokeWidth=".64" d={GRID} />
        <path strokeWidth=".5" d={SLANTS} />
      </g>
      {DOTS.map(([x, y]) => (
        <circle key={`${x} ${y}`} cx={x} cy={y} />
      ))}
    </svg>
  );
}
