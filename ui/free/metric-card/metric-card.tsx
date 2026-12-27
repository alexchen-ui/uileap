"use client";
import { motion } from "motion/react";
import { presets } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import { Flip } from "../interaction";
import { AnimatedCounter } from "../animated-counter/animated-counter";
import "../foundation.css";
import s from "../controls.module.css";

export type MetricCardProps = {
  label: string;
  value: number;
  previous: number;
  suffix?: string;
  context?: string;
  decimals?: number;
};
export function MetricCard({
  label,
  value,
  previous,
  suffix,
  context,
  decimals,
}: MetricCardProps) {
  const delta = previous
      ? ((value - previous) / Math.abs(previous)) * 100
      : null,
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
                ? "No baseline"
                : (delta > 0 ? "+" : "") + delta.toFixed(1) + "%"}
            </Flip>
          </motion.output>
        </div>
        <AnimatedCounter
          value={value}
          suffix={suffix}
          decimals={decimals}
          size="lg"
          animateOnView={false}
        />
        <small>
          <Flip>
            {context ?? "Previous period " + previous.toLocaleString("en-US")}
          </Flip>
        </small>
      </div>
    </article>
  );
}
