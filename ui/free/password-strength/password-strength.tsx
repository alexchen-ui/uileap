"use client";
import { motion } from "motion/react";
import { presets, instant, durations } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import { Circle, CircleCheck } from "lucide-react";
import "../foundation.css";
import s from "../controls.module.css";

export type PasswordStrengthProps = {
  translate?: (s: string) => string;
  value: string;
  rules?: { label: string; test: (text: string) => boolean }[];
  label?: string;
};
export function PasswordStrength({
  translate = (s) => s,
  value,
  rules,
  label,
}: PasswordStrengthProps) {
  const list = rules ?? [
    { label: translate("12 characters"), test: (x: string) => Array.from(x).length >= 12 },
    {
      label: translate("Mixed case"),
      test: (x: string) => /\p{Ll}/u.test(x) && /\p{Lu}/u.test(x),
    },
    { label: translate("Number"), test: (x: string) => /\p{Nd}/u.test(x) },
    { label: translate("Symbol"), test: (x: string) => /[\p{P}\p{S}]/u.test(x) },
  ];
  const checks = list.map((r) => !!value && r.test(value)),
    n = checks.filter(Boolean).length,
    reduce = useReducedMotion();
  return (
    <div className={s.root}>
      <div className={s.split}>
        {label ?? translate("Requirements")}
        <output>
          {translate("{met} of {total}").replace("{met}", String(n)).replace("{total}", String(list.length))}
        </output>
      </div>
      <div className={s.row} aria-hidden>
        {list.map((r, i) => (
          <span key={i} className={s.dot}>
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
        <span className={s.row} key={i}>
          <motion.span
            animate={{ scale: reduce ? 1 : checks[i] ? 1 : 0.8 }}
            aria-hidden
          >
            {checks[i] ? <CircleCheck size={16} /> : <Circle size={16} />}
          </motion.span>
          <span className={s.sr}>{translate(checks[i] ? "Met: " : "Not met: ")}</span>
          {r.label}
        </span>
      ))}
    </div>
  );
}
