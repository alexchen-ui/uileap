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
import s from "./range-histogram-slider.module.css";
type Pair = [number, number];
export type RangeHistogramSliderProps = {
  label: string;
  data: number[];
  value?: Pair;
  defaultValue?: Pair;
  onValueChange?: (v: Pair) => void;
  onValueCommit?: (v: Pair) => void;
  min?: number;
  max?: number;
  step?: number;
  bins?: number;
  snapToBins?: boolean;
  minStepsBetweenThumbs?: number;
  format?: (v: number) => string;
  thumbLabels?: [string, string];
  name?: string;
  disabled?: boolean;
  className?: string;
};
export function histogram(
  data: number[],
  min: number,
  max: number,
  bins: number,
) {
  const counts: number[] = Array(Math.max(1, Math.floor(bins))).fill(0);
  for (const v of data)
    if (v >= min && v <= max)
      counts[
        Math.min(
          counts.length - 1,
          Math.floor(((v - min) * counts.length) / (max - min || 1)),
        )
      ]++;
  return counts;
}
export function RangeHistogramSlider({
  label,
  data,
  value,
  defaultValue,
  onValueChange,
  onValueCommit,
  min: lower,
  max: upper,
  step = 1,
  bins = 32,
  snapToBins = true,
  minStepsBetweenThumbs = 1,
  format = String,
  thumbLabels = [label + ", minimum", label + ", maximum"],
  name,
  disabled,
  className = "",
}: RangeHistogramSliderProps) {
  const reduced = useReducedMotion(),
    inc = step > 0 ? step : 1;
  const [small, big] = useMemo(
    () =>
      data.reduce(
        ([a, b], v) =>
          Number.isFinite(v) ? [Math.min(a, v), Math.max(b, v)] : [a, b],
        [Infinity, -Infinity],
      ),
    [data],
  );
  const min = lower ?? (small === Infinity ? 0 : small),
    max = Math.max(min + inc, upper ?? big),
    span = max - min,
    gap = Math.min(span, Math.max(0, minStepsBetweenThumbs) * inc);
  const counts = useMemo(
      () => histogram(data, min, max, bins),
      [data, min, max, bins],
    ),
    peak = Math.max(1, ...counts),
    stride = span / counts.length;
  const [inner, set] = useState<Pair>(defaultValue ?? [min, max]);
  const clamp = (n: number, l: number, h: number) =>
    Number(Math.max(l, Math.min(n, h)).toFixed(9));
  const snap = (v: number) => min + Math.round((v - min) / inc) * inc;
  const [a, b] = value ?? inner,
    lo = clamp(snap(a), min, max - gap),
    hi = clamp(snap(b), lo + gap, max);
  const pair: Pair = [lo, hi],
    bounds = [
      [min, hi - gap],
      [lo + gap, max],
    ],
    percent = (n: number) => ((n - min) * 100) / span;
  const handles = useRef<(HTMLDivElement | null)[]>([]),
    gesture = useRef<{
      id: number;
      i: number;
      offset: number;
      last: number;
      time: number;
      speed: number;
      raw: number;
    } | null>(null);
  const left = useMotionValue(percent(lo)),
    right = useMotionValue(percent(hi)),
    clipPath = useTransform(
      () => "inset(0 " + (100 - right.get()) + "% 0 " + left.get() + "%)",
    ),
    positions = [left, right];
  const leftPct = useTransform(left, (n) => n + "%"),
    rightPct = useTransform(right, (n) => n + "%");
  function move(i: number, v: number) {
    const pos = positions[i];
    if (reduced) pos.jump(v);
    else animate(pos, v, presets.snappy);
  }
  useEffect(() => {
    if (disabled) gesture.current = null;
    pair.forEach((n, i) => {
      if (gesture.current?.i !== i) move(i, percent(n));
    });
  }, [lo, hi, min, max, disabled, reduced]);
  function update(i: number, n: number, commit = false) {
    const next: Pair = [lo, hi];
    next[i] = clamp(snap(n), bounds[i][0], bounds[i][1]);
    if (next[i] !== pair[i]) {
      if (!value) set(next);
      onValueChange?.(next);
    }
    if (commit) {
      move(i, percent(next[i]));
      onValueCommit?.(next);
    }
  }
  const bars = (
    <div className={s.bars}>
      {counts.map((n, i) => (
        <span key={i} style={{ height: Math.max(2, (n / peak) * 100) + "%" }} />
      ))}
    </div>
  );
  return (
    <div className={s.root + " " + className}>
      <div className={s.row}>
        <span className={s.title}>{label}</span>
        <span aria-hidden>
          {format(lo)} – {format(hi)}
        </span>
      </div>
      <div
        className={s.area}
        onPointerDown={(e) => {
          if (gesture.current || disabled || !e.isPrimary || e.button !== 0) return;
          const r = e.currentTarget.getBoundingClientRect(),
            v = min + ((e.clientX - r.left) * span) / r.width;
          let i = handles.current.indexOf(e.target as HTMLDivElement),
            direct = i >= 0;
          if (!direct) i = Math.abs(v - lo) < Math.abs(v - hi) ? 0 : 1;
          handles.current[i]?.focus({ preventScroll: true });
          e.currentTarget.setPointerCapture(e.pointerId);
          gesture.current = {
            id: e.pointerId,
            i,
            offset: direct ? v - pair[i] : 0,
            last: e.clientX,
            time: e.timeStamp,
            speed: 0,
            raw: direct ? pair[i] : v,
          };
          if (!direct) {
            move(i, percent(clamp(v, bounds[i][0], bounds[i][1])));
            update(i, v);
          }
        }}
        onPointerMove={(e) => {
          const g = gesture.current;
          if (!g || g.id !== e.pointerId) return;
          const r = e.currentTarget.getBoundingClientRect(),
            i = g.i;
          g.raw = min + ((e.clientX - r.left) * span) / r.width - g.offset;
          g.speed =
            ((e.clientX - g.last) * span) /
            r.width /
            Math.max(10, e.timeStamp - g.time);
          g.time = e.timeStamp;
          g.last = e.clientX;
          const v = clamp(g.raw, bounds[i][0], bounds[i][1]);
          positions[i].jump(
            percent(v) +
              (reduced ? 0 : 2 * Math.tanh(percent(g.raw) - percent(v))),
          );
          update(i, v);
        }}
        onPointerUp={(e) => {
          const g = gesture.current;
          if (!g || g.id !== e.pointerId) return;
          gesture.current = null;
          let v =
            g.raw +
            (reduced || e.timeStamp - g.time > 65
              ? 0
              : clamp(g.speed * 60, -stride, stride));
          const edge = min + Math.round((v - min) / stride) * stride;
          if (snapToBins && Math.abs(v - edge) < stride * 0.3) v = edge;
          update(g.i, v, true);
        }}
        onLostPointerCapture={(e) => {
          const g = gesture.current;
          if (g?.id === e.pointerId) {
            gesture.current = null;
            move(g.i, percent(pair[g.i]));
          }
        }}
      >
        <div aria-hidden className={s.dim}>
          {bars}
        </div>
        <motion.div aria-hidden className={s.fill} style={{ clipPath }}>
          {bars}
        </motion.div>
        {pair.map((v, i) => (
          <motion.div
            key={i}
            ref={(el) => {
              handles.current[i] = el;
            }}
            className={s.knob}
            style={{ left: i ? rightPct : leftPct }}
            role="slider"
            aria-label={thumbLabels[i]}
            aria-valuenow={v}
            aria-valuemin={bounds[i][0]}
            aria-valuemax={bounds[i][1]}
            aria-valuetext={format(v)}
            aria-disabled={disabled}
            tabIndex={disabled ? -1 : 0}
            onKeyDown={(e) => {
              if (disabled || e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || e.nativeEvent.isComposing) return;
              const d: Record<string, number> = {
                ArrowRight: 1,
                ArrowUp: 1,
                ArrowDown: -1,
                ArrowLeft: -1,
                PageUp: 1,
                PageDown: -1,
              };
              const dir = Object.hasOwn(d, e.key) ? d[e.key] : 0;
              if (e.key === "Home" || e.key === "End") {
                e.preventDefault();
                e.stopPropagation();
                update(i, bounds[i][Number(e.key === "End")], true);
              } else if (dir) {
                e.preventDefault();
                e.stopPropagation();
                const next =
                  min +
                  stride *
                    (Math.floor(((v - min) * dir) / stride + 1e-7) + 1) *
                    dir;
                update(
                  i,
                  e.shiftKey || e.key.startsWith("Page") ? next : v + dir * inc,
                  true,
                );
              }
            }}
          />
        ))}
      </div>
      {name &&
        pair.map((v, i) => (
          <input
            key={i}
            type="hidden"
            name={name}
            value={v}
            disabled={disabled}
          />
        ))}
    </div>
  );
}
const prices = Array.from({ length: 480 }, (_, i) =>
  Math.round(
    32 +
      120 * Math.pow(((i * 71) % 479) / 479, 1.7) +
      55 * Math.sin(i) ** 2 +
      (i % 9 === 0 ? 300 * Math.abs(Math.cos(i)) : 0),
  ),
);
export function RangeHistogramSliderPreview() {
  const [v, set] = useState<Pair>([80, 260]);
  return (
    <div className={s.frame}>
      <RangeHistogramSlider
        label="Price per night"
        thumbLabels={["Minimum price", "Maximum price"]}
        min={0}
        max={600}
        step={5}
        bins={40}
        data={prices}
        value={v}
        onValueChange={set}
        format={(n) => "$" + n}
      />
      <div className={s.row}>
        <span className={s.caption}>Lisbon stays</span>
        <output>
          {prices.filter((x) => x >= v[0] && x <= v[1]).length} of{" "}
          {prices.length}
        </output>
      </div>
    </div>
  );
}
