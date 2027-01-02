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
import s from "./ruler-slider.module.css";
export type RulerSliderProps = {
  label: string;
  min?: number;
  max?: number;
  step?: number;
  largeStep?: number;
  value?: number;
  defaultValue?: number;
  onValueChange?: (v: number) => void;
  onValueCommit?: (v: number) => void;
  majorEvery?: number;
  spacing?: number;
  format?: (v: number) => string;
  unit?: string;
  name?: string;
  disabled?: boolean;
  className?: string;
};
export function RulerSlider({
  label,
  min = 0,
  max = 100,
  step = 1,
  largeStep,
  value,
  defaultValue = min,
  onValueChange,
  onValueCommit,
  majorEvery = 10,
  spacing = 10,
  format = String,
  unit = "",
  name,
  disabled,
  className = "",
}: RulerSliderProps) {
  const reduced = useReducedMotion(),
    id = useId(),
    dx = Math.max(3, spacing),
    every = Math.max(1, Math.round(majorEvery)),
    inc = step > 0 ? step : 1,
    last = Math.max(0, Math.floor((max - min) / inc + 1e-8));
  const clamp = (n: number) => Math.min(last, Math.max(0, n)),
    tick = (n: number) => Math.round(clamp((n - min) / inc)),
    read = (n: number) => Number((min + n * inc).toFixed(9));
  const tape = useMotionValue(tick(value ?? defaultValue)),
    x = useTransform(tape, (v) => -v * dx),
    [index, set] = useState(tape.get()),
    current = useRef(index),
    goal = useRef(index),
    timer = useRef<number | undefined>(undefined),
    drag = useRef<{
      id: number;
      start: number;
      base: number;
      last: number;
      time: number;
      speed: number;
      moved: boolean;
    } | null>(null);
  const cb = useRef({ onValueChange, onValueCommit });
  cb.current = { onValueChange, onValueCommit };
  function cancel() {
    clearTimeout(timer.current);
    tape.stop();
  }
  useEffect(() => {
    const off = tape.on("change", (v) => {
      const next = Math.round(clamp(v));
      if (next !== current.current) {
        current.current = next;
        set(next);
        cb.current.onValueChange?.(read(next));
      }
    });
    return () => {
      off();
      cancel();
    };
  }, [min, last, inc]);
  useEffect(() => {
    if (disabled) {
      cancel();
      drag.current = null;
    }
    const next = value === undefined ? clamp(current.current) : tick(value);
    if (next !== current.current || disabled) {
      cancel();
      goal.current = current.current = next;
      set(next);
      tape.jump(next);
    }
  }, [value, disabled, min, last, inc]);
  function settle(n: number) {
    cancel();
    const target = (goal.current = Math.round(clamp(n))),
      finish = () => cb.current.onValueCommit?.(read(target));
    if (reduced || tape.get() === target) {
      tape.jump(target);
      finish();
    } else animate(tape, target, { ...presets.smooth, onComplete: finish });
  }
  const val = read(index),
    text = format(val),
    wide = Math.max(1, Math.round((largeStep ?? inc * every) / inc));
  return (
    <div className={s.root + " " + className}>
      <div id={id} className={s.caption}>
        {label}
      </div>
      <div aria-hidden className={s.number}>
        {[...text].map((ch, i) => (
          <span key={text.length - i}>
            {/\d/.test(ch) ? (
              <motion.b
                initial={false}
                animate={{ y: -Number(ch) * 10 + "%" }}
                transition={reduced ? instant : presets.snappy}
              >
                {Array.from("0123456789", (d) => (
                  <span key={d}>{d}</span>
                ))}
              </motion.b>
            ) : (
              ch
            )}
          </span>
        ))}{" "}
        <span className={s.title}>{unit}</span>
      </div>
      <div
        role="slider"
        aria-labelledby={id}
        aria-disabled={disabled}
        aria-valuemin={min}
        aria-valuemax={read(last)}
        aria-valuenow={val}
        aria-valuetext={(text + " " + unit).trim()}
        tabIndex={disabled ? -1 : 0}
        className={s.track}
        onKeyDown={(e) => {
          if (disabled || e.defaultPrevented || e.nativeEvent.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
          const delta = e.shiftKey ? wide : 1;
          const d: Record<string, number> = {
            ArrowLeft: -delta,
            ArrowRight: delta,
            ArrowUp: delta,
            ArrowDown: -delta,
            PageUp: wide,
            PageDown: -wide,
            Home: -last,
            End: last,
          };
          if (Object.hasOwn(d, e.key)) {
            e.preventDefault();
            e.stopPropagation();
            settle(goal.current + d[e.key]);
          }
        }}
        onWheel={(e) => {
          if (
            disabled ||
            drag.current || e.ctrlKey || e.metaKey ||
            Math.abs(e.deltaX) <= Math.abs(e.deltaY)
          )
            return;
          cancel();
          goal.current = clamp(tape.get() + e.deltaX / dx);
          tape.set(goal.current);
          timer.current = window.setTimeout(
            () => settle(goal.current),
            durations.fast * 1000,
          );
        }}
        onPointerDown={(e) => {
          if (disabled || drag.current || !e.isPrimary || e.button !== 0) return;
          cancel();
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = {
            id: e.pointerId,
            start: e.clientX,
            last: e.clientX,
            time: e.timeStamp,
            base: tape.get(),
            speed: 0,
            moved: false,
          };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || d.id !== e.pointerId) return;
          const dist = d.start - e.clientX;
          if (!d.moved && Math.abs(dist) < 4) return;
          d.moved = true;
          d.speed = (d.last - e.clientX) / Math.max(8, e.timeStamp - d.time);
          d.time = e.timeStamp;
          d.last = e.clientX;
          const next = d.base + dist / dx,
            bound = clamp(next);
          tape.set(bound + (reduced ? 0 : 3 * Math.tanh((next - bound) / 8)));
        }}
        onPointerUp={(e) => {
          const d = drag.current;
          if (!d || d.id !== e.pointerId) return;
          drag.current = null;
          const r = e.currentTarget.getBoundingClientRect();
          settle(
            d.moved
              ? tape.get() +
                  (reduced || e.timeStamp - d.time > 80
                    ? 0
                    : (d.speed * 120) / dx)
              : d.base + (e.clientX - r.left - r.width / 2) / dx,
          );
        }}
        onLostPointerCapture={(e) => {
          if (drag.current?.id === e.pointerId) {
            drag.current = null;
            settle(tape.get());
          }
        }}
      >
        <motion.div aria-hidden className={s.tape} style={{ x }}>
          {Array.from({ length: 201 }, (_, j) => index + j - 100)
            .filter((i) => i >= 0 && i <= last)
            .map((i) => (
              <span
                key={i}
                style={{
                  left: i * dx,
                  height: i % every === 0 ? 29 : i % 5 === 0 ? 18 : 10,
                }}
              >
                {i % every === 0 && (
                  <small className={s.caption}>{format(read(i))}</small>
                )}
              </span>
            ))}
        </motion.div>
        <i />
      </div>
      {name && (
        <input type="hidden" name={name} disabled={disabled} value={val} />
      )}
    </div>
  );
}
export function RulerSliderPreview() {
  const [v, set] = useState(172),
    inch = Math.round(v / 2.54);
  return (
    <div className={s.frame}>
      <RulerSlider
        label="Height"
        min={120}
        max={220}
        value={v}
        unit="cm"
        onValueChange={set}
      />
      <div className={s.caption}>
        {Math.floor(inch / 12)} ft {inch % 12} in
      </div>
    </div>
  );
}
