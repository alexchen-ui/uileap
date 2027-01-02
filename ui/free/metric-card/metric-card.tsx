"use client";
import { motion } from "motion/react";
import { presets } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import { Flip } from "../interaction";
import { AnimatedCounter } from "../animated-counter/animated-counter";
import "../foundation.css";
import s from "../controls.module.css";

export type MetricCardProps = {
  animateOnView?: boolean;
  baselineLabel?: string;
  label: string;
  value: number;
  previous: number;
  suffix?: string;
  context?: string;
  decimals?: number;
};
export function MetricCard({
  animateOnView = true,
  baselineLabel = "No baseline",
  label,
  value,
  previous,
  suffix,
  context,
  decimals,
}: MetricCardProps) {
  const change = Number.isFinite(value) && Number.isFinite(previous) && previous
      ? ((value - previous) / Math.abs(previous)) * 100
      : null,
    delta = change !== null && Number.isFinite(change) ? Number(change.toFixed(1)) : null,
    reduce = useReducedMotion();
  return (
    <article className={s.root}>
      <div className={s.card}>
        <div className={s.split}>
          <strong>{label}</strong>
          <motion.output
            layout={!reduce}
            transition={presets.morph}
            className={s.chip}
          >
            <Flip>
              {delta === null
                ? baselineLabel
                : (delta > 0 ? "+" : "") + delta.toFixed(1) + "%"}
            </Flip>
          </motion.output>
        </div>
        {Number.isFinite(value) ? <AnimatedCounter
          value={value}
          suffix={suffix}
          decimals={decimals}
          size="lg"
          animateOnView={animateOnView}
        /> : <span>—</span>}
        <small>
          <Flip>
            {context ?? (Number.isFinite(previous) ? "Previous period " + previous.toLocaleString("en-US") : baselineLabel)}
          </Flip>
        </small>
      </div>
    </article>
  );
}
