"use client";
import { useState, useRef, useId } from "react";
import { motion } from "motion/react";
import { presets } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import { Field } from "../field";
import { useBound, limit, useRepeat } from "../interaction";
import { AnimatedCounter } from "../animated-counter/animated-counter";
import { Plus, Minus } from "lucide-react";
import "../foundation.css";
import s from "../controls.module.css";

export type NumberFieldProps = {
  label: string;
  value?: number;
  defaultValue?: number;
  onChange?: (next: number) => void;
  disabled?: boolean;
  min?: number;
  max?: number;
  step?: number;
  largeStep?: number;
  prefix?: string;
  suffix?: string;
  scrub?: boolean;
  locale?: string;
  description?: string;
};
export function NumberField({
  label,
  value,
  defaultValue,
  onChange,
  disabled,
  min,
  max,
  step,
  largeStep,
  prefix,
  suffix,
  scrub,
  locale,
  description,
}: NumberFieldProps) {
  const id = useId(),
    [n, set] = useBound(value, defaultValue ?? min ?? 0, onChange),
    [draft, edit] = useState<string | null>(null),
    [bump, kick] = useState(0),
    reduce = useReducedMotion(),
    start = useRef<number | null>(null);
  const lo = min ?? -Number.MAX_SAFE_INTEGER,
    hi = max ?? Number.MAX_SAFE_INTEGER,
    by = step ?? 1,
    places = Math.min(10, (String(by).split(".")[1] || "").length);
  function change(x: number) {
    if (!Number.isFinite(x)) return;
    const next = limit(+x.toFixed(places), lo, hi);
    if (next !== x && (x < lo || x > hi)) kick(x < lo ? -1 : 1);
    set(next);
    edit(null);
  }
  const repeat = useRepeat((d) => change(n + d * by));
  function btn(d: number) {
    return (
      <button
        type="button"
        className={s.flat}
        aria-label={(d < 0 ? "Decrease " : "Increase ") + label}
        disabled={disabled}
        data-edge={d < 0 ? n <= lo : n >= hi}
        {...repeat(d)}
      >
        {d < 0 ? <Minus size={16} /> : <Plus size={16} />}
      </button>
    );
  }
  return (
    <div className={s.root}>
      <span
        style={{
          cursor: scrub ? "ew-resize" : "default",
          touchAction: scrub ? "none" : "auto",
        }}
        onPointerDown={(e) => {
          if (!scrub || disabled) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          start.current = e.clientX;
        }}
        onPointerMove={(e) => {
          if (start.current === null) return;
          const dx = Math.trunc((e.clientX - start.current) / 6);
          if (dx) {
            start.current += dx * 6;
            change(n + dx * by);
          }
        }}
        onLostPointerCapture={() => (start.current = null)}
      >
        {label}
      </span>
      <motion.div
        className={s.shell}
        animate={{ x: reduce ? 0 : bump * 5 }}
        onAnimationComplete={() => kick(0)}
        transition={presets.responsive}
      >
        {btn(-1)}
        <div className={s.slot}>
          <AnimatedCounter
            value={n}
            size="sm"
            decimals={places}
            locale={locale}
            prefix={prefix}
            suffix={suffix}
            animateOnView={false}
          />
          <Field inline id={id} label={label}>
            <input
              id={id}
              disabled={disabled}
              role="spinbutton"
              aria-valuenow={n}
              aria-valuemin={min}
              aria-valuemax={max}
              value={draft ?? String(n)}
              inputMode="decimal"
              onChange={(e) => edit(e.target.value)}
              onFocus={(e) => e.target.select()}
              onBlur={() => {
                if (draft?.trim()) change(+draft);
                edit(null);
              }}
              onKeyDown={(e) => {
                const d = e.key === "ArrowUp" || e.key === "PageUp" ? 1 : -1;
                if (
                  ["ArrowUp", "ArrowDown", "PageUp", "PageDown"].includes(e.key)
                ) {
                  e.preventDefault();
                  change(
                    n +
                      d *
                        (e.shiftKey || e.key.startsWith("Page")
                          ? (largeStep ?? by * 10)
                          : by),
                  );
                }
                if (e.key === "Escape") {
                  e.preventDefault();
                  edit(null);
                }
                if (e.key === "Enter") {
                  e.preventDefault();
                  e.currentTarget.blur();
                }
                if (draft === null && e.key === "Home" && min != null)
                  change(min);
                if (draft === null && e.key === "End" && max != null)
                  change(max);
              }}
            />
          </Field>
        </div>
        {btn(1)}
      </motion.div>
      <small role="status">
        {draft !== null && (+draft > hi || +draft < lo)
          ? "Outside the allowed range"
          : n === hi
            ? "Maximum reached"
            : n === lo
              ? "Minimum reached"
              : description}
      </small>
    </div>
  );
}
