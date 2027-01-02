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
import s from "./ridgeline.module.css";
const tone = (i: number) =>
  i === 0
    ? "var(--studio-fill)"
    : "color-mix(in srgb,var(--ms-free-foreground) " +
      [76, 49, 62, 36, 23, 84][(i - 1) % 6] +
      "%,var(--ms-free-surface))";
export type RidgelineSeries = { id: string; label: string; values: number[] };
export type RidgelineProps = {
  series: RidgelineSeries[];
  label: string;
  unit?: string;
  formatValue?: (v: number) => string;
  domain?: [number, number];
  overlap?: number;
  rowHeight?: number;
  bandwidth?: number;
  tint?: boolean;
  active?: string | null;
  defaultActive?: string | null;
  onActiveChange?: (id: string | null) => void;
  emptyLabel?: string;
  className?: string;
  ref?: Ref<HTMLElement>;
};
function distributions(
  series: RidgelineSeries[],
  domain?: [number, number],
  bandwidth?: number,
) {
  const sorted = series
    .map((d) => ({
      ...d,
      values: d.values.filter(Number.isFinite).sort((a, b) => a - b),
    }))
    .filter((d) => d.values.length);
  const a = Math.min(...sorted.map((d) => d.values[0])),
    b = Math.max(...sorted.map((d) => d.values[d.values.length - 1]));
  const pad = Math.max((b - a) * 0.1, 0.5),
    lo = domain?.[0] ?? a - pad,
    hi = domain && domain[1] > lo ? domain[1] : Math.max(b + pad, lo + 1);
  let max = 0;
  const rows = sorted.map((d) => {
    const values = d.values,
      n = values.length;
    const percentile = (q: number) => {
      const k = (n - 1) * q,
        f = Math.floor(k);
      return values[f] + (values[Math.ceil(k)] - values[f]) * (k - f);
    };
    const q1 = percentile(0.25),
      q3 = percentile(0.75),
      median = percentile(0.5),
      mean = values.reduce((z, v) => z + v, 0) / n;
    const sd = Math.sqrt(
      values.reduce((z, v) => z + (v - mean) ** 2, 0) / Math.max(1, n - 1),
    );
    const radius =
      bandwidth && bandwidth > 0
        ? bandwidth
        : Math.max(
            (hi - lo) / 95,
            0.9 * (Math.min(sd, (q3 - q1) / 1.34) || sd) * Math.pow(n, -0.2),
          );
    const samples = Array.from({ length: 96 }, (_, i) => {
      const x = lo + ((hi - lo) * i) / 95;
      const y =
        values.reduce(
          (z, v) => z + Math.exp(-0.5 * ((v - x) / radius) ** 2),
          0,
        ) /
        (radius * n);
      max = Math.max(max, y);
      return y;
    });
    return {
      ...d,
      samples,
      median,
      q1,
      q3,
      min: values[0],
      max: values[n - 1],
      n,
    };
  });
  return { lo, hi, rows, max: max || 1 };
}
export function Ridgeline({
  series,
  label,
  unit = "",
  formatValue = (v) => Number(v.toFixed(1)) + unit,
  domain,
  overlap = 2.4,
  rowHeight = 30,
  bandwidth,
  tint = true,
  active,
  defaultActive = null,
  onActiveChange,
  emptyLabel = "No data yet",
  className = "",
  ref,
}: RidgelineProps) {
  const reduce = useReducedMotion(),
    [own, set] = useState(defaultActive),
    [cursor, point] = useState<number | null>(null),
    [width, resize] = useState(400),
    el = useRef<HTMLDivElement>(null),
    id = useId();
  useEffect(() => {
    const e = el.current!;
    const ro = new ResizeObserver(() => resize(e.clientWidth));
    ro.observe(e);
    resize(e.clientWidth);
    return () => ro.disconnect();
  }, []);
  const { lo, hi, rows, max } = useMemo(
    () => distributions(series, domain, bandwidth),
    [series, domain?.[0], domain?.[1], bandwidth],
  );
  const row = Math.max(20, rowHeight),
    rise = Math.max(1, overlap) * row,
    offset = rise + 10,
    h = offset + Math.max(rows.length - 1, 0) * row;
  const value = active === undefined ? own : active,
    at = rows.findIndex((d) => d.id === value),
    selected = rows[at];
  const px = (v: number) =>
    Math.min(1, Math.max(0, (v - lo) / (hi - lo))) * 950;
  const reading = Math.max(lo, Math.min(hi, cursor ?? selected?.median ?? lo));
  const raw = (hi - lo) / (width > 440 ? 10 : 5),
    power = 10 ** Math.floor(Math.log10(raw || 1)),
    step = ([1, 2, 5, 10].find((x) => x * power >= raw) ?? 10) * power;
  const ticks = rows.length
    ? Array.from(
        {
          length: Math.max(0, Math.floor(hi / step) - Math.ceil(lo / step) + 1),
        },
        (_, i) => (Math.ceil(lo / step) + i) * step,
      )
    : [];
  function select(next: number, x: number | null) {
    const key = rows[next]?.id ?? null;
    if (key !== value) {
      set(key);
      onActiveChange?.(key);
    }
    point(x);
  }
  function pick(x: number, y: number) {
    const box = el.current!.getBoundingClientRect(),
      pos = Math.min(1, Math.max(0, (x - box.left) / box.width)),
      py = y - box.top;
    let i = Math.min(
      rows.length - 1,
      Math.max(0, Math.ceil((py - offset) / row)),
    );
    for (let j = rows.length - 1; j >= 0; j--) {
      const dy = offset + j * row - py;
      if (
        dy >= 0 &&
        dy <= (rows[j].samples[Math.round(pos * 95)] / max) * rise
      ) {
        i = j;
        break;
      }
    }
    select(i, lo + pos * (hi - lo));
  }
  const transition = reduce ? instant : presets.smooth;
  const path = (i: number, flat = false) =>
    "M0 0 " +
    rows[i].samples
      .map((v, j) => "L" + j * 10 + " " + (flat ? 0 : (-v / max) * rise))
      .join(" ") +
    " L950 0Z";
  const describe = (d: (typeof rows)[number]) =>
    [
      d.label,
      "Median " + formatValue(d.median),
      "Middle half " + formatValue(d.q1) + " to " + formatValue(d.q3),
      "Range " + formatValue(d.min) + " to " + formatValue(d.max),
      d.n + " observations",
    ].join(", ");
  return (
    <figure className={s.chart + " " + className} ref={ref} aria-label={label}>
      <div
        role="group"
        aria-label={
          label +
          ". Up and down select a ridge. Left and right change the reading."
        }
        tabIndex={rows.length ? 0 : -1}
        className={s.stage}
        onBlur={() => select(-1, null)}
        onKeyDown={(e) => {
          if (e.defaultPrevented || e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
          let i = Math.max(0, at),
            x: number | null = null;
          switch (e.key) {
            case "Home":
              i = 0;
              break;
            case "End":
              i = rows.length - 1;
              break;
            case "ArrowDown":
              i = Math.min(rows.length - 1, at + 1);
              break;
            case "ArrowUp":
              i = Math.max(0, at - 1);
              break;
            case "ArrowLeft":
            case "ArrowRight":
              x =
                at < 0
                  ? null
                  : Math.max(
                      lo,
                      Math.min(
                        hi,
                        reading + step * (e.key === "ArrowRight" ? 1 : -1),
                      ),
                    );
              break;
            case "Escape":
              if (at < 0) return;
              i = -1;
              break;
            default:
              return;
          }
          e.preventDefault();
          e.stopPropagation();
          select(i, x);
        }}
      >
        <div
          ref={el}
          style={{ height: rows.length ? h : 0 }}
          className={s.plot}
          onPointerMove={(e) => {
            if (e.isPrimary && e.buttons <= 1 && (e.pointerType === "mouse" || e.buttons))
              pick(e.clientX, e.clientY);
          }}
          onPointerDown={(e) => {
            if (e.isPrimary && e.button === 0) pick(e.clientX, e.clientY);
          }}
          onPointerCancel={() => select(-1, null)}
          onPointerLeave={(e) => {
            if (e.pointerType === "mouse") select(-1, null);
          }}
        >
          {ticks.map((t) => (
            <div className={s.tick} key={t} style={{ left: px(t) / 9.5 + "%" }}>
              <span>{formatValue(t)}</span>
            </div>
          ))}
          {rows.map((d, i) => (
            <span
              key={d.id}
              className={s.axis}
              style={{
                top: offset + i * row - 10,
                opacity: !selected || d === selected ? 1 : 0.5,
              }}
            >
              {d.label}
            </span>
          ))}
          {rows.length > 0 && (
            <svg
              width="100%"
              height={h}
              viewBox={"0 0 950 " + h}
              preserveAspectRatio="none"
              aria-hidden
            >
              {rows.map((d, i) => (
                <motion.path
                  key={d.id}
                  transform={"translate(0 " + (offset + i * row) + ")"}
                  initial={reduce ? false : { d: path(i, true) }}
                  animate={{
                    d: path(i),
                    opacity:
                      selected?.id === d.id ? 0.18 : selected?.id ? 0.44 : 1,
                  }}
                  transition={
                    reduce
                      ? instant
                      : {
                          ...presets.smooth,
                          delay: (i * durations.waveStep) / 2,
                        }
                  }
                  stroke={tone(2)}
                  vectorEffect="non-scaling-stroke"
                  strokeWidth={0.8}
                  fill={
                    tint
                      ? "color-mix(in srgb,var(--studio-fill) " +
                        (12 + px(d.median) / 19) +
                        "%,var(--ms-free-surface))"
                      : "var(--ms-free-surface)"
                  }
                />
              ))}
              {selected && (
                <g transform={"translate(0 " + (offset + at * row) + ")"}>
                  <motion.g
                    key={selected.id}
                    initial={reduce ? false : { y: 0 }}
                    animate={{ y: -6 }}
                    transition={transition}
                  >
                    <defs>
                      <clipPath id={id}>
                        <path d={path(at)} />
                      </clipPath>
                    </defs>
                    <path
                      d={path(at)}
                      fill="var(--ms-free-surface)"
                      stroke={tone(0)}
                      vectorEffect="non-scaling-stroke"
                    />
                    <g clipPath={"url(#" + id + ")"}>
                      <rect
                        x={px(selected.q1)}
                        y={-rise}
                        width={Math.max(1, px(selected.q3) - px(selected.q1))}
                        height={rise}
                        fill={tone(0)}
                        opacity={0.28}
                      />
                      <line
                        x1={px(selected.median)}
                        x2={px(selected.median)}
                        y1={-rise}
                        y2={0}
                        stroke={tone(0)}
                        strokeWidth={3}
                      />
                    </g>
                    <line
                      x1={px(reading)}
                      x2={px(reading)}
                      y1={-rise}
                      y2={0}
                      stroke={tone(0)}
                      strokeDasharray="3 4"
                      vectorEffect="non-scaling-stroke"
                    />
                  </motion.g>
                </g>
              )}
            </svg>
          )}
        </div>
        {!rows.length && emptyLabel}
        {selected && (
          <motion.div
            role="tooltip"
            className={s.tip}
            initial={false}
            animate={{
              x: Math.max(
                0,
                Math.min(width - 184, (px(reading) / 950) * width - 90),
              ),
              y: Math.max(
                0,
                offset + at * row + (at >= rows.length / 2 ? -156 : 12),
              ),
            }}
            transition={transition}
          >
            <strong>{selected.label}</strong>
            <div>Median {formatValue(selected.median)}</div>
            <div>
              Middle half {formatValue(selected.q1)} to{" "}
              {formatValue(selected.q3)}
            </div>
            <div>
              Range {formatValue(selected.min)} to {formatValue(selected.max)}
            </div>
            <div>
              {Math.round(
                (selected.values.filter((v) => v <= reading).length /
                  selected.n) *
                  100,
              )}
              % at or below {formatValue(reading)}
            </div>
          </motion.div>
        )}
      </div>
      {tint && rows.length > 0 && (
        <div className={s.scale}>
          Median {formatValue(lo)}
          {Array.from({ length: 7 }, (_, i) => (
            <i
              key={i}
              className={s.dot}
              style={{ background: tone(0), opacity: (i + 1) / 7 }}
            />
          ))}
          {formatValue(hi)}
        </div>
      )}
      <div className={s.sr}>
        <span role="status">
          {selected && describe(selected) + ", reading " + formatValue(reading)}
        </span>
        <table>
          <caption>{label}</caption>
          <thead>
            <tr>
              {[
                "Series",
                "Median",
                "First quartile",
                "Third quartile",
                "Lowest",
                "Highest",
                "Count",
              ].map((x) => (
                <th key={x}>{x}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((v) => (
              <tr key={v.id}>
                <th>{v.label}</th>
                {[v.median, v.q1, v.q3, v.min, v.max].map((a, i) => (
                  <td key={i}>{formatValue(a)}</td>
                ))}
                <td>{v.n}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
const cities = ["Zurich", "Lisbon", "Denver"],
  months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
export function RidgelinePreview() {
  const [city, choose] = useState(0);
  const series = useMemo(
    () =>
      months.map((label, i) => ({
        id: label,
        label,
        values: Array.from(
          { length: new Date(Date.UTC(2025, i + 1, 0)).getUTCDate() },
          (_, j) => {
            const base =
              [14, 21, 16][city] -
              [11, 7, 15][city] * Math.cos((i * Math.PI) / 6);
            return (
              base +
              [4, 2, 6][city] *
                (Math.sin(i + j * 2.14) + 0.68 * Math.sin(j * 0.68 + i * 5))
            );
          },
        ),
      })),
    [city],
  );
  return (
    <div className={s.frame}>
      <div className={s.header}>
        <div>
          <strong>Daily highs</strong>
          <small>2025 · °C</small>
        </div>
        <div className={s.tab}>
          {cities.map((v, i) => (
            <button
              key={v}
              type="button"
              aria-pressed={i === city}
              onClick={() => choose(i)}
            >
              {v}
            </button>
          ))}
        </div>
      </div>
      <Ridgeline
        label={"Daily high temperatures in " + cities[city] + ", sample data"}
        series={series}
        unit="°"
        domain={[-10, 40]}
      />
    </div>
  );
}
