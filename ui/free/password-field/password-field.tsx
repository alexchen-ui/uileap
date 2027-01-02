"use client";
import { useLayoutEffect, useState, useRef, useId } from "react";
import { motion } from "motion/react";
import { presets, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import { Field } from "../field";
import { useBound } from "../interaction";
import "../foundation.css";
import s from "../controls.module.css";

export type PasswordFieldProps = {
  translate?: (s: string) => string;
  label: string;
  value?: string;
  defaultValue?: string;
  onChange?: (next: string) => void;
  disabled?: boolean;
  description?: string;
  error?: string;
  autoComplete?: string;
  name?: string;
};
export function PasswordField({
  translate = (s) => s,
  label,
  value,
  defaultValue,
  onChange,
  disabled,
  description,
  error,
  autoComplete,
  name,
}: PasswordFieldProps) {
  const [v, set] = useBound(value, defaultValue ?? "", onChange),
    [show, toggle] = useState(false),
    input = useRef<HTMLInputElement>(null),
    id = useId(),
    reduce = useReducedMotion();
  const selection = useRef<[number | null, number | null, "forward" | "backward" | "none" | undefined] | null>(null);
  useLayoutEffect(() => {
    const range = selection.current;
    // Chromium resets the caret after React finishes changing the input type.
    selection.current = null;
    if (!range) return;
    const frame = requestAnimationFrame(() => input.current?.setSelectionRange(...range));
    return () => cancelAnimationFrame(frame);
  }, [show]);
  return (
    <div className={s.root}>
      <Field id={id} label={label} hint={description} error={error}>
        <div className={s.shell}>
          <input
            ref={input}
            id={id}
            disabled={disabled}
            name={name}
            className={s.plain}
            aria-describedby={id + "-info"}
            aria-invalid={!!error}
            type={show ? "text" : "password"}
            autoComplete={autoComplete ?? "current-password"}
            value={v}
            onChange={(e) => set(e.target.value)}
          />
          <button
            type="button"
            disabled={disabled}
            className={s.flat}
            aria-pressed={show}
            aria-label={translate(show ? "Hide password" : "Show password")}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              const el = input.current;
              if (el) selection.current = [el.selectionStart, el.selectionEnd, el.selectionDirection ?? undefined];
              toggle((current) => !current);
            }}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              stroke="currentColor"
              fill="none"
              strokeWidth="1.8"
              aria-hidden
            >
              <path d="M2 12 Q12 -3 22 12 Q12 27 2 12Z" />
              <circle cx="12" cy="12" r="3" />
              <motion.path
                d="M3 3L21 21"
                initial={false}
                animate={{ pathLength: show ? 1 : 0 }}
                transition={reduce ? instant : presets.snappy}
              />
            </svg>
          </button>
        </div>
      </Field>
    </div>
  );
}
