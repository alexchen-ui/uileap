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
import s from "./streamgraph.module.css";
const tone = (i: number) =>
  i === 0
    ? "var(--studio-fill)"
    : "color-mix(in srgb,var(--ms-free-foreground) " +
      [76, 49, 62, 36, 23, 84][(i - 1) % 6] +
      "%,var(--ms-free-surface))";
export type StreamgraphSeries = { key: string; label: string; color?: string };
export type StreamgraphDatum = {
  key: string;
  label: string;
  axisLabel?: string;
  values: Record<string, number | undefined>;
};
export type StreamgraphProps = {
  data: StreamgraphDatum[];
  series: StreamgraphSeries[];
  label: string;
  unit?: string;
  height?: number;
  offset?: "wiggle" | "silhouette" | "zero";
  formatValue?: (value: number, series: StreamgraphSeries) => string;
  hiddenSeries?: string[];
  defaultHiddenSeries?: string[];
  onHiddenSeriesChange?: (keys: string[]) => void;
  onActiveChange?: (index: number | null, key: string | null) => void;
  legend?: boolean;
  directLabels?: boolean;
  categoryLabel?: string;
  emptyLabel?: string;
  className?: string;
  ref?: Ref<HTMLElement>;
};
const sampleCount = 161;
function amount(d: StreamgraphDatum, key: string) {
  const v = d.values[key] ?? 0;
  return Number.isFinite(v) ? Math.max(0, v) : 0;
}
function bands(
  data: StreamgraphDatum[],
  series: StreamgraphSeries[],
  hidden: string[],
  mode: StreamgraphProps["offset"],
  height: number,
) {
  if (!data.length || !series.length) return [];
  const stack = series
    .map((line, i) => ({
      line,
      i,
      weight: mode === "zero" ? i : i % 2 ? i : -i,
    }))
    .sort((a, b) => a.weight - b.weight);
  const values = stack.map(({ line }) =>
    Array.from({ length: sampleCount }, (_, j) => {
      if (hidden.includes(line.key)) return 0;
      const u = (j * (data.length - 1)) / (sampleCount - 1),
        a = Math.floor(u),
        t = u - a;
      const smooth = t * t * (3 - 2 * t);
      return (
        amount(data[a], line.key) * (1 - smooth) +
        amount(data[Math.ceil(u)], line.key) * smooth
      );
    }),
  );
  const totals = values[0].map((_, j) =>
    values.reduce((x, row) => x + row[j], 0),
  );
  const floor = totals.map((sum) => (mode === "zero" ? 0 : -sum / 2));
  if (mode === "wiggle")
    for (let j = 1; j < sampleCount; j++) {
      let shift = 0,
        delta = 0;
      for (const row of values) {
        const dv = row[j] - row[j - 1];
        shift += row[j] * (delta + dv / 2);
        delta += dv;
      }
      floor[j] = floor[j - 1] - shift / (totals[j] || 1);
    }
  const min = Math.min(...floor),
    range = Math.max(...floor.map((v, i) => v + totals[i])) - min || 1;
  const y = (v: number) => height - 5 - ((height - 10) * (v - min)) / range;
  return stack.map(({ line, i }, k) => {
    const low = floor.map(y),
      high = floor.map((v, j) => {
        floor[j] += values[k][j];
        return y(floor[j]);
      });
    const path = (flat = false) =>
      "M" +
      high.map((v, j) => j * 5 + "," + (flat ? height / 2 : v)).join(" L") +
      " L" +
      low
        .map((v, j) => j * 5 + "," + (flat ? height / 2 : v))
        .reverse()
        .join(" L") +
      "Z";
    const peak = values[k].reduce(
      (best, v, j) => (v > values[k][best] ? j : best),
      0,
    );
    return {
      line,
      low,
      high,
      path: path(),
      flat: path(true),
      peak,
      color: line.color ?? tone(i),
    };
  });
}
export function Streamgraph({
  data,
  series,
  label,
  unit = "",
  height = 260,
  offset = "wiggle",
  formatValue,
  hiddenSeries,
  defaultHiddenSeries = [],
  onHiddenSeriesChange,
  onActiveChange,
  legend = true,
  directLabels = true,
  categoryLabel = "Date",
  emptyLabel = "No data for this range",
  className = "",
  ref,
}: StreamgraphProps) {
  const [off, set] = useState(defaultHiddenSeries),
    [hover, peek] = useState<string | null>(null),
    [read, move] = useState<{ date: string; key: string | null } | null>(null),
    el = useRef<HTMLDivElement>(null),
    [width, resize] = useState(400),
    reduce = useReducedMotion();
  useEffect(() => {
    const e = el.current!;
    const ro = new ResizeObserver(() => resize(e.clientWidth));
    ro.observe(e);
    resize(e.clientWidth);
    return () => ro.disconnect();
  }, []);
  const hidden = hiddenSeries ?? off,
    h = Math.max(100, height),
    all = useMemo(
      () => bands(data, series, hidden, offset, h),
      [data, series, hidden, offset, h],
    );
  const shown = all.filter((v) => !hidden.includes(v.line.key)),
    idx = data.findIndex((d) => d.key === read?.date),
    visible = shown.map((v) => v.line.key);
  const candidate = hover ?? (idx >= 0 ? read?.key : null);
  const active = candidate && visible.includes(candidate) ? candidate : null,
    point = data[idx],
    transition = reduce ? instant : presets.smooth;
  const pos = (i: number) =>
      data.length === 1 ? 0.5 : i / Math.max(1, data.length - 1),
    total = point ? visible.reduce((n, k) => n + amount(point, k), 0) : 0;
  const fmt = (v: number, line: StreamgraphSeries) =>
    formatValue?.(v, line) ?? v.toLocaleString("en-US") + unit;
  function inspect(i: number, key: string | null) {
    if (i < 0 || !data.length) {
      move(null);
      onActiveChange?.(null, null);
      return;
    }
    const n = Math.min(data.length - 1, i);
    move({ date: data[n].key, key });
    onActiveChange?.(n, key);
  }
  function pick(x: number, y: number) {
    const box = el.current!.getBoundingClientRect(),
      fraction = Math.max(0, Math.min(1, (x - box.left) / box.width)),
      j = Math.round(fraction * (sampleCount - 1));
    const layer = shown.find(
      (b) => b.high[j] <= y - box.top && y - box.top <= b.low[j],
    );
    inspect(Math.round(fraction * (data.length - 1)), layer?.line.key ?? null);
  }
  const labels: number[] = [];
  for (let i = data.length - 1; i >= 0; i--) {
    if (
      data[i].axisLabel &&
      (labels.length === 0 ||
        (pos(labels[labels.length - 1]) - pos(i)) * width >= 66)
    )
      labels.push(i);
  }
  return (
    <figure ref={ref} className={s.chart + " " + className} aria-label={label}>
      {legend && series.length > 1 && (
        <div
          className={s.legend}
          role="group"
          aria-label={label + " layers"}
          onPointerLeave={() => peek(null)}
        >
          {series.map((line, i) => (
            <button
              type="button"
              key={line.key}
              aria-pressed={!hidden.includes(line.key)}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") peek(line.key);
              }}
              onFocus={(e) => {
                if (e.currentTarget.matches(":focus-visible")) peek(line.key);
              }}
              onBlur={() => peek(null)}
              onClick={() => {
                const next = hidden.includes(line.key)
                  ? hidden.filter((k) => k !== line.key)
                  : [...hidden, line.key];
                set(next);
                peek(null);
                onHiddenSeriesChange?.(next);
                inspect(-1, null);
              }}
            >
              <i
                className={s.dot}
                style={{ background: line.color ?? tone(i) }}
              />
              {line.label}
            </button>
          ))}
        </div>
      )}
      <div
        ref={el}
        className={s.plot}
        style={{ height: h }}
        role="group"
        tabIndex={data.length ? 0 : -1}
        aria-roledescription="stream graph"
        aria-label={
          label +
          ". Left and right move through time. Up and down change layers."
        }
        onFocus={() => inspect(data.length - 1, null)}
        onBlur={() => inspect(-1, null)}
        onPointerMove={(e) => {
          if (e.isPrimary && e.buttons <= 1 && (e.pointerType === "mouse" || e.buttons))
            pick(e.clientX, e.clientY);
        }}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          e.currentTarget.focus({ preventScroll: true });
          if (e.pointerType !== "mouse")
            e.currentTarget.setPointerCapture(e.pointerId);
          pick(e.clientX, e.clientY);
        }}
        onPointerUp={(e) => {
          if (e.pointerType !== "mouse") inspect(-1, null);
        }}
        onPointerLeave={() => inspect(-1, null)}
        onPointerCancel={() => inspect(-1, null)}
        onKeyDown={(e) => {
          if (e.defaultPrevented || e.nativeEvent.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
          const last = data.length - 1,
            base = idx < 0 ? last : idx,
            page = Math.max(1, Math.round(data.length / 6)),
            rank = visible.indexOf(read?.key ?? "");
          const n = {
            Home: 0,
            End: last,
            PageUp: base + page,
            PageDown: base - page,
            ArrowLeft: base - 1,
            ArrowRight: base + 1,
          }[e.key];
          if (n !== undefined) {
            e.preventDefault();
            e.stopPropagation();
            inspect(Math.max(0, n), read?.key ?? null);
          } else if (e.key === "Escape" && read) {
            e.preventDefault();
            e.stopPropagation();
            inspect(-1, null);
          }
          else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
            e.preventDefault();
            e.stopPropagation();
            const up = e.key === "ArrowUp";
            inspect(
              base,
              visible[
                rank < 0
                  ? up
                    ? visible.length - 1
                    : 0
                  : Math.min(
                      visible.length - 1,
                      Math.max(0, rank + (up ? 1 : -1)),
                    )
              ] ?? null,
            );
          }
        }}
      >
        {all.length > 0 && (
          <svg
            width="100%"
            height={h}
            preserveAspectRatio="none"
            viewBox={"0 0 800 " + h}
            aria-hidden
          >
            {all.map((b) => (
              <motion.path
                key={b.line.key}
                initial={reduce ? false : { d: b.flat }}
                animate={{
                  d: b.path,
                  opacity: hidden.includes(b.line.key)
                    ? 0
                    : active &&
                        visible.includes(active) &&
                        active !== b.line.key
                      ? 0.24
                      : 1,
                }}
                fill={b.color}
                stroke="var(--ms-free-surface)"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
                transition={transition}
              />
            ))}
          </svg>
        )}
        {!shown.length && <div className={s.empty}>{emptyLabel}</div>}
        {directLabels &&
          shown.map(({ line, low, high, peak }) => {
            const len = line.label.length * 7 + 14,
              center = Math.min(
                width - len / 2,
                Math.max(len / 2, (peak * width) / (sampleCount - 1)),
              );
            const a = Math.max(
                0,
                Math.floor(((center - len / 2) * (sampleCount - 1)) / width),
              ),
              b =
                Math.ceil(((center + len / 2) * (sampleCount - 1)) / width) + 1;
            const top = Math.max(...high.slice(a, b)),
              bottom = Math.min(...low.slice(a, b));
            if (width < len * 2 || bottom - top < 15) return null;
            return (
              <motion.span
                aria-hidden
                key={line.key}
                className={s.name}
                initial={false}
                animate={{
                  x: center - len / 2,
                  y: (top + bottom) / 2 - 9,
                  opacity: active && active !== line.key ? 0.2 : 1,
                }}
                style={{ width: len }}
                transition={transition}
              >
                {line.label}
              </motion.span>
            );
          })}
        {point && shown.length > 0 && (
          <>
            <motion.i
              className={s.hair}
              initial={false}
              animate={{ x: pos(idx) * (width - 1) }}
              transition={transition}
            />
            <motion.div
              className={s.tip}
              role="tooltip"
              initial={false}
              animate={{
                x: Math.max(
                  0,
                  Math.min(
                    width - 190,
                    pos(idx) * width + (pos(idx) > 0.5 ? -200 : 10),
                  ),
                ),
              }}
              transition={transition}
            >
              <strong>{point.label}</strong>
              {[...shown].reverse().map(({ line, color }) => (
                <div
                  key={line.key}
                  style={{ opacity: active && active !== line.key ? 0.7 : 1 }}
                >
                  <i className={s.dot} style={{ background: color }} />
                  {line.label}
                  <span>{fmt(amount(point, line.key), line)}</span>
                </div>
              ))}
              <div>
                Total{" "}
                <span>
                  {total.toLocaleString("en-US")}
                  {unit}
                </span>
              </div>
            </motion.div>
          </>
        )}
      </div>
      <div className={s.axis}>
        {labels.map((i) => (
          <span
            key={data[i].key}
            style={{ left: Math.max(8, Math.min(92, pos(i) * 100)) + "%" }}
          >
            {data[i].axisLabel}
          </span>
        ))}
      </div>
      <div className={s.sr}>
        <span role="status">
          {point &&
            [
              point.label,
              ...shown
                .filter((b) => !active || b.line.key === active)
                .map(
                  ({ line }) =>
                    line.label + " " + fmt(amount(point, line.key), line),
                ),
              "Total " + total + unit,
            ].join(", ")}
        </span>
        <table>
          <caption>{label}</caption>
          <thead>
            <tr>
              <th>{categoryLabel}</th>
              {series.map((v) => (
                <th key={v.key}>{v.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.key}>
                <th>{d.label}</th>
                {series.map((v) => (
                  <td key={v.key}>{fmt(amount(d, v.key), v)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
const topics = [
  "Bugs",
  "Billing",
  "Integrations",
  "Onboarding",
  "Account access",
  "Feature requests",
].map((label, i) => ({
  key: label,
  label,
  color: [
    "var(--ms-chart-primary,#4875dc)",
    "var(--ms-chart-secondary,#9762b9)",
    "var(--ms-chart-tertiary,#dd9c32)",
    "var(--ms-chart-fourth,#149d9a)",
    tone(2),
    tone(5),
  ][i],
}));
const weeks = Array.from({ length: 52 }, (_, i) => {
  const day = new Date(Date.UTC(2025, 8, 22 + i * 7)),
    short = day.toLocaleString("en-US", { month: "short", timeZone: "UTC" });
  return {
    key: day.toISOString(),
    label:
      "Week of " + short + " " + day.getUTCDate() + ", " + day.getUTCFullYear(),
    axisLabel: day.getUTCDate() <= 7 ? short : undefined,
    values: Object.fromEntries(
      topics.map(({ key }, j) => [
        key,
        Math.round(
          [114, 72, 61, 55, 33, 77][j] *
            (1 +
              0.19 * Math.sin(0.37 * i + 2 * j) +
              0.07 * Math.cos(i * 1.5 + j) +
              0.65 * Math.exp(-(((i - 12 - 11 * (j % 3)) / 1.6) ** 2))),
        ),
      ]),
    ),
  };
});
export function StreamgraphPreview() {
  const [n, set] = useState(52),
    data = useMemo(() => weeks.slice(-n), [n]);
  return (
    <div className={s.frame}>
      <div className={s.header}>
        <div>
          <strong>Support tickets by topic</strong>
          <small>
            {data
              .reduce(
                (a, d) =>
                  a + Object.values(d.values).reduce((z, v) => z + v, 0),
                0,
              )
              .toLocaleString("en-US")}{" "}
            tickets
          </small>
        </div>
        <div className={s.tab}>
          {[13, 26, 52].map((v, i) => (
            <button
              key={v}
              type="button"
              aria-pressed={n === v}
              onClick={() => set(v)}
            >
              {["3M", "6M", "1Y"][i]}
            </button>
          ))}
        </div>
      </div>
      <Streamgraph
        data={data}
        series={topics}
        label="Support tickets by topic"
      />
    </div>
  );
}
