"use client";
import { motion, useSpring, useTransform } from "motion/react";
import { Check } from "lucide-react";
import { useEffect } from "react";
import { presets } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import css from "./progress.module.css";
export function Progress({
  label,
  value,
  max = 100,
  showValue = true,
}: {
  label: string;
  value: number | null;
  max?: number;
  showValue?: boolean;
}) {
  const pending = value === null || !Number.isFinite(value) || !Number.isFinite(max) || max <= 0;
  const clamp = (n: number) => Math.min(100, Math.max(0, n));
  const percent = pending ? 0 : clamp((value / max) * 100);
  const reduce = useReducedMotion(),
    amount = useSpring(percent, presets.smooth);
  useEffect(() => {
    if (reduce) amount.jump(percent);
    else amount.set(percent);
  }, [amount, percent, reduce]);
  const width = useTransform(amount, (n) => clamp(n) + "%"),
    text = useTransform(amount, (n) => Math.round(clamp(n)) + "%");
  return (
    <div
      className={"ms-format " + css.root}
      role="progressbar"
      aria-label={label}
      aria-valuenow={pending ? undefined : Math.round(percent)}
      aria-valuetext={pending ? undefined : Math.round(percent) + "%"}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className={css.caption}>
        {label}
        {showValue && !pending && (
          <span>
            {percent === 100 && <Check size={15} />}
            <motion.span>{text}</motion.span>
          </span>
        )}
      </div>
      <div className={css.bar}>
        {pending ? <div className={css.pending} /> : <motion.div style={{ width }} />}
      </div>
    </div>
  );
}
