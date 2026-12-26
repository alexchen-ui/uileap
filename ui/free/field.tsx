"use client";
import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "../use-reduced-motion";
import { durations, presets } from "../motion";
import type { ReactNode } from "react";
import "./foundation.css";
import css from "./field.module.css";
export type FieldProps = { label: string; hint?: string; error?: string };
export type Choice = {
  label: string;
  value: string;
  icon?: ReactNode;
  disabled?: boolean;
  description?: string;
};
export type ListProps = {
  label: string;
  options: Choice[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (key: string) => void;
  placeholder?: string;
  disabled?: boolean;
  name?: string;
};
export function Field({
  label,
  hint,
  error,
  id,
  children,
  inline,
}: FieldProps & { id: string; children: ReactNode; inline?: boolean }) {
  const reduce = useReducedMotion();
  if (inline) return <><label className={css.srLabel} htmlFor={id}>{label}</label>{children}</>;
  const message = error || hint;
  return (
    <div className={"ms-format " + css.field}>
      <label htmlFor={id}>{label}</label>
      {children}
      <div id={id + "-info"} aria-live="polite">
        <AnimatePresence initial={false}>
          {message && (
            <motion.div
              className={css.note}
              data-error={!!error}
              initial={{ height: 0 }}
              animate={{ height: "auto" }}
              exit={{ height: 0 }}
              transition={reduce ? { duration: 0 } : presets.smooth}
            >
              <motion.div
                key={message}
                initial={
                  reduce ? false : { opacity: 0, y: 4, filter: "blur(2px)" }
                }
                animate={{ opacity: 1, y: 0, filter: "none" }}
                transition={{ duration: reduce ? 0 : durations.snappy }}
              >
                {message}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
