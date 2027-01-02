"use client";
import { useLayoutEffect, useState, useRef, useId } from "react";
import { motion } from "motion/react";
import { presets, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import { Field } from "../field";
import { useBound, limit } from "../interaction";
import { MoveHorizontal } from "lucide-react";
import "../foundation.css";
import s from "../controls.module.css";

function calculate(raw: string) {
  const match = raw.trim().match(/^(-?[\d.]+)\s*([+*/-])\s*(-?[\d.]+)$/);
  if (!match) return raw.trim() ? Number(raw) : NaN;
  const [, a, op, b] = match;
  return op === "+"
    ? +a + +b
    : op === "-"
      ? +a - +b
      : op === "*"
        ? +a * +b
        : +a / +b;
}

export type ScrubInputProps = {
  translate?: (s: string) => string;
  label: string;
  value?: number;
  defaultValue?: number;
  onChange?: (next: number) => void;
  disabled?: boolean;
  min?: number;
  max?: number;
  step?: number;
  precision?: number;
  fineStep?: number;
  coarseStep?: number;
  pixelsPerStep?: number;
  units?: string[];
  unit?: string;
  onUnitChange?: (unit: string) => void;
  onCommit?: (value: number) => void;
  wrap?: boolean;
  resetValue?: number;
};
export function ScrubInput({
  translate = (s) => s,
  label,
  value,
  defaultValue,
  onChange,
  disabled,
  min,
  max,
  step,
  precision,
  fineStep,
  coarseStep,
  pixelsPerStep,
  units,
  unit,
  onUnitChange,
  onCommit,
  wrap,
  resetValue,
}: ScrubInputProps) {
  const [multiplier, showStep] = useState(""),
    [n, set] = useBound(value, defaultValue ?? 0, onChange),
    [draft, edit] = useState<string | null>(null),
    [pull, tug] = useState(0),
    [active, dragging] = useState(false),
    id = useId(),
    reduce = useReducedMotion(),
    drag = useRef<{ id: number; x: number; base: number; latest: number } | null>(null);
  const lo = min ?? -1e9,
    hi = max ?? 1e9,
    by = step ?? 1;
  function modify(raw: number, commit = false) {
    if (!Number.isFinite(raw)) return;
    const span = hi - lo;
    let x = raw;
    if (wrap && span > 0 && (raw < lo || raw > hi))
      x = lo + ((((raw - lo) % span) + span) % span);
    const v = +limit(x, lo, hi).toFixed(limit(precision ?? 2, 0, 10));
    set(v);
    if (drag.current) {
      drag.current.latest = v;
      tug(12 * Math.tanh((x - v) / 18));
    }
    if (commit) onCommit?.(v);
  }
  function delta(e: { shiftKey: boolean; altKey: boolean }) {
    return e.altKey
      ? (fineStep ?? by / 10)
      : e.shiftKey
        ? (coarseStep ?? by * 10)
        : by;
  }
  function cancel() {
    if (drag.current) set(drag.current.base);
    drag.current = null;
    tug(0);
    dragging(false);
    edit(null);
  }
  // useBound compares against the current value. Keep the Escape handler
  // in sync with each committed drag update, including controlled changes.
  useLayoutEffect(() => {
    if (!active) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.isComposing && drag.current) {
        e.preventDefault();
        e.stopPropagation();
        cancel();
      }
    };
    window.addEventListener("keydown", key, true);
    return () => window.removeEventListener("keydown", key, true);
  });
  return (
    <div className={s.root}>
      <motion.div
        className={s.shell}
        style={{ isolation: "isolate", overflow: "hidden" }}
        animate={{ x: reduce ? 0 : pull }}
        transition={presets.responsive}
      >
        {min != null && max != null && (
          <motion.span
            aria-hidden
            style={{
              position: "absolute",
              inset: 0,
              zIndex: -1,
              background: "var(--soft)",
              transformOrigin: "left",
            }}
            initial={false}
            animate={{ scaleX: limit((n - lo) / (hi - lo || 1), 0, 1) }}
            transition={reduce || active ? instant : presets.snappy}
          />
        )}
        <span
          style={{
            cursor: "ew-resize",
            touchAction: "none",
            userSelect: "none",
            display: "flex",
            gap: 4,
            alignItems: "center",
          }}
          onDoubleClick={() => {
            if (!disabled) modify(resetValue ?? defaultValue ?? 0, true);
          }}
          onPointerDown={(e) => {
            if (disabled || !e.isPrimary || e.button !== 0 || drag.current) return;
            showStep("");
            dragging(true);
            drag.current = { id: e.pointerId, x: e.clientX, base: n, latest: n };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (d?.id === e.pointerId && !disabled) {
              showStep(e.altKey ? "×0.1" : e.shiftKey ? "×10" : "");
              const px = Math.max(1, pixelsPerStep ?? 2),
                ticks = Math.trunc((e.clientX - d.x) / px);
              if (ticks) {
                d.x += ticks * px;
                modify(d.latest + ticks * delta(e));
              }
            }
          }}
          onPointerCancel={(e) => { if (drag.current?.id === e.pointerId) cancel(); }}
          onLostPointerCapture={(e) => {
            if (drag.current?.id !== e.pointerId) return;
            if (!disabled) onCommit?.(drag.current.latest);
            drag.current = null;
            tug(0);
            dragging(false);
          }}
        >
          <MoveHorizontal size={14} />
          {label}
        </span>
        <Field inline id={id} label={label}>
          <input
            id={id}
            className={s.plain}
            disabled={disabled}
            value={draft ?? n}
            onChange={(e) => edit(e.target.value)}
            onBlur={() => {
              if (draft !== null) modify(calculate(draft), true);
              edit(null);
            }}
            onKeyDown={(e) => {
              if (e.defaultPrevented || e.nativeEvent.isComposing || e.ctrlKey || e.metaKey) return;
              if (e.key === "Escape" && (drag.current || draft !== null)) {
                e.preventDefault();
                e.stopPropagation();
                cancel();
              }
              if (e.key === "Enter") {
                e.preventDefault();
                e.stopPropagation();
                e.currentTarget.blur();
              }
              if (["ArrowUp", "ArrowDown"].includes(e.key)) {
                e.preventDefault();
                e.stopPropagation();
                edit(null);
                modify(n + delta(e) * (e.key === "ArrowUp" ? 1 : -1), true);
              }
            }}
          />
        </Field>
        {active && multiplier && <small>{multiplier}</small>}
        {units ? (
          <select
            className={s.flat}
            disabled={disabled}
            aria-label={translate("{label} unit").replace("{label}", () => label)}
            value={unit}
            onChange={(e) => onUnitChange?.(e.target.value)}
          >
            {units.map((u) => (
              <option key={u}>{u}</option>
            ))}
          </select>
        ) : (
          unit
        )}
      </motion.div>
    </div>
  );
}
