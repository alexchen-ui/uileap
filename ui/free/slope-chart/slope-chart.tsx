"use client";
import {
  useId,
  useMemo,
  useState,
  useRef,
  useEffect,
  type Ref,
  type ReactNode,
} from "react";
import {
  motion,
  AnimatePresence,
  animate,
  useMotionValue,
  useTransform,
} from "motion/react";
import { presets, durations, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import s from "./slope-chart.module.css";
const tone = (i: number) =>
  i === 0
    ? "var(--studio-fill)"
    : "color-mix(in srgb,var(--ms-free-foreground) " +
      [76, 49, 62, 36, 23, 84][(i - 1) % 6] +
      "%,var(--ms-free-surface))";
export type SlopeItem = {
  key: string;
  label: string;
  start: number;
  end: number;
};
export type SlopeChartProps = {
  data: SlopeItem[];
  label: string;
  startLabel: string;
  endLabel: string;
  formatValue?: (v: number) => string;
  formatChange?: (delta: number, item: SlopeItem) => string;
  height?: number;
  highlightKey?: string | null;
  activeKey?: string | null;
  onActiveChange?: (v: string | null) => void;
  ranks?: boolean;
  emptyLabel?: string;
  className?: string;
  ref?: Ref<HTMLElement>;
};
function arrange(
  list: SlopeItem[],
  side: "start" | "end",
  scale: (n: number) => number,
  h: number,
) {
  const order = [...list].sort((a, b) => b[side] - a[side]);
  const pos = order.map((v) => scale(v[side]));
  for (let i = 1; i < pos.length; i++)
    pos[i] = Math.max(pos[i], pos[i - 1] + 22);
  let cap = h - 12;
  for (let i = pos.length - 1; i >= 0; i--) {
    pos[i] = Math.min(pos[i], cap);
    cap = pos[i] - 22;
  }
  return new Map(order.map((d, i) => [d.key, { y: pos[i], rank: i + 1 }]));
}
export function SlopeChart({
  data,
  label,
  startLabel,
  endLabel,
  formatValue = String,
  formatChange = (n) => (n > 0 ? "+" : "") + Number(n.toFixed(3)),
  height,
  highlightKey,
  activeKey,
  onActiveChange,
  ranks = true,
  emptyLabel = "No data",
  className = "",
  ref,
}: SlopeChartProps) {
  const [own, choose] = useState<string | null>(null),
    reduce = useReducedMotion(),
    plot = useRef<HTMLDivElement>(null);
  const active = activeKey === undefined ? own : activeKey;
  function select(k: string | null) {
    if (k === active) return;
    choose(k);
    onActiveChange?.(k);
  }
  const valid = data.filter(
      (v) => Number.isFinite(v.start) && Number.isFinite(v.end),
    ),
    values = valid.flatMap((v) => [v.start, v.end]);
  if (!valid.length)
    return (
      <figure
        ref={ref}
        className={s.chart + " " + className}
        aria-label={label}
      >
        {emptyLabel}
      </figure>
    );
  const h = Math.max(
      valid.length * 22 + 6,
      height ?? Math.max(200, 44 * valid.length),
    ),
    lo = Math.min(...values),
    hi = Math.max(...values);
  const y = (v: number) =>
    lo === hi ? h / 2 : 16 + ((hi - v) * (h - 32)) / (hi - lo);
  const a = arrange(valid, "start", y, h),
    b = arrange(valid, "end", y, h);
  const rows = valid
    .map((d) => {
      const left = a.get(d.key)!,
        right = b.get(d.key)!,
        move = left.rank - right.rank;
      return {
        ...d,
        left,
        right,
        move,
        y1: y(d.start),
        y2: y(d.end),
        change: formatChange(d.end - d.start, d),
        rankText: move
          ? (move > 0 ? "Up " : "Down ") +
            Math.abs(move) +
            " to rank " +
            right.rank
          : "Same rank",
      };
    })
    .sort((a, b) => a.right.rank - b.right.rank);
  const index = rows.findIndex((v) => v.key === active),
    current = rows[index],
    transition = reduce ? instant : presets.morph;
  function find(x: number, py: number) {
    const r = plot.current!.getBoundingClientRect(),
      p = Math.min(1, Math.max(0, (x - r.left) / r.width)),
      dist = (v: (typeof rows)[number]) =>
        Math.abs(v.y1 * (1 - p) + v.y2 * p - py + r.top);
    select(rows.reduce((near, v) => (dist(v) < dist(near) ? v : near)).key);
  }
  return (
    <figure ref={ref} className={s.chart + " " + className} aria-label={label}>
      <div
        role="group"
        aria-roledescription="slope chart"
        aria-label={
          label + ". Use arrow keys to explore " + endLabel + " order."
        }
        tabIndex={0}
        className={s.stage}
        data-ranks={ranks}
        onFocus={() => select(rows[0].key)}
        onBlur={() => select(null)}
        onKeyDown={(e) => {
          if (e.defaultPrevented || e.nativeEvent.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
          const n = {
            ArrowDown: index + 1,
            ArrowRight: index + 1,
            ArrowUp: index - 1,
            ArrowLeft: index - 1,
            Home: 0,
            End: rows.length - 1,
          }[e.key];
          if (e.key === "Escape" && current) {
            e.preventDefault();
            e.stopPropagation();
            select(null);
          }
          if (n !== undefined) {
            e.preventDefault();
            e.stopPropagation();
            select(rows[Math.min(rows.length - 1, Math.max(0, n))].key);
          }
        }}
        onPointerMove={(e) => {
          if (e.isPrimary && e.buttons <= 1 && (e.pointerType === "mouse" || e.buttons))
            find(e.clientX, e.clientY);
        }}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          e.currentTarget.focus({ preventScroll: true });
          if (e.pointerType !== "mouse")
            e.currentTarget.setPointerCapture(e.pointerId);
          find(e.clientX, e.clientY);
        }}
        onPointerLeave={() => select(null)}
        onPointerUp={(e) => {
          if (e.pointerType !== "mouse") select(null);
        }}
        onPointerCancel={() => select(null)}
      >
        <div className={s.plot} ref={plot} style={{ height: h }} aria-hidden>
          <span className={s.leftHead}>{startLabel}</span>
          <span className={s.rightHead}>{endLabel}</span>
          {rows.map((v, i) => {
            const strong = current ? v === current : v.key === highlightKey;
            return (
              <motion.div
                key={v.key}
                className={s.series}
                animate={{ opacity: current && !strong ? 0.21 : 1 }}
                initial={false}
                transition={transition}
                style={{
                  color: strong ? tone(0) : tone(3),
                  zIndex: strong ? 1 : 0,
                }}
              >
                <svg width="100%" height={h} overflow="visible">
                  <motion.line
                    x1="0%"
                    x2="100%"
                    stroke="currentColor"
                    strokeWidth={strong ? 2 : 1.4}
                    initial={
                      reduce ? false : { pathLength: 0, y1: v.y1, y2: v.y2 }
                    }
                    animate={{ y1: v.y1, y2: v.y2, pathLength: 1 }}
                    transition={
                      reduce
                        ? instant
                        : {
                            ...presets.morph,
                            pathLength: {
                              duration: durations.considered,
                              delay: i * durations.waveStep,
                            },
                          }
                    }
                  />
                  {[false, true].map((end) => {
                    const yy = end ? v.y2 : v.y1,
                      py = end ? v.right.y : v.left.y;
                    return (
                      <g key={String(end)}>
                        <motion.line
                          x1={end ? "100%" : "0%"}
                          x2={end ? "100%" : "0%"}
                          initial={false}
                          animate={{ y1: yy, y2: py }}
                          stroke="currentColor"
                          opacity={0.45}
                          transition={transition}
                        />
                        <motion.circle
                          cx={end ? "100%" : "0%"}
                          initial={reduce || !end ? false : { r: 0, cy: yy }}
                          animate={{ cy: yy, r: strong ? 4 : 3 }}
                          fill="currentColor"
                          stroke="var(--ms-free-surface)"
                          transition={
                            reduce
                              ? instant
                              : {
                                  ...transition,
                                  r: {
                                    ...presets.snappy,
                                    delay: end
                                      ? durations.considered +
                                        i * durations.waveStep
                                      : 0,
                                  },
                                }
                          }
                        />
                      </g>
                    );
                  })}
                </svg>
                <motion.div
                  className={s.start}
                  initial={false}
                  animate={{ y: v.left.y - 10 }}
                  transition={transition}
                >
                  <span>{v.label}</span>
                  {formatValue(v.start)}
                </motion.div>
                <motion.div
                  className={s.end}
                  initial={reduce ? false : { opacity: 0, y: v.right.y - 10 }}
                  animate={{ y: v.right.y - 10, opacity: 1 }}
                  transition={
                    reduce
                      ? instant
                      : {
                          ...presets.morph,
                          opacity: {
                            delay:
                              durations.considered + i * durations.waveStep,
                          },
                        }
                  }
                >
                  {formatValue(v.end)}
                  {ranks && (
                    <motion.span
                      key={v.move}
                      initial={
                        reduce
                          ? false
                          : { y: Math.sign(v.move) * 9, opacity: 0 }
                      }
                      animate={{ y: 0, opacity: 1 }}
                      transition={transition}
                    >
                      {v.move
                        ? (v.move > 0 ? "↑" : "↓") + Math.abs(v.move)
                        : "–"}
                    </motion.span>
                  )}
                </motion.div>
              </motion.div>
            );
          })}
        </div>
        {current && (
          <motion.div
            className={s.tip}
            role="tooltip"
            initial={false}
            animate={{
              y:
                (current.y1 + current.y2) / 2 +
                (current.y1 + current.y2 > h ? -55 : 45),
            }}
            transition={transition}
          >
            <strong>{current.label}</strong> · {formatValue(current.start)} →{" "}
            {formatValue(current.end)}
            <br />
            {current.change} · {current.rankText}
          </motion.div>
        )}
      </div>
      <div className={s.sr}>
        <div role="status">
          {current &&
            [
              current.label,
              formatValue(current.start),
              formatValue(current.end),
              current.change,
              current.rankText,
            ].join(", ")}
        </div>
        <table>
          <caption>{label}</caption>
          <thead>
            <tr>
              <th>Item</th>
              <th>{startLabel}</th>
              <th>{endLabel}</th>
              <th>Change</th>
              <th>Rank</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((v) => (
              <tr key={v.key}>
                <th>{v.label}</th>
                <td>{formatValue(v.start)}</td>
                <td>{formatValue(v.end)}</td>
                <td>{v.change}</td>
                <td>{v.rankText}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
const groups = ["Americas", "Europe", "APAC"];
const rates = [
  [
    [3.1, 4.6],
    [3.4, 3.6],
    [3.9, 3.7],
    [2.6, 3.2],
    [2.8, 2.5],
    [1.9, 1.3],
  ],
  [
    [2.7, 4.1],
    [3, 3.3],
    [3.5, 3.4],
    [2.9, 2.8],
    [2.2, 2.4],
    [1.6, 1.1],
  ],
  [
    [3.8, 3.2],
    [3.1, 4.2],
    [2.9, 3.7],
    [2.7, 2],
    [2.3, 3.1],
    [1.5, 2.1],
  ],
];
export function SlopeChartPreview() {
  const [idx, set] = useState(0);
  return (
    <div className={s.frame}>
      <div className={s.header}>
        <div>
          <strong>Conversion by channel</strong>
          <small>Q1 to Q2 2026</small>
        </div>
        <div className={s.tab}>
          {groups.map((v, i) => (
            <button
              key={v}
              type="button"
              aria-pressed={i === idx}
              onClick={() => set(i)}
            >
              {v}
            </button>
          ))}
        </div>
      </div>
      <SlopeChart
        data={[
          "Email",
          "Organic",
          "Direct",
          "Referral",
          "Paid search",
          "Paid social",
        ].map((label, i) => ({
          label,
          key: label,
          start: rates[idx][i][0],
          end: rates[idx][i][1],
        }))}
        label={"Conversion by channel, " + groups[idx]}
        startLabel="Q1"
        endLabel="Q2"
        highlightKey="Email"
        ranks={false}
        formatValue={(v) => v.toFixed(1) + "%"}
        formatChange={(v) => (v > 0 ? "+" : "") + v.toFixed(1) + " pts"}
      />
    </div>
  );
}
