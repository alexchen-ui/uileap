"use client";
import { useId } from "react";
import { motion } from "motion/react";
import { presets, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import { useBound, rollKey } from "../interaction";
import "../foundation.css";
import s from "../controls.module.css";

export type SegmentedControlProps = {
  label: string;
  value?: string;
  defaultValue?: string;
  onChange?: (next: string) => void;
  disabled?: boolean;
  options: (string | { label: string; accessory?: React.ReactNode })[];
  onIntent?: (next: string) => void;
  fullWidth?: boolean;
};
export function SegmentedControl({
  label,
  value,
  defaultValue,
  onChange,
  disabled,
  options,
  onIntent,
  fullWidth,
}: SegmentedControlProps) {
  const [v, set] = useBound(value, defaultValue ?? "", onChange),
    id = useId(),
    reduce = useReducedMotion(),
    names = options.map((o) => (typeof o === "string" ? o : o.label));
  return (
    <div
      className={s.root}
      style={fullWidth ? undefined : { width: "fit-content", maxWidth: "100%" }}
    >
      <div
        className={s.group + " " + s.segment}
        role="radiogroup"
        aria-label={label}
      >
        {names.map((x, i) => {
          const opt = options[i];
          return (
            <button
              type="button"
              key={x}
              disabled={disabled}
              role="radio"
              style={{ whiteSpace: "normal", overflowWrap: "anywhere" }}
              aria-checked={x === v}
              tabIndex={x === v || (!names.includes(v) && !i) ? 0 : -1}
              onPointerEnter={() => !disabled && onIntent?.(x)}
              onFocus={() => onIntent?.(x)}
              onClick={() => set(x)}
              onKeyDown={(e) => {
                if (e.defaultPrevented || e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
                const j = rollKey(
                  e,
                  i,
                  names.length,
                  getComputedStyle(e.currentTarget).direction === "rtl",
                );
                if (e.defaultPrevented) e.stopPropagation();
                if (i !== j) {
                  (
                    e.currentTarget.parentElement!.children[j] as HTMLElement
                  ).focus();
                  set(names[j]);
                }
              }}
            >
              {x === v && (
                <motion.span
                  className={s.indicator}
                  layoutId={id}
                  transition={reduce ? instant : presets.morph}
                />
              )}
              {x}
              {typeof opt === "object" && opt.accessory}
            </button>
          );
        })}
      </div>
    </div>
  );
}
