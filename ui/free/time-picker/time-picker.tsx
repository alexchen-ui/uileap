"use client";
import { useAnchoredPanel, revealOption } from "../use-anchored-panel";
import { useEffect, useState, useId } from "react";
import { motion, AnimatePresence } from "motion/react";
import { presets, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import { useBound, limit, rollKey, useOverlay } from "../interaction";
import { Check, ChevronDown, Clock } from "lucide-react";
import "../foundation.css";
import s from "../controls.module.css";

export type TimePickerProps = {
  label: string;
  value?: string;
  defaultValue?: string;
  onChange?: (next: string) => void;
  disabled?: boolean;
  minuteStep?: number;
  format?: "12h" | "24h";
  placeholder?: string;
  description?: string;
};
export function TimePicker({
  label,
  value,
  defaultValue,
  onChange,
  disabled,
  minuteStep,
  format,
  placeholder,
  description,
}: TimePickerProps) {
  const [direction, setDirection] = useState(1),
    [v, set] = useBound(value, defaultValue ?? "", onChange),
    { root, trigger, open, close, set: show } = useOverlay(),
    id = useId(),
    reduce = useReducedMotion(),
    [i, select] = useState(0);
  const step = limit(Math.round(Number.isFinite(minuteStep) ? minuteStep! : 15), 1, 60);
  const times = Array.from({ length: 24 }, (_, h) =>
    Array.from({ length: Math.ceil(60 / step) }, (_, m) =>
      [h, m * step].map((t) => String(t).padStart(2, "0")).join(":"),
    ),
  ).flat();
  const index = Math.min(i, times.length - 1);
  const panelRef = useAnchoredPanel(open, trigger);
  function text(t: string) {
    if (!t) return placeholder ?? "Choose time";
    const [h, m] = t.split(":");
    return format === "24h"
      ? t
      : (+h % 12 || 12) + ":" + m + (+h < 12 ? " AM" : " PM");
  }
  useEffect(() => {
    if (open)
      revealOption(document.getElementById(id + index));
  }, [open, index, id]);
  useEffect(() => {
    if (open && disabled) close(false);
  }, [open, disabled, close]);
  function start() {
    select(Math.max(0, times.indexOf(v)));
    show(true);
  }
  function choose(n: number) {
    setDirection(times[n] < v ? -1 : 1);
    set(times[n]);
    close();
  }
  return (
    <div ref={root} className={s.root} style={{ position: "relative" }}>
      {label}
      <button
        ref={trigger}
        className={s.split}
        type="button"
        disabled={disabled}
        role="combobox"
        aria-label={label + " " + text(v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-activedescendant={open ? id + index : undefined}
        onClick={() => (open ? close() : start())}
        onKeyDown={(e) => {
          if (e.key === "Tab") return close(false);
          if (e.defaultPrevented || e.nativeEvent.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
          if (open && e.key === "Escape") {
            e.preventDefault();
            e.stopPropagation();
            close();
          }
          if (["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) {
            e.preventDefault();
            e.stopPropagation();
            if (!open) start();
            else select(rollKey(e, index, times.length));
          }
          if (open && ["Enter", " "].includes(e.key)) {
            e.preventDefault();
            e.stopPropagation();
            choose(index);
          }
        }}
      >
        <Clock size={16} />
        <motion.span
          key={v}
          initial={{ opacity: 0, y: reduce ? 0 : direction * 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={reduce ? instant : presets.snappy}
        >
          {text(v)}
        </motion.span>
        <ChevronDown size={16} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            key="list"
            ref={panelRef}
            style={{ width: "100%" }}
            className={s.surface}
            initial={{ opacity: 0, y: reduce ? 0 : -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={reduce ? instant : presets.snappy}
          >
            <div id={id} role="listbox" aria-label={label} className={s.list}>
              {times.map((t, j) => (
                <button
                  type="button"
                  key={t}
                  id={id + j}
                  role="option"
                  aria-selected={v === t}
                  data-current={index === j}
                  tabIndex={-1}
                  className={s.item}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => choose(j)}
                >
                  {text(t)}
                  {v === t && <Check size={14} />}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {description && <small>{description}</small>}
    </div>
  );
}
