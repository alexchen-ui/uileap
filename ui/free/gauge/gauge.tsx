"use client";

import * as React from "react";
import { useReducedMotion } from "../../use-reduced-motion";
import "../../motion";
import "../foundation.css";
import styles from "./gauge.module.css";

export type GaugeTone = "accent" | "success" | "warning" | "danger";

export interface GaugeThreshold {
  from: number;
  tone: GaugeTone;
  label: string;
}

export interface GaugeProps {
  value: number;
  min?: number;
  max?: number;
  label: string;
  detail?: string;
  tone?: GaugeTone;
  thresholds?: GaugeThreshold[];
  className?: string;
}

const ARC_PATH = "M 35.67 140.33 A 74 74 0 1 1 140.33 140.33";
const ARC_LENGTH = 2 * Math.PI * 74 * (270 / 360);

function resolveThreshold(
  value: number,
  thresholds?: GaugeThreshold[],
): GaugeThreshold | null {
  if (!thresholds || thresholds.length === 0) return null;
  const sorted = [...thresholds].sort((a, b) => a.from - b.from);
  let active = sorted[0];
  for (const band of sorted) {
    if (value >= band.from) active = band;
  }
  return active;
}

export function Gauge({
  value,
  min = 0,
  max = 100,
  label,
  detail,
  tone = "accent",
  thresholds,
  className,
}: GaugeProps) {
  const reducedMotion = useReducedMotion();
  const rootRef = React.useRef<HTMLDivElement>(null);
  const clamped = Math.max(min, Math.min(max, value));
  const targetPct = max > min ? ((clamped - min) / (max - min)) * 100 : 0;

  const [inView, setInView] = React.useState(false);
  const [displayPct, setDisplayPct] = React.useState(
    reducedMotion ? targetPct : 0,
  );
  const currentRef = React.useRef(reducedMotion ? targetPct : 0);
  const velocityRef = React.useRef(0);
  const hasEnteredRef = React.useRef(false);

  React.useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  React.useEffect(() => {
    if (!inView) return;
    if (reducedMotion) {
      currentRef.current = targetPct;
      velocityRef.current = 0;
      setDisplayPct(targetPct);
      hasEnteredRef.current = true;
      return;
    }

    const isFirst = !hasEnteredRef.current;
    hasEnteredRef.current = true;
    const stiffness = isFirst ? 90 : 140;
    const damping = isFirst ? 19 : 20;
    let rafId = 0;
    let last = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const force = -stiffness * (currentRef.current - targetPct);
      const damper = -damping * velocityRef.current;
      velocityRef.current += (force + damper) * dt;
      currentRef.current += velocityRef.current * dt;

      if (
        Math.abs(targetPct - currentRef.current) < 0.08 &&
        Math.abs(velocityRef.current) < 0.15
      ) {
        currentRef.current = targetPct;
        velocityRef.current = 0;
        setDisplayPct(targetPct);
        return;
      }

      setDisplayPct(currentRef.current);
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [inView, targetPct, reducedMotion]);

  const animatedValue = min + (displayPct / 100) * (max - min);
  const liveBand = resolveThreshold(Math.round(animatedValue), thresholds);
  const finalBand = resolveThreshold(Math.round(clamped), thresholds);
  const activeTone = liveBand?.tone ?? tone;
  const dashOffset =
    ARC_LENGTH * (1 - Math.max(0, Math.min(100, displayPct)) / 100);
  const roundedPct = Math.round(displayPct);
  const ariaText = `${Math.round(targetPct)}%${finalBand ? `, ${finalBand.label}` : ""}`;

  return (
    <div
      ref={rootRef}
      role="meter"
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={clamped}
      aria-valuetext={ariaText}
      data-tone={activeTone}
      className={[styles.root, reducedMotion ? styles.reduced : "", className]
        .filter(Boolean)
        .join(" ")}
    >
      <div className={styles.ring} aria-hidden="true">
        <svg className={styles.svg} viewBox="0 0 176 176">
          <path className={styles.track} d={ARC_PATH} />
          <path
            className={styles.arc}
            d={ARC_PATH}
            strokeDasharray={ARC_LENGTH}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <div className={styles.center}>
          <div className={styles.value}>
            <span>{roundedPct}</span>
            <span className={styles.pct}>%</span>
          </div>
          {liveBand && <span className={styles.band}>{liveBand.label}</span>}
        </div>
      </div>
      <div className={styles.caption}>
        <div className={styles.label}>{label}</div>
        {detail && <div className={styles.detail}>{detail}</div>}
      </div>
    </div>
  );
}
