"use client";
import { useEffect, useRef, useId } from "react";
import { motion } from "motion/react";
import { instant, durations } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import { Field } from "../field";
import { useBound, limit } from "../interaction";
import "../foundation.css";
import s from "../controls.module.css";

export type OtpInputProps = {
  label: string;
  value?: string;
  defaultValue?: string;
  onChange?: (next: string) => void;
  disabled?: boolean;
  length: number;
  onComplete?: (code: string) => void;
  error?: string;
  description?: string;
  autoFocus?: boolean;
  alphanumeric?: boolean;
};
export function OtpInput({
  label,
  value,
  defaultValue,
  onChange,
  disabled,
  length,
  onComplete,
  error,
  description,
  autoFocus,
  alphanumeric,
}: OtpInputProps) {
  const [v, set] = useBound(value, defaultValue ?? "", onChange),
    size = Number.isFinite(length) ? limit(Math.floor(length), 1, 12) : 6,
    id = useId(),
    els = useRef<Array<HTMLInputElement | null>>([]),
    reduce = useReducedMotion(),
    done = useRef(""),
    gap = " ";
  useEffect(() => {
    if (v.length !== size || v.includes(gap)) done.current = "";
  }, [v, size]);
  function focus(i: number) {
    const el = els.current[limit(i, 0, size - 1)];
    el?.focus();
    el?.select();
  }
  function write(i: number, raw: string) {
    const normalized = raw.normalize("NFKC").replace(alphanumeric ? /[^a-z0-9]/gi : /[^0-9]/g, "");
    if (normalized.length >= size) i = 0;
    const text = normalized.slice(0, size - i);
    if (raw && !text) return;
    const next = (
      v.padEnd(size, gap).slice(0, i) +
      (text || gap) +
      v.slice(i + Math.max(1, text.length), size)
    ).trimEnd();
    if (next !== v) {
      set(next);
      if (next.length === size && !next.includes(gap)) {
        if (done.current !== next) onComplete?.(next);
        done.current = next;
      } else done.current = "";
    }
    focus(i + text.length);
  }
  return (
    <div className={s.root} role="group" aria-label={label}>
      <strong>{label}</strong>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(" + size + ",minmax(0,1fr))",
          gap: 6,
        }}
      >
        {Array.from({ length: size }, (_, i) => (
          <motion.div
            key={i}
            className={s.shell}
            style={{ padding: 0, overflow: "hidden" }}
            animate={{ scale: reduce || !v[i]?.trim() ? 1 : [0.93, 1] }}
            transition={reduce ? instant : { duration: durations.fast }}
          >
            <Field
              inline
              label={label + ", digit " + (i + 1) + " of " + size}
              id={id + i}
            >
              <input
                ref={(el) => {
                  els.current[i] = el;
                }}
                id={id + i}
                autoFocus={i === 0 && autoFocus}
                disabled={disabled}
                className={s.plain}
                style={{ textAlign: "center", height: 46 }}
                aria-invalid={!!error}
                aria-describedby={id + "note"}
                inputMode={alphanumeric ? "text" : "numeric"}
                autoComplete={i ? "off" : "one-time-code"}
                value={v[i]?.trim() ?? ""}
                onFocus={(e) => e.target.select()}
                onClick={(e) => e.currentTarget.select()}
                onPaste={(e) => {
                  e.preventDefault();
                  const pasted = e.clipboardData.getData("text");
                  if (pasted) write(i, pasted);
                }}
                onChange={(e) => write(i, e.target.value)}
                onKeyDown={(e) => {
                  if (e.nativeEvent.isComposing) return;
                  if (e.key === "Delete" || e.key === "Backspace") {
                    e.preventDefault();
                    write(
                      e.key === "Backspace" && !v[i]?.trim()
                        ? Math.max(0, i - 1)
                        : i,
                      "",
                    );
                  }
                  if (
                    ["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)
                  ) {
                    e.preventDefault();
                    focus(
                      e.key === "Home"
                        ? 0
                        : e.key === "End"
                          ? size - 1
                          : i + (e.key === "ArrowLeft" ? -1 : 1),
                    );
                  }
                }}
              />
            </Field>
          </motion.div>
        ))}
      </div>
      <small
        role={error ? "alert" : undefined}
        id={id + "note"}
        aria-live="polite"
      >
        {error || description}
      </small>
    </div>
  );
}
