import { motion, useReducedMotion } from "framer-motion";

const NODES = [
  { cx: 24, cy: 52, r: 5 },
  { cx: 72, cy: 28, r: 6 },
  { cx: 120, cy: 44, r: 5 },
  { cx: 168, cy: 24, r: 5 },
  { cx: 210, cy: 56, r: 6 },
  { cx: 148, cy: 78, r: 4 },
  { cx: 88, cy: 72, r: 4 },
] as const;

const EDGES: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [2, 5],
  [1, 6],
  [5, 6],
  [0, 6],
];

type Props = {
  className?: string;
};

export function NetworkExpansionGraphic({ className = "" }: Props) {
  const reduceMotion = useReducedMotion();

  return (
    <svg
      viewBox="0 0 240 96"
      className={className}
      aria-hidden
      role="presentation"
    >
      <defs>
        <linearGradient id="net-line" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.15" />
          <stop offset="50%" stopColor="hsl(var(--primary))" stopOpacity="0.55" />
          <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0.15" />
        </linearGradient>
      </defs>
      {EDGES.map(([a, b], i) => {
        const from = NODES[a];
        const to = NODES[b];
        return (
          <motion.line
            key={`${a}-${b}`}
            x1={from.cx}
            y1={from.cy}
            x2={to.cx}
            y2={to.cy}
            stroke="url(#net-line)"
            strokeWidth="1.5"
            strokeLinecap="round"
            initial={reduceMotion ? { pathLength: 1, opacity: 0.6 } : { pathLength: 0, opacity: 0 }}
            whileInView={reduceMotion ? undefined : { pathLength: 1, opacity: 0.7 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, delay: 0.08 * i, ease: "easeOut" }}
          />
        );
      })}
      {NODES.map((node, i) => (
        <motion.circle
          key={i}
          cx={node.cx}
          cy={node.cy}
          r={node.r}
          className="fill-primary/25 stroke-primary/60"
          strokeWidth="1.25"
          initial={reduceMotion ? { scale: 1, opacity: 1 } : { scale: 0.6, opacity: 0 }}
          whileInView={reduceMotion ? undefined : { scale: 1, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.35, delay: 0.12 + i * 0.05 }}
        />
      ))}
    </svg>
  );
}