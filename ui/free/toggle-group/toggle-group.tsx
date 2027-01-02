"use client";
import { useId } from "react";
import { motion } from "motion/react";
import { presets, pressScale } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import { useBound, useNavigation } from "../interaction";
import "../foundation.css";
import s from "../controls.module.css";

export type ToggleGroupProps = {
  label: string;
  value?: string[];
  defaultValue?: string[];
  onChange?: (next: string[]) => void;
  disabled?: boolean;
  options: string[];
  single?: boolean;
  disabledOptions?: string[];
};
export function ToggleGroup({
  label,
  value,
  defaultValue,
  onChange,
  disabled,
  options,
  single,
  disabledOptions,
}: ToggleGroupProps) {
  const [v, set] = useBound(value, defaultValue ?? [], onChange),
    id = useId(),
    nav = useNavigation(),
    reduce = useReducedMotion(),
    enabled = options.filter((x) => !disabledOptions?.includes(x)),
    tab =
      nav.focus ??
      Math.max(
        0,
        enabled.findIndex((x) => v.includes(x)),
      );
  return (
    <div className={s.root}>
      <div
        role="group"
        aria-label={label}
        className={s.group}
        onKeyDown={(e) => {
          if (e.defaultPrevented || e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
          nav.move(e);
          if (e.defaultPrevented) e.stopPropagation();
        }}
      >
        {options.map((x) => (
          <motion.button
            type="button"
            key={x}
            style={
              single && !reduce
                ? {
                    flex: "1 1 auto",
                    position: "relative",
                    isolation: "isolate",
                    background: "transparent",
                    borderColor: "transparent",
                  }
                : { flex: "1 1 auto" }
            }
            data-nav
            disabled={disabled || disabledOptions?.includes(x)}
            aria-pressed={v.includes(x)}
            tabIndex={
              enabled.length && enabled.indexOf(x) === Math.min(tab, enabled.length - 1) ? 0 : -1
            }
            onFocus={() => nav.set(enabled.indexOf(x))}
            whileTap={reduce || disabled || disabledOptions?.includes(x) ? undefined : { scale: pressScale }}
            transition={presets.morph}
            onClick={() =>
              set(
                v.includes(x)
                  ? v.filter((y) => y !== x)
                  : single
                    ? [x]
                    : [...v, x],
              )
            }
          >
            {single && !reduce && v.includes(x) && (
              <motion.span
                aria-hidden
                layoutId={id}
                transition={presets.morph}
                style={{
                  position: "absolute",
                  inset: -1,
                  background: "var(--ink)",
                  borderRadius: "inherit",
                  zIndex: -1,
                }}
              />
            )}
            {x}
          </motion.button>
        ))}
      </div>
    </div>
  );
}
