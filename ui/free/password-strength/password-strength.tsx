"use client";
import { motion } from "motion/react";
import { presets, instant, durations } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import { Circle, CircleCheck } from "lucide-react";
import "../foundation.css";
import s from "../controls.module.css";

export type PasswordStrengthProps = {
  value: string;
  rules?: { label: string; test: (text: string) => boolean }[];
  label?: string;
};
export function PasswordStrength({
  value,
  rules,
  label,
}: PasswordStrengthProps) {
  const list = rules ?? [
    { label: "12 characters", test: (x: string) => x.length >= 12 },
    {
      label: "Mixed case",
      test: (x: string) => /[a-z]/.test(x) && /[A-Z]/.test(x),
    },
    { label: "Number", test: (x: string) => /\d/.test(x) },
    { label: "Symbol", test: (x: string) => /[^a-z0-9\s]/i.test(x) },
  ];
  const checks = list.map((r) => !!value && r.test(value)),
    n = checks.filter(Boolean).length,
    reduce = useReducedMotion();
  return (
    <div className={s.root}>
      <div className={s.split}>
        {label ?? "Requirements"}
        <output>
          {n} of {list.length}
        </output>
      </div>
      <div className={s.row} aria-hidden>
        {list.map((r, i) => (
          <span key={r.label} className={s.dot}>
            <motion.span
              style={{
                display: "block",
                height: "100%",
                background: "var(--ink)",
                transformOrigin: "left",
              }}
              initial={false}
              animate={{ scaleX: i < n ? 1 : 0 }}
              transition={
                reduce
                  ? instant
                  : { ...presets.snappy, delay: i * durations.waveStep }
              }
            />
          </span>
        ))}
      </div>
      {list.map((r, i) => (
        <span className={s.row} key={r.label}>
          <motion.span
            animate={{ scale: reduce ? 1 : checks[i] ? 1 : 0.8 }}
            aria-hidden
          >
            {checks[i] ? <CircleCheck size={16} /> : <Circle size={16} />}
          </motion.span>
          <span className={s.sr}>{checks[i] ? "Met: " : "Not met: "}</span>
          {r.label}
        </span>
      ))}
    </div>
  );
}
