"use client";
import { durations } from "../../motion";
import * as Track from "@radix-ui/react-slider";
import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import { motion } from "motion/react";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import css from "./slider.module.css";
export interface SliderProps {
  translate?: (s: string) => string;
  label: string;
  min?: number;
  max?: number;
  step?: number;
  value?: number[];
  defaultValue?: number[];
  onValueChange?: (v: number[]) => void;
  format?: (v: number) => string;
  disabled?: boolean;
  marks?: number[];
  prefix?: ReactNode;
  name?: string;
}
export function Slider({
  translate = (s) => s,
  label,
  min = 0,
  max = 100,
  step = 1,
  value,
  defaultValue = [min],
  onValueChange,
  format = String,
  marks = [],
  prefix,
  ...props
}: SliderProps) {
  const [internal, set] = useState(defaultValue);
  const points = value ?? internal,
    reduce = useReducedMotion();
  const drag = useRef<{
    id: number;
    last: number;
    time: number;
    speed: number;
  } | null>(null);
  function update(next: number[]) {
    set(next);
    onValueChange?.(next);
  }
  function end(e: PointerEvent<HTMLSpanElement>, cancel = false) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    const root = e.currentTarget;
    root.removeAttribute("data-tracking");
    root.style.removeProperty("--pull");
    if (
      cancel ||
      reduce ||
      e.timeStamp - d.time > 70 ||
      Math.abs(d.speed) < 0.45
    )
      return;
    // Only widely spaced steps can carry one more notch on release.
    if ((root.clientWidth * step) / (max - min) < 12) return;
    const knobs = Array.from(root.querySelectorAll("[role=slider]"));
    const i = knobs.indexOf(document.activeElement!);
    if (i < 0) return;
    const candidate = Number(
      (points[i] + Math.sign(d.speed) * step).toFixed(10),
    );
    if (
      candidate < (i ? points[i - 1] + step : min) ||
      candidate > (i + 1 < points.length ? points[i + 1] - step : max)
    )
      return;
    const next = points.slice();
    next[i] = candidate;
    update(next);
  }
  return (
    <div className={"ms-format " + css.outer}>
      <div className={css.title}>
        {prefix}
        {label}
        <span className={css.value} aria-hidden>
          {points.map((v, i) => (
            <span key={i}>
              {i > 0 && " – "}
              {format(v)
                .split("")
                .map((c, j) => (
                  <motion.span
                    style={{ display: "inline-block" }}
                    key={j + c}
                    initial={reduce ? false : { y: 4, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: reduce ? 0 : durations.fast }}
                  >
                    {c}
                  </motion.span>
                ))}
            </span>
          ))}
        </span>
      </div>
      <Track.Root
        {...props}
        className={css.control}
        min={min}
        max={max}
        step={step}
        minStepsBetweenThumbs={1}
        value={points}
        onValueChange={update}
        onKeyDown={(e) => {
          if (!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","PageUp","PageDown","Home","End"].includes(e.key)) return;
          // Radix runs its step handler only if the event was not canceled.
          if (e.ctrlKey || e.metaKey || e.altKey || e.nativeEvent.isComposing) e.preventDefault();
          else if (!props.disabled) e.stopPropagation();
        }}
        onPointerDown={(e) => {
          if (props.disabled || reduce || !e.isPrimary || e.button !== 0)
            return;
          drag.current = {
            id: e.pointerId,
            last: e.clientX,
            time: e.timeStamp,
            speed: 0,
          };
          e.currentTarget.dataset.tracking = "";
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || d.id !== e.pointerId) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const dt = e.timeStamp - d.time;
          if (dt > 0) d.speed = (e.clientX - d.last) / dt;
          d.last = e.clientX;
          d.time = e.timeStamp;
          const excess =
            e.clientX - Math.min(rect.right, Math.max(rect.left, e.clientX));
          e.currentTarget.style.setProperty(
            "--pull",
            8 * Math.tanh(excess / 36) + "px",
          );
        }}
        onPointerUp={(e) => end(e)}
        onPointerCancel={(e) => end(e, true)}
        onLostPointerCapture={(e) => end(e, true)}
      >
        <Track.Track className={css.line}>
          <Track.Range className={css.fill} />
        </Track.Track>
        {points.map((v, i) => (
          <Track.Thumb
            key={i}
            className={css.knob}
            aria-label={
              points.length === 1
                ? label
                : translate(i ? "Maximum {label}" : "Minimum {label}").replace("{label}", () => label.toLowerCase())
            }
            aria-valuetext={format(v)}
          >
            <span
              aria-hidden
              data-edge={
                v - min < (max - min) * 0.12
                  ? "start"
                  : max - v < (max - min) * 0.12
                    ? "end"
                    : undefined
              }
            >
              {format(v)}
            </span>
          </Track.Thumb>
        ))}
      </Track.Root>
      {marks.length > 0 && (
        <div className={css.marks}>
          {marks.map((m) => (
            <span
              key={m}
              style={{ left: ((m - min) / (max - min)) * 100 + "%" }}
            >
              {format(m)}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
