"use client";
import { useState, useId } from "react";
import { motion } from "motion/react";
import { presets, instant, durations } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import { limit, Flip } from "../interaction";
import "../foundation.css";
import s from "../controls.module.css";

export type SparklineProps = {
  label: string;
  data: number[];
  labels?: string[];
  area?: boolean;
  interactive?: boolean;
  formatValue?: (n: number) => string;
  height?: number;
};
export function Sparkline({
  label,
  data,
  labels,
  area,
  interactive,
  formatValue,
  height,
}: SparklineProps) {
  const [active, set] = useState<number | null>(null),
    indices = data.flatMap((value, i) => Number.isFinite(value) ? [i] : []),
    a = indices.map((i) => data[i]),
    id = useId().replace(/:/g, ""),
    reduce = useReducedMotion();
  if (!a.length) return <output>No data</output>;
  const lo = Math.min(...a),
    hi = Math.max(...a),
    last = a.length - 1,
    index = Math.min(active ?? last, last);
  const x = (i: number) => (last ? 6 + (288 * i) / last : 150),
    y = (n: number) => (hi === lo ? 44 : 80 - (72 * (n - lo)) / (hi - lo));
  const line = a
    .map((n, i) => {
      if (!i) return "M" + x(i) + "," + y(n);
      const mid = (x(i - 1) + x(i)) / 2;
      return (
        "C" +
        mid +
        "," +
        y(a[i - 1]) +
        " " +
        mid +
        "," +
        y(n) +
        " " +
        x(i) +
        "," +
        y(n)
      );
    })
    .join(" ");
  const read = formatValue?.(a[index]) ?? String(a[index]),
    live = interactive !== false;
  return (
    <div className={s.root}>
      <div className={s.card}>
        <div className={s.split}>
          <strong>{label}</strong>
          <output>
            <Flip>{read}</Flip>
          </output>
        </div>
        <svg
          viewBox="0 0 300 88"
          style={{ width: "100%", height, borderRadius: 12, touchAction: "pan-y" }}
          role={live ? "slider" : "img"}
          aria-label={label}
          aria-valuemin={live ? 1 : undefined}
          aria-valuemax={live ? a.length : undefined}
          aria-valuenow={live ? index + 1 : undefined}
          aria-valuetext={live ? read : undefined}
          tabIndex={live ? 0 : undefined}
          onKeyDown={(e) => {
            if (e.defaultPrevented || e.nativeEvent.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
            if (!live) return;
            const jump = Math.max(1, Math.round(a.length / 6));
            const by: Record<string, number> = {
              Home: -last,
              End: last,
              PageUp: jump,
              PageDown: -jump,
              ArrowLeft: -1,
              ArrowRight: 1,
              ArrowUp: 1,
              ArrowDown: -1,
            };
            if (e.key === "Escape" && active !== null) {
            e.preventDefault();
            e.stopPropagation();
            set(null);
          }
            if (Object.hasOwn(by, e.key)) {
              e.preventDefault();
              e.stopPropagation();
              set(limit(index + by[e.key], 0, last));
            }
          }}
          onPointerMove={(e) => {
            if (!live) return;
            const r = e.currentTarget.getBoundingClientRect();
            set(
              limit(
                Math.round(
                  (last * (((e.clientX - r.left) / r.width) * 300 - 6)) / 288,
                ),
                0,
                last,
              ),
            );
          }}
          onPointerLeave={() => set(null)}
          onPointerCancel={() => set(null)}
          onBlur={() => set(null)}
        >
          <defs>
            <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
              <stop stopColor="currentColor" stopOpacity=".13" />
              <stop offset="1" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
            <clipPath id={id + "clip"}>
              <rect width={x(index) + 1} height={88} />
            </clipPath>
          </defs>
          {area !== false && (
            <path
              d={line + " L" + x(last) + ",86 L" + x(0) + ",86 Z"}
              fill={"url(#" + id + ")"}
            />
          )}
          {active !== null && (
            <path d={line} stroke="currentColor" opacity=".22" fill="none" />
          )}
          <motion.path
            d={line}
            clipPath={"url(#" + id + "clip)"}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            initial={{ pathLength: reduce ? 1 : 0 }}
            animate={{ pathLength: 1 }}
            transition={reduce ? instant : { duration: durations.considered }}
          />
          {active !== null && (
            <line
              x1={x(index)}
              x2={x(index)}
              y1={5}
              y2={85}
              stroke="currentColor"
              opacity=".3"
              strokeDasharray="2 3"
            />
          )}
          <motion.circle
            initial={false}
            animate={{ cx: x(index), cy: y(a[index]) }}
            transition={reduce ? instant : presets.responsive}
            r={4}
            fill="currentColor"
          />
        </svg>
        {labels && <small>{labels[indices[index]]}</small>}
      </div>
    </div>
  );
}
