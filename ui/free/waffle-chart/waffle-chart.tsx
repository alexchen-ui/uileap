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
import s from "./waffle-chart.module.css";
const tone = (i: number) =>
  i === 0
    ? "var(--studio-fill)"
    : "color-mix(in srgb,var(--ms-free-foreground) " +
      [76, 49, 62, 36, 23, 84][(i - 1) % 6] +
      "%,var(--ms-free-surface))";
export type WaffleCategory = {
  key: string;
  label: string;
  value: number;
  color?: string;
};
export type WaffleChartProps = {
  data: WaffleCategory[];
  label: string;
  rows?: number;
  columns?: number;
  unit?: string;
  decimals?: number;
  legend?: boolean;
  activeKey?: string | null;
  defaultActiveKey?: string | null;
  onActiveChange?: (key: string | null) => void;
  accentKey?: string | null;
  emptyLabel?: string;
  formatValue?: (value: number, item: WaffleCategory) => string;
  className?: string;
  ref?: Ref<HTMLElement>;
};
function Share({ value, places }: { value: number; places: number }) {
  const v = useMotionValue(value),
    reduce = useReducedMotion(),
    formatted = useTransform(v, (x) => x.toFixed(places) + "%");
  useEffect(() => {
    if (reduce) {
      v.jump(value);
      return;
    }
    const a = animate(v, value, presets.smooth);
    return () => a.stop();
  }, [value, v, reduce]);
  return <motion.span>{formatted}</motion.span>;
}
const dimension = (n: number) =>
  Number.isFinite(n) ? Math.max(1, Math.min(100, Math.floor(n))) : 10;
