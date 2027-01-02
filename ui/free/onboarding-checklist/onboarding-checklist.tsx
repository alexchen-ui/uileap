"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { presets, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import { useBound, useNavigation } from "../interaction";
import { ChevronDown, ArrowRight } from "lucide-react";
import "../foundation.css";
import s from "../controls.module.css";

export type OnboardingChecklistProps = {
  label: string;
  value?: string[];
  defaultValue?: string[];
  onChange?: (next: string[]) => void;
  disabled?: boolean;
  options: string[];
  details?: string[];
  onAction?: (title: string) => void | Promise<void>;
  doneTitle?: string;
  onHiddenChange?: (hidden: boolean) => void;
};
export function OnboardingChecklist({
  label,
  value,
  defaultValue,
  onChange,
  disabled,
  options,
  details,
  onAction,
  doneTitle,
  onHiddenChange,
}: OnboardingChecklistProps) {
  const [pending, run] = useState(""),
    [error, warn] = useState(""),
    [v, set] = useBound(value, defaultValue ?? [], onChange),
    [hidden, hide] = useState(false),
    [expanded, expand] = useState(options.find((x) => !v.includes(x))),
    [group, fold] = useState(true),
    [moved, move] = useState(v),
    reduce = useReducedMotion(),
    nav = useNavigation(),
    n = options.filter((x) => v.includes(x)).length;
  const boxes = useRef(new Map<string, HTMLInputElement>());
  const restore = useRef<string | undefined>(undefined);
  const completed = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    const id = restore.current;
    restore.current = undefined;
    if (id !== undefined && document.activeElement === document.body)
      (boxes.current.get(id) ?? completed.current)?.focus({ preventScroll: true });
  }, [moved]);
  useEffect(() => {
    const timer = setTimeout(() => {
      const focused = document.activeElement;
      restore.current = [...boxes.current].find(([, el]) => el === focused)?.[0];
      move(v);
    }, reduce ? 0 : 720);
    return () => clearTimeout(timer);
  }, [JSON.stringify(v), reduce]);
  function visibility(x: boolean) {
    hide(x);
    onHiddenChange?.(x);
  }
  function row(x: string) {
    const checked = v.includes(x),
      open = expanded === x,
      i = options.indexOf(x);
    return (
      <motion.div
        key={x}
        className={s.stack}
        layout={!reduce}
        transition={presets.smooth}
      >
        <div className={s.row}>
          <input
            type="checkbox"
            ref={(el) => {
              if (el) boxes.current.set(x, el);
              else boxes.current.delete(x);
            }}
            aria-label={"Complete " + x}
            checked={checked}
            disabled={disabled}
            onChange={() => {
              set(checked ? v.filter((y) => y !== x) : [...v, x]);
              expand(
                checked ? x : options.find((y) => !v.includes(y) && y !== x),
              );
            }}
          />
          <button
            data-nav
            type="button"
            className={s.flat}
            aria-expanded={open}
            onClick={() => expand(open ? undefined : x)}
            style={{ textDecoration: checked ? "line-through" : "none" }}
          >
            {x}
          </button>
        </div>
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={reduce ? instant : presets.smooth}
              style={{ overflow: "hidden", paddingInlineStart: 26 }}
            >
              <small>{details?.[i]}</small>
              {onAction && !checked && (
                <div>
                  <button
                    type="button"
                    disabled={disabled || !!pending}
                    className={s.small}
                    onClick={async () => {
                      warn("");
                      run(x);
                      try {
                        await onAction(x);
                      } catch {
                        warn("Could not open task. Try again.");
                      } finally {
                        run("");
                      }
                    }}
                  >
                    {pending === x ? "Opening…" : "Open task"}{" "}
                    <ArrowRight size={14} />
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  }
  return (
    <div className={s.root}>
      {hidden ? (
        <button type="button" onClick={() => visibility(false)}>
          Show checklist
        </button>
      ) : (
        <div className={s.card} onKeyDown={(e) => {
          if (e.defaultPrevented || e.nativeEvent.isComposing || e.altKey || e.metaKey || e.ctrlKey) return;
          nav.move(e);
          if (e.defaultPrevented) e.stopPropagation();
        }}>
          <div className={s.split}>
            <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden>
              <circle
                cx="16"
                cy="16"
                r="13"
                stroke="var(--line)"
                strokeWidth="3"
                fill="none"
              />
              <motion.circle
                cx="16"
                cy="16"
                r="13"
                strokeWidth="3"
                fill="none"
                stroke="currentColor"
                transform="rotate(-90 16 16)"
                animate={{ pathLength: n / Math.max(1, options.length) }}
                transition={reduce ? instant : presets.smooth}
              />
            </svg>
            <strong>
              {n > 0 && n === options.length ? (doneTitle ?? "All done") : label}
            </strong>
            <output>
              {n} of {options.length}
            </output>
            <button
              type="button"
              className={s.flat}
              onClick={() => visibility(true)}
            >
              Hide
            </button>
          </div>
          {options.filter((x) => !moved.includes(x)).map(row)}
          <button
            type="button"
            className={s.item}
            ref={completed}
            aria-expanded={group}
            onClick={() => fold(!group)}
          >
            {n} completed <ChevronDown size={14} />
          </button>
          {group && options.filter((x) => moved.includes(x)).map(row)}
          {error && <small role="alert">{error}</small>}
        </div>
      )}
    </div>
  );
}
