"use client";
import * as motionBase from "../../motion";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "../../use-reduced-motion";
import { presets } from "../../motion";
import "../foundation.css";
import styles from "./countdown.module.css";

export type CountdownUnit = "days" | "hours" | "minutes" | "seconds";
export type CountdownVariant = "large" | "compact";

export interface CountdownProps {
  /** Target point in time (Date, epoch ms, or ISO string). */
  target: Date | number | string;
  /** IANA time zone used when parsing offset-less ISO target strings. */
  timeZone?: string;
  /** Units to display, ordered largest to smallest. */
  units?: CountdownUnit[];
  /** Visual presentation: large labeled digits or compact inline pill. */
  variant?: CountdownVariant;
  /** Content shown once the countdown reaches zero. */
  completeLabel?: React.ReactNode;
  /** Fired once when the countdown reaches zero while mounted. */
  onComplete?: () => void;
  /** Accessible label for the timer region. */
  label?: string;
  /** Clock source returning current epoch milliseconds. */
  clock?: () => number;
  /** Extra class on the root element. */
  className?: string;
}

const DEFAULT_UNITS: CountdownUnit[] = ["days", "hours", "minutes", "seconds"];

const UNIT_MS: Record<CountdownUnit, number> = {
  days: 86_400_000,
  hours: 3_600_000,
  minutes: 60_000,
  seconds: 1_000,
};

const UNIT_LABELS: Record<CountdownUnit, string> = {
  days: "Days",
  hours: "Hours",
  minutes: "Minutes",
  seconds: "Seconds",
};

const COMPACT_SUFFIX: Record<CountdownUnit, string> = {
  days: "d",
  hours: "h",
  minutes: "m",
  seconds: "s",
};

const HAS_OFFSET_RE = /(Z|[+-]\d{2}:?\d{2})$/i;

function getTimeZoneOffsetMs(utcMs: number, timeZone: string): number {
  const dtf = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  const parts = dtf.formatToParts(new Date(utcMs));
  const map: Record<string, number> = {};
  for (const p of parts) {
    if (p.type !== "literal") map[p.type] = Number(p.value);
  }
  const asUtc = Date.UTC(
    map.year,
    (map.month ?? 1) - 1,
    map.day ?? 1,
    map.hour ?? 0,
    map.minute ?? 0,
    map.second ?? 0,
  );
  return asUtc - utcMs;
}

/**
 * Resolves a Date, epoch timestamp, or ISO string into epoch milliseconds.
 * Offset-less ISO strings are interpreted in `timeZone` (or UTC if omitted).
 */