export function WaffleChart({
  data,
  label,
  rows = 10,
  columns = 10,
  unit = "",
  formatValue,
  legend = true,
  decimals = 0,
  activeKey,
  defaultActiveKey = null,
  accentKey = data[0]?.key,
  onActiveChange,
  emptyLabel = "No data",
  className = "",
  ref,
}: WaffleChartProps) {
  const [local, pin] = useState(defaultActiveKey),
    [slot, set] = useState<number | null>(null),
    [hover, peek] = useState<string | null>(null),
    reduce = useReducedMotion();
  const [previous, remember] = useState<{ key: string; id: number }[]>([]);
  const r = dimension(rows),
    cols = dimension(columns),
    count = r * cols,
    places = Math.min(8, Math.max(0, decimals));
  const values = data.map((d) =>
      Number.isFinite(d.value) ? Math.max(0, d.value) : 0,
    ),
    sum = values.reduce((a, b) => a + b, 0);
  if (!sum)
    return (
      <figure
        className={s.chart + " " + className}
        ref={ref}
        aria-label={label}
      >
        {emptyLabel}
      </figure>
    );
  const quotas = values.map((v) => (v / sum) * count),
    counts = quotas.map(Math.floor);
  const order = quotas
    .map((v, i) => ({ i, part: v - counts[i] }))
    .sort((a, b) => b.part - a.part);
  order
    .slice(0, count - counts.reduce((a, b) => a + b, 0))
    .forEach(({ i }) => counts[i]++);
  const cells = data.flatMap((d, i) =>
    Array.from({ length: counts[i] }, () => ({ i, key: d.key, id: -1 })),
  );
  // Reserve unchanged slots first, then reuse displaced nodes for the new blocks.
  const unused: number[] = [];
  cells.forEach((v, j) => {
    const old = previous[j];
    if (old?.key === v.key) v.id = old.id;
    else unused.push(old?.id ?? j);
  });
  if (previous.length !== count) {
    cells.forEach((v, j) => (v.id = j));
    remember(cells);
  } else if (unused.length) {
    cells.forEach((v) => {
      if (v.id < 0) v.id = unused.pop()!;
    });
    remember(cells);
  }
  const current = slot === null ? null : (cells[slot]?.i ?? null),
    selected = activeKey === undefined ? local : activeKey;
  const focus = current !== null ? data[current].key : (hover ?? selected);
  const x = (i: number) => Math.floor(i / r),
    y = (i: number) => r - 1 - (i % r);
  const color = (i: number) =>
    data[i].color ??
    tone(
      data[i].key === accentKey
        ? 0
        : 1 + data.slice(0, i).filter((d) => d.key !== accentKey).length,
    );
  const fmt = (i: number) =>
    formatValue?.(values[i], data[i]) ??
    (values[i].toLocaleString("en-US") + " " + unit).trim();
  const pct = (i: number) => ((values[i] / sum) * 100).toFixed(places) + "%";
  return (
    <figure className={s.chart + " " + className} aria-label={label} ref={ref}>
      <div className={s.layout}>
        <div
          className={s.board}
          style={{ aspectRatio: cols + "/" + r }}
          tabIndex={0}
          role="group"
          aria-roledescription="waffle chart"
          aria-label={
            label +
            ". " +
            count +
            " cells. Use arrow keys, Home, End or Page Up and Page Down."
          }
          onBlur={() => set(null)}
          onPointerLeave={() => set(null)}
          onPointerMove={(e) => {
            const b = e.currentTarget.getBoundingClientRect();
            set(
              Math.min(
                count - 1,
                Math.max(
                  0,
                  Math.floor(((e.clientX - b.left) * cols) / b.width) * r +
                    r -
                    1 -
                    Math.floor(((e.clientY - b.top) * r) / b.height),
                ),
              ),
            );
          }}
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0) return;
            const b = e.currentTarget.getBoundingClientRect();
            const col = Math.min(cols - 1, Math.max(0, Math.floor(((e.clientX - b.left) * cols) / b.width)));
            const row = Math.min(r - 1, Math.max(0, Math.floor(((e.clientY - b.top) * r) / b.height)));
            set(col * r + r - 1 - row);
          }}
          onKeyDown={(e) => {
            if (e.defaultPrevented || e.nativeEvent.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
            let n = slot ?? 0;
            const i = cells[n]?.i ?? 0;
            switch (e.key) {
              case "Home":
                n = 0;
                break;
              case "End":
                n = count - 1;
                break;
              case "PageDown": {
                const j = cells.findIndex((c) => c.i > i);
                if (j !== -1) n = j;
                break;
              }
              case "PageUp": {
                const j = cells.findIndex((c) => c.i === i);
                n = j > 0 ? cells.findIndex((c) => c.i === cells[j - 1].i) : 0;
                break;
              }
              case "ArrowUp":
                if (n % r < r - 1) n++;
                break;
              case "ArrowDown":
                if (n % r) n--;
                break;
              case "ArrowRight":
                if (n + r < count) n += r;
                break;
              case "ArrowLeft":
                if (n >= r) n -= r;
                break;
              case "Escape":
                if (slot === null) return;
                e.preventDefault();
                e.stopPropagation();
                set(null);
                return;
              default:
                return;
            }
            e.preventDefault();
            e.stopPropagation();
            set(Math.min(count - 1, Math.max(0, n)));
          }}
        >
          {cells.map(({ i, id }, j) => (
            <motion.i
              key={id}
              aria-hidden
              style={{ width: 100 / cols + "%", height: 100 / r + "%" }}
              initial={
                reduce ? false : { scale: 0, x: "0%", y: (r - 1) * 100 + "%" }
              }
              animate={{
                scale: !reduce && previous[j]?.id !== id ? [1, 0.8, 1] : 1,
                x: x(j) * 100 + "%",
                y: y(j) * 100 + "%",
                opacity:
                  focus &&
                  data.some((d) => d.key === focus) &&
                  data[i].key !== focus
                    ? 0.23
                    : 1,
              }}
              transition={
                reduce
                  ? instant
                  : {
                      ...presets.smooth,
                      scale: { duration: durations.considered },
                      delay: ((x(j) + (j % r)) * durations.fast) / (r + cols),
                    }
              }
            >
              <span
                style={{
                  background: color(i),
                  borderRadius: i % 3 === 2 ? "50%" : "24%",
                  boxShadow:
                    i % 3 === 0 && i
                      ? "inset 0 0 0 2px var(--ms-free-surface)"
                      : "none",
                  outline: slot === j ? "2px solid currentColor" : undefined,
                }}
              />
            </motion.i>
          ))}
          {current !== null && slot !== null && (
            <div
              role="tooltip"
              className={s.tip}
              style={{
                left: x(slot) < cols / 2 ? "0" : "auto",
                right: x(slot) < cols / 2 ? "auto" : 0,
                top: y(slot) < r / 2 ? "70%" : "2%",
              }}
            >
              {data[current].label} · {pct(current)}
              <br />
              {fmt(current)}
            </div>
          )}
        </div>
        {legend && (
          <div className={s.legend}>
            {data.map((d, i) => (
              <button
                type="button"
                key={d.key}
                aria-pressed={selected === d.key}
                onPointerEnter={() => peek(d.key)}
                onPointerLeave={() => peek(null)}
                onFocus={() => peek(d.key)}
                onBlur={() => peek(null)}
                onClick={() => {
                  const next = selected === d.key ? null : d.key;
                  pin(next);
                  peek(null);
                  onActiveChange?.(next);
                }}
              >
                <i className={s.dot} style={{ background: color(i) }} />
                <span title={d.label}>{d.label}</span>
                <Share value={(values[i] / sum) * 100} places={places} />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className={s.sr}>
        <span role="status">
          {current !== null
            ? data[current].label + " " + pct(current) + " " + fmt(current)
            : ""}
        </span>
        <table>
          <caption>{label}</caption>
          <thead>
            <tr>
              {["Category", "Value", "Share", "Cells"].map((v) => (
                <th key={v}>{v}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((d, i) => (
              <tr key={d.key}>
                <th>{d.label}</th>
                <td>{fmt(i)}</td>
                <td>{pct(i)}</td>
                <td>{counts[i]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
const profiles = [
  ["Germany", 218, 20, 5, 76, 132, 56],
  ["France", 69, 59, 321, 30, 4, 11],
  ["United Kingdom", 97, 5, 41, 101, 3, 38],
  ["United States", 680, 240, 775, 1800, 675, 100],
] as const;
export function WaffleChartPreview() {
  const [index, pick] = useState(0),
    [name, ...values] = profiles[index];
  return (
    <div className={s.frame}>
      <div className={s.header}>
        <div>
          <strong>Electricity mix</strong>
          <small>
            {name} · 2023 · {values.reduce<number>((a, b) => a + b, 0)} TWh
          </small>
        </div>
        <div className={s.tab}>
          {["DE", "FR", "UK", "US"].map((v, i) => (
            <button
              key={v}
              type="button"
              aria-pressed={i === index}
              onClick={() => pick(i)}
            >
              {v}
            </button>
          ))}
        </div>
      </div>
      <WaffleChart
        label={"Electricity mix, " + name + ", illustrative data"}
        unit="TWh"
        data={[
          "Wind and solar",
          "Hydro",
          "Nuclear",
          "Gas",
          "Coal",
          "Other",
        ].map((label, i) => ({ key: label, label, value: values[i] }))}
      />
    </div>
  );
}
