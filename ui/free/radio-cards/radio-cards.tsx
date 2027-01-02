"use client";
import { useId } from "react";
import { motion } from "motion/react";
import { presets, pressScale } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import { useBound } from "../interaction";
import "../foundation.css";
import s from "../controls.module.css";

export type RadioCardsProps = {
  label: string;
  value?: string;
  defaultValue?: string;
  onChange?: (next: string) => void;
  disabled?: boolean;
  options: {
    title: string;
    detail?: string;
    meta?: string;
    icon?: React.ReactNode;
    disabled?: boolean;
    disabledReason?: string;
  }[];
  layout?: "grid" | "stack";
  required?: boolean;
  name?: string;
};
export function RadioCards({
  label,
  value,
  defaultValue,
  onChange,
  disabled,
  options,
  layout,
  required,
  name,
}: RadioCardsProps) {
  const [v, set] = useBound(value, defaultValue ?? "", onChange),
    id = useId(),
    reduce = useReducedMotion();
  return (
    <div className={s.root} role="radiogroup" aria-label={label} aria-required={required} aria-disabled={disabled}>
      <strong>{label}</strong>
      <div
        className={layout === "grid" ? s.pane : s.stack}
        style={layout === "grid" ? {
          gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 144px), 1fr))",
        } : undefined}
      >
        {options.map((o) => (
          <motion.label
            key={o.title}
            className={s.choice}
            style={{
              opacity: o.disabled || disabled ? 0.55 : 1,
              alignItems: "start",
              position: "relative",
              borderColor: v === o.title && !reduce ? "transparent" : undefined,
            }}
            whileTap={
              reduce || o.disabled || disabled
                ? undefined
                : { scale: pressScale }
            }
            transition={presets.snappy}
          >
            {v === o.title && !reduce && (
              <motion.span
                aria-hidden
                layoutId={id + "-ring"}
                transition={presets.morph}
                style={{
                  position: "absolute",
                  inset: -1,
                  borderRadius: "inherit",
                  border: "1px solid var(--ink)",
                  pointerEvents: "none",
                }}
              />
            )}
            <input
              type="radio"
              required={required}
              name={name ?? id}
              value={o.title}
              checked={v === o.title}
              disabled={disabled || o.disabled}
              onKeyDown={(e) => {
                if (e.defaultPrevented || e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
                if (e.key === "Enter") {
                  e.preventDefault();
                  e.stopPropagation();
                  set(o.title);
                }
                if (["Home", "End"].includes(e.key)) {
                  e.preventDefault();
                  e.stopPropagation();
                  const list = e.currentTarget
                    .closest("[role=radiogroup]")!
                    .querySelectorAll<HTMLInputElement>("input:enabled");
                  const next = list[e.key === "Home" ? 0 : list.length - 1];
                  next.focus();
                  next.click();
                }
              }}
              onChange={() => set(o.title)}
            />
            <span className={s.stack}>
              {o.icon}
              {o.title}
              <small>{o.disabled || disabled ? o.disabledReason ?? o.detail : o.detail}</small>
              {o.meta && <strong>{o.meta}</strong>}
            </span>
          </motion.label>
        ))}
      </div>
    </div>
  );
}