export function toEpoch(
  target: Date | number | string,
  timeZone?: string,
): number {
  if (typeof target === "number") return target;
  if (target instanceof Date) return target.getTime();
  const trimmed = target.trim();
  if (HAS_OFFSET_RE.test(trimmed)) {
    return Date.parse(trimmed);
  }
  const match = trimmed.match(
    /^(\d{4})-(\d{2})-(\d{2})(?:[T\s](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?)?$/,
  );
  if (!match) {
    return Date.parse(trimmed);
  }
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const hour = Number(match[4] ?? 0);
  const minute = Number(match[5] ?? 0);
  const second = Number(match[6] ?? 0);
  const ms = Number((match[7] ?? "0").padEnd(3, "0"));
  const naiveUtc = Date.UTC(year, month, day, hour, minute, second, ms);

  if (!timeZone) return naiveUtc;
  try {
    const off1 = getTimeZoneOffsetMs(naiveUtc, timeZone);
    const guess = naiveUtc - off1;
    const off2 = getTimeZoneOffsetMs(guess, timeZone);
    return naiveUtc - off2;
  } catch {
    return naiveUtc;
  }
}

function splitUnits(
  remainingMs: number,
  units: CountdownUnit[],
): Record<CountdownUnit, number> {
  const result: Record<CountdownUnit, number> = {
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  };
  let left = Math.max(0, Math.ceil(remainingMs / 1000) * 1000);
  for (const unit of units) {
    const step = UNIT_MS[unit];
    const value = Math.floor(left / step);
    result[unit] = value;
    left -= value * step;
  }
  return result;
}

interface DigitWheelProps {
  digit: number;
  maxDigit: number;
  reduced: boolean;
  revealDelay: number;
  initialReveal: boolean;
}

function DigitWheel({
  digit,
  maxDigit,
  reduced,
  revealDelay,
  initialReveal,
}: DigitWheelProps) {
  const clamped = Math.max(0, Math.min(maxDigit, digit));
  const items = React.useMemo(
    () => Array.from({ length: maxDigit + 1 }, (_, i) => i),
    [maxDigit],
  );

  return (
    <span className={styles.wheel} aria-hidden="true">
      <span className={styles.sizer}>0</span>
      <motion.span
        className={styles.strip}
        initial={initialReveal && !reduced ? { y: "0%" } : false}
        animate={{ y: `-${(clamped / (maxDigit + 1)) * 100}%` }}
        transition={
          reduced
            ? { duration: 0 }
            : initialReveal
              ? {
                  duration: motionBase.durations.spin,
                  delay: revealDelay,
                  ease: [0.22, 1, 0.36, 1],
                }
              : presets.snappy
        }
      >
        {items.map((n) => (
          <span key={n} className={styles.digit}>
            {n}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

export const Countdown = React.forwardRef<HTMLDivElement, CountdownProps>(
  function Countdown(
    {
      target,
      timeZone,
      units = DEFAULT_UNITS,
      variant = "large",
      completeLabel = "Live now",
      onComplete,
      label = "Time remaining",
      clock = Date.now,
      className,
    },
    ref,
  ) {
    const reduced = useReducedMotion();
    const targetMs = React.useMemo(
      () => toEpoch(target, timeZone),
      [target, timeZone],
    );
    const [remainingMs, setRemainingMs] = React.useState(() =>
      Math.max(0, targetMs - clock()),
    );
    const [initialReveal, setInitialReveal] = React.useState(true);
    const completedRef = React.useRef<number | null>(null);
    const onCompleteRef = React.useRef(onComplete);
    onCompleteRef.current = onComplete;

    React.useEffect(() => {
      const id = window.setTimeout(() => setInitialReveal(false), 900);
      return () => window.clearTimeout(id);
    }, []);

    React.useEffect(() => {
      if (completedRef.current !== targetMs) completedRef.current = null;
      const sync = () => {
        const next = Math.max(0, targetMs - clock());
        setRemainingMs(next);
        if (next === 0 && completedRef.current !== targetMs) {
          completedRef.current = targetMs;
          onCompleteRef.current?.();
        }
      };
      sync();
      const interval = window.setInterval(sync, 250);
      const onVis = () => sync();
      document.addEventListener("visibilitychange", onVis);
      return () => {
        window.clearInterval(interval);
        document.removeEventListener("visibilitychange", onVis);
      };
    }, [targetMs, clock]);

    const isComplete = remainingMs <= 0;
    const values = React.useMemo(
      () => splitUnits(remainingMs, units),
      [remainingMs, units],
    );

    const accessibleText = isComplete
      ? `${label}: ${typeof completeLabel === "string" ? completeLabel : "Complete"}`
      : `${label}: ${units.map((u) => `${values[u]} ${UNIT_LABELS[u].toLowerCase()}`).join(", ")}`;

    let wheelIndex = 0;

    return (
      <div
        ref={ref}
        role="timer"
        aria-label={accessibleText}
        data-variant={variant}
        data-complete={isComplete ? "true" : "false"}
        className={[
          styles.root,
          variant === "compact" ? styles.compact : styles.large,
          className ?? "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <AnimatePresence mode="wait" initial={false}>
          {isComplete ? (
            <motion.div
              key="complete"
              className={styles.completeShell}
              initial={
                reduced
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.92, filter: "blur(6px)" }
              }
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={
                reduced
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.94, filter: "blur(6px)" }
              }
              transition={
                reduced
                  ? { duration: motionBase.durations.instant }
                  : {
                      duration: motionBase.durations.considered,
                      ease: [0.22, 1, 0.36, 1],
                    }
              }
            >
              <span className={styles.liveDotWrap} aria-hidden="true">
                {!reduced && <span className={styles.livePulse} />}
                <span className={styles.liveDot} />
              </span>
              <span className={styles.completeText}>{completeLabel}</span>
            </motion.div>
          ) : (
            <motion.div
              key="running"
              className={styles.grid}
              initial={
                reduced
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.96, filter: "blur(4px)" }
              }
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={
                reduced
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.94, filter: "blur(6px)" }
              }
              transition={
                reduced
                  ? { duration: motionBase.durations.instant }
                  : {
                      duration: motionBase.durations.swap,
                      ease: [0.22, 1, 0.36, 1],
                    }
              }
            >
              {units.map((unit, idx) => {
                const raw = String(values[unit]).padStart(2, "0");
                const digits = raw.split("").map((ch) => Number(ch));
                const isSexagesimal = unit === "minutes" || unit === "seconds";

                return (
                  <React.Fragment key={unit}>
                    <div className={styles.unit}>
                      <div className={styles.digits}>
                        {digits.map((d, dIdx) => {
                          const maxDigit =
                            isSexagesimal && dIdx === 0 && digits.length === 2
                              ? 5
                              : 9;
                          const delay = wheelIndex * 0.035;
                          wheelIndex += 1;
                          return (
                            <DigitWheel
                              key={`${unit}-${dIdx}`}
                              digit={d}
                              maxDigit={maxDigit}
                              reduced={reduced}
                              revealDelay={delay}
                              initialReveal={initialReveal}
                            />
                          );
                        })}
                        {variant === "compact" && (
                          <span className={styles.compactSuffix}>
                            {COMPACT_SUFFIX[unit]}
                          </span>
                        )}
                      </div>
                      {variant === "large" && (
                        <span className={styles.name}>{UNIT_LABELS[unit]}</span>
                      )}
                    </div>
                    {idx < units.length - 1 && variant === "large" && (
                      <span className={styles.colon} aria-hidden="true">
                        :
                      </span>
                    )}
                  </React.Fragment>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  },
);
