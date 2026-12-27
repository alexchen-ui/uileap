"use client";
import { useState, useId } from "react";
import { motion } from "motion/react";
import { springs, timing, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import { useBound, limit } from "../interaction";
import { Star } from "lucide-react";
import "../foundation.css";
import s from "../controls.module.css";

export type RatingProps = {
  label: string;
  value?: number;
  defaultValue?: number;
  onChange?: (next: number) => void;
  disabled?: boolean;
  allowHalf?: boolean;
  allowClear?: boolean;
  max?: number;
  readOnly?: boolean;
  showValue?: boolean;
  valueLabels?: string[];
  name?: string;
};
export function Rating({
  label,
  value,
  defaultValue,
  onChange,
  disabled,
  allowHalf,
  allowClear,
  max,
  readOnly,
  showValue,
  valueLabels,
  name,
}: RatingProps) {
  const [v, set] = useBound(value, defaultValue ?? 0, onChange),
    [hover, preview] = useState<number | null>(null),
    id = useId(),
    reduce = useReducedMotion();
  const total = limit(Math.floor(max ?? 5), 1, 10),
    step = allowHalf ? 0.5 : 1,
    score = hover ?? v;
  function choose(n: number) {
    if (!readOnly && !disabled) set(limit(n, allowClear ? 0 : step, total));
  }
  return (
    <div
      className={s.root}
      role="radiogroup"
      aria-label={label}
      aria-readonly={readOnly}
    >
      {label}
      <div className={s.row} onMouseLeave={() => preview(null)}>
        {Array.from({ length: total }, (_, i) => i + 1).map((n) => (
          <motion.label
            key={n}
            className={s.star}
            style={{ position: "relative", cursor: "pointer" }}
            animate={{
              scale:
                !reduce && hover !== null && Math.ceil(hover) === n ? 1.14 : 1,
            }}
            transition={springs.rating}
            onPointerMove={(e) => {
              if (!disabled && !readOnly)
                preview(
                  n -
                    (allowHalf &&
                    e.clientX <
                      e.currentTarget.getBoundingClientRect().left + 16
                      ? 0.5
                      : 0),
                );
            }}
          >
            <input
              type="radio"
              name={name ?? id}
              value={Math.ceil(v) === n ? v : n}
              aria-label={(Math.ceil(v) === n ? v : n) + " of " + total}
              checked={n === Math.ceil(v)}
              disabled={disabled}
              style={{
                position: "absolute",
                inset: 0,
                opacity: 0,
                width: "100%",
                height: "100%",
                cursor: "inherit",
                zIndex: 1,
              }}
              onChange={() => {}}
              onClick={(e) => {
                const next =
                  n -
                  (e.detail &&
                  allowHalf &&
                  e.clientX < e.currentTarget.getBoundingClientRect().left + 16
                    ? 0.5
                    : 0);
                choose(allowClear && next === v ? 0 : next);
                preview(null);
              }}
              onKeyDown={(e) => {
                const x: Record<string, number> = {
                  ArrowRight: v + step,
                  ArrowUp: v + step,
                  ArrowLeft: v - step,
                  ArrowDown: v - step,
                  Home: step,
                  End: total,
                };
                if (allowClear) {
                  x.Delete = 0;
                  x.Backspace = 0;
                }
                const next =
                  x[e.key] ?? (/^[1-9]$/.test(e.key) ? +e.key : null);
                if (next === null) return;
                e.preventDefault();
                preview(null);
                choose(next);
                const els = e.currentTarget
                  .closest("[role=radiogroup]")!
                  .querySelectorAll<HTMLInputElement>("input");
                els[limit(Math.ceil(next) - 1, 0, total - 1)]?.focus();
              }}
            />
            <Star size={25} strokeWidth={1.4} />
            <motion.span
              initial={false}
              animate={{
                clipPath: "inset(0 " + limit((n - score) * 100) + "% 0 0)",
              }}
              transition={
                reduce
                  ? instant
                  : {
                      duration: timing.control,
                      delay:
                        hover === null
                          ? Math.min(
                              timing.maxDelay,
                              Math.abs(n - v) * timing.stagger,
                            )
                          : 0,
                    }
              }
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                transform: "translate(-50%,-50%)",
              }}
            >
              <Star size={25} fill="currentColor" />
            </motion.span>
          </motion.label>
        ))}
        {showValue !== false && (
          <output>{valueLabels?.[score - 1] ?? score + "/" + total}</output>
        )}
      </div>
    </div>
  );
}
