import { Say } from "./say";

/** Millions of years. The bars and their timing are both to scale. */
const SINCE = [
  { name: "Sharks", since: 450, label: "450 million years" },
  { name: "Trees", since: 390, label: "390 million years" },
  { name: "Us", since: 0.3, label: "300,000 years" },
];
const RUN = 1.9;

export function Sharks() {
  return (
    <>
      <div className="surprise-stage">
        <ul className="ages">
          {SINCE.map((s) => (
            <li key={s.name}>
              <span className="ages-name">{s.name}</span>
              <span className="ages-label">{s.label}</span>
              <i
                style={{
                  width: `max(2px, ${(s.since / 450) * 100}%)`,
                  animationDuration: `${Math.max(0.05, (s.since / 450) * RUN)}s`,
                  animationDelay: `${0.25 + (1 - s.since / 450) * RUN}s`,
                }}
              />
            </li>
          ))}
        </ul>
      </div>
      <Say title="Sharks are older than trees." sub="We’re the sliver at the end." />
    </>
  );
}
