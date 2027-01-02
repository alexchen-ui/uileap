"use client";
import { motion } from "motion/react";
import { presets, instant, durations } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import { useBound, useNavigation } from "../interaction";
import { Check, AlertCircle } from "lucide-react";
import "../foundation.css";
import s from "../controls.module.css";

export type StepperProps = {
  label: string;
  value?: number;
  defaultValue?: number;
  onChange?: (next: number) => void;
  disabled?: boolean;
  options: string[];
  vertical?: boolean;
  details?: string[];
  errors?: number[];
  reachable?: number;
};
export function Stepper({
  label,
  value,
  defaultValue,
  onChange,
  disabled,
  options,
  vertical,
  details,
  errors,
  reachable,
}: StepperProps) {
  const [requested, set] = useBound(value, defaultValue ?? 0, onChange),
    last = Math.max(0, options.length - 1),
    ceiling = Number.isFinite(reachable) ? Math.max(0, Math.min(last, Math.trunc(reachable!))) : last,
    page = Number.isFinite(requested) ? Math.min(ceiling, Math.max(0, Math.trunc(requested))) : 0,
    nav = useNavigation(),
    reduce = useReducedMotion();
  return (
    <nav className={s.root} aria-label={label}>
      <div
        className={vertical ? s.stack : s.split}
        onKeyDown={(e) => {
          if (e.defaultPrevented || e.nativeEvent.isComposing || e.altKey || e.metaKey || e.ctrlKey) return;
          nav.move(e);
          if (e.defaultPrevented) e.stopPropagation();
        }}
        style={{ alignItems: vertical ? "stretch" : "start" }}
      >
        {options.map((x, i) => (
          <button
            type="button"
            key={i}
            className={s.flat}
            data-nav
            disabled={disabled || i > (Number.isFinite(reachable) ? ceiling : page + 1)}
            onClick={() => set(i)}
            aria-current={page === i ? "step" : undefined}
            style={{
              position: "relative",
              flex: 1,
              flexDirection: vertical ? "row" : "column",
              minWidth: 0,
              overflowWrap: "anywhere",
              paddingInline: 3,
              justifyContent: "flex-start",
              background: "transparent",
              boxShadow: "none",
            }}
          >
            {i > 0 && (
              <motion.span
                aria-hidden
                style={{
                  position: "absolute",
                  background: "currentColor",
                  height: vertical ? 12 : 2,
                  width: vertical ? 2 : "calc(100% - 26px)",
                  top: vertical ? -10 : 16,
                  left: vertical ? 14 : "calc(-50% + 12px)",
                  transformOrigin: "left",
                }}
                animate={{
                  opacity: page >= i ? 1 : 0.12,
                  scaleX: vertical || page >= i ? 1 : 0.7,
                }}
                transition={
                  reduce
                    ? instant
                    : { ...presets.snappy, delay: i * durations.waveStep }
                }
              />
            )}
            <motion.span
              className={s.marker}
              data-current={page === i}
              animate={{ scale: !reduce && page === i ? 1.12 : 1 }}
              transition={presets.snappy}
            >
              {errors?.includes(i) ? (
                <AlertCircle size={15} />
              ) : i < page ? (
                <Check size={14} />
              ) : (
                i + 1
              )}
            </motion.span>
            {x}
            {details?.[i] && <small>{details[i]}</small>}
          </button>
        ))}
      </div>
    </nav>
  );
}
