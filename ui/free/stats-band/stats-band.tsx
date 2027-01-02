"use client";
import { useId, useMemo, useState, useRef, useEffect } from "react";
import { motion, useInView, animate } from "motion/react";
import { presets, easeOut, durations, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import s from "./stats-band.module.css";
export type StatVisual =
  | { kind: "trend"; values: number[] }
  | { kind: "uptime"; days: number[] }
  | { kind: "distribution"; bins: number[]; max: number; marker: number }
  | { kind: "map"; points: [number, number][] };
export type Stat = {
  value: number;
  label: string;
  detail?: string;
  context?: string;
  prefix?: string;
  suffix?: string;
  notation?: "compact" | "standard";
  decimals?: number;
  visual?: StatVisual;
};
export type StatsBandProps = {
  stats?: Stat[];
  layout?: "plain" | "divided";
  title?: string;
  description?: string;
  duration?: number;
  locale?: string;
  className?: string;
};
const sample: Stat[] = [
  {
    value: 2300000,
    notation: "compact",
    decimals: 1,
    label: "Annual deployments",
    detail: "Across 12,400 teams",
    context: "Up from 1.4M last year",
    visual: {
      kind: "trend",
      values: [1, 4, 3, 9, 13, 11, 19, 20, 25, 31, 30, 37],
    },
  },
  {
    value: 99.99,
    decimals: 2,
    suffix: "%",
    label: "API uptime",
    detail: "Last 90 days",
    context: "Target: 99.95%",
    visual: {
      kind: "uptime",
      days: Array.from({ length: 90 }, (_, i) => (i === 35 ? 98 : 100)),
    },
  },
  {
    value: 38,
    suffix: " ms",
    label: "Median response time",
    detail: "At the edge",
    context: "95th percentile: 86 ms",
    visual: {
      kind: "distribution",
      bins: [1, 3, 8, 15, 23, 17, 8, 5, 4, 2, 2, 1, 1, 1],
      max: 140,
      marker: 38,
    },
  },
  {
    value: 35,
    label: "Edge regions",
    detail: "Across six continents",
    context: "Six regions added this year",
    visual: {
      kind: "map",
      points: [
        [-122, 38],
        [-74, 41],
        [-47, -23],
        [0, 51],
        [4, 52],
        [8, 50],
        [37, -1],
        [103, 1],
        [139, 36],
        [151, -34],
        [77, 28],
      ],
    },
  },
];
function Chart({ v }: { v: StatVisual }) {
  if (v.kind === "map")
    return (
      <svg viewBox="0 0 180 84" fill="currentColor">
        <path
          opacity=".16"
          d="M5 18L25 8L59 12L53 26L38 29L32 38L24 34ZM44 42L63 51L52 74L46 59ZM84 21L107 9L171 16L148 32L138 41L129 31L119 38L109 27L96 29L91 23ZM78 35L87 29L108 36L98 57L91 60L89 47L78 43ZM147 55L161 51L168 63L151 65Z"
        />
        {v.points.map(([x, y], i) => (
          <circle key={i} cx={90 + x / 2} cy={42 - (y * 42) / 90} r="2" />
        ))}
      </svg>
    );
  const values =
    v.kind === "trend" ? v.values : v.kind === "uptime" ? v.days : v.bins;
  const max = Math.max(1, ...values),
    min = Math.min(0, ...values),
    step = 180 / Math.max(1, values.length);
  return (
    <svg viewBox="0 0 180 44" fill="currentColor">
      {v.kind === "trend" ? (
        <polyline
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          points={values
            .map(
              (n, i) =>
                (i * 180) / Math.max(1, values.length - 1) +
                "," +
                (42 - (40 * (n - min)) / (max - min)),
            )
            .join(" ")}
        />
      ) : (
        values.map((n, i) => {
          const h = Math.max(0, (42 * n) / max);
          return (
            <rect
              key={i}
              x={i * step}
              y={43 - h}
              width={step * 0.78}
              height={h}
              opacity={
                v.kind === "uptime"
                  ? n < 100
                    ? 1
                    : 0.2
                  : (i * v.max) / values.length < v.marker
                    ? 1
                    : 0.18
              }
            />
          );
        })
      )}
    </svg>
  );
}
function Reading({
  stat,
  run,
  duration,
  locale,
  delay,
}: {
  stat: Stat;
  run: boolean;
  duration: number;
  locale: string;
  delay: number;
}) {
  const el = useRef<HTMLSpanElement>(null);
  const format = useMemo(
    () => {
      const digits = Math.max(0, Math.min(20, Math.trunc(stat.decimals || 0)));
      const options = {
        notation: stat.notation,
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      };
      try {
        return new Intl.NumberFormat(locale, options);
      } catch {
        return new Intl.NumberFormat("en-US", options);
      }
    },
    [locale, stat.notation, stat.decimals],
  );
  const end = format.format(stat.value);
  useEffect(() => {
    const node = el.current;
    if (!node || !run || !duration) return;
    const player = animate(0, stat.value, {
      duration,
      delay,
      ease: easeOut,
      onUpdate: (n) => {
        node.textContent = format.format(n);
      },
      onComplete: () => {
        node.textContent = end;
      },
    });
    return () => player.stop();
  }, [run, duration, stat.value, format, delay, end]);
  return (
    <dd className={s.heading}>
      {stat.prefix}
      <span className={s.stack}>
        <span style={{ opacity: 0 }}>{end}</span>
        <span key={duration} aria-hidden ref={el}>
          {duration ? format.format(0) : end}
        </span>
      </span>
      <span className={s.title}>{stat.suffix}</span>
    </dd>
  );
}
export function StatsBand({
  stats = sample,
  title,
  description,
  duration = durations.spin * 2,
  layout = "plain",
  locale = "en-US",
  className = "",
}: StatsBandProps) {
  const root = useRef<HTMLDListElement>(null),
    id = useId(),
    reduced = useReducedMotion(),
    seen = useInView(root, { once: true });
  const seconds = reduced || !Number.isFinite(duration) ? 0 : Math.max(duration, 0),
    run = !seconds || seen;
  return (
    <section
      aria-labelledby={title ? id : undefined}
      aria-label={title ? undefined : "Key numbers"}
      className={s.root + " " + className}
    >
      {title && (
        <h2 className={s.title} id={id}>
          {title}
        </h2>
      )}
      {description && <p className={s.caption}>{description}</p>}
      <dl ref={root} className={layout === "divided" ? s.divided : undefined}>
        {stats.map((st, i) => {
          const delay = seconds ? i * durations.waveStep * 2 : 0;
          return (
            <motion.div
              tabIndex={st.context ? 0 : undefined}
              key={i + st.label}
              initial={false}
              animate={{ y: run ? 0 : 8, opacity: run ? 1 : 0 }}
              transition={seconds ? { ...presets.smooth, delay } : instant}
            >
              <dt className={s.title}>{st.label}</dt>
              <Reading
                stat={st}
                run={run}
                duration={seconds}
                locale={locale}
                delay={delay}
              />
              <dd className={s.caption}>
                {st.context && st.detail ? (
                  <span className={s.stack}>
                    <span>{st.detail}</span>
                    <span>{st.context}</span>
                  </span>
                ) : (
                  (st.detail ?? st.context)
                )}
              </dd>
              {st.visual && (
                <motion.dd
                  aria-hidden
                  className={s.chart}
                  initial={false}
                  animate={{
                    clipPath: run
                      ? "inset(0% 0% 0% 0%)"
                      : st.visual.kind === "distribution"
                        ? "inset(100% 0% 0% 0%)"
                        : "inset(0% 100% 0% 0%)",
                  }}
                  transition={
                    seconds
                      ? { duration: durations.swap, delay: delay + seconds / 2 }
                      : instant
                  }
                >
                  <Chart v={st.visual} />
                </motion.dd>
              )}
            </motion.div>
          );
        })}
      </dl>
    </section>
  );
}
export function StatsBandPreview() {
  const [layout, set] = useState<"divided" | "plain">("divided");
  return (
    <div className={s.frame}>
      <div className={s.title}>
        {(["Divided", "Plain"] as const).map((x, i) => (
          <button
            key={x}
            type="button"
            aria-pressed={layout === x.toLowerCase()}
            onClick={() => set(i ? "plain" : "divided")}
          >
            {x}
          </button>
        ))}
      </div>
      <StatsBand
        key={layout}
        title="Platform performance"
        description="Sample data · All regions"
        layout={layout}
      />
    </div>
  );
}
