"use client";
import * as motionBase from "../../motion";

import * as React from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import styles from "./elastic-slider.module.css";

export type SliderMark = number | { value: number; label?: string };

export interface ElasticSliderProps {
  label: string;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  onValueCommit?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  largeStep?: number;
  marks?: SliderMark[];
  format?: (value: number) => string;
  showValue?: boolean;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  name?: string;
  disabled?: boolean;
  className?: string;
}

function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v));
}

export function ElasticSlider({
  label,
  value: controlledValue,
  defaultValue,
  onValueChange,
  onValueCommit,
  min = 0,
  max = 100,
  step: providedStep = 1,
  largeStep,
  marks = [],
  format = (v) => String(v),
  showValue = true,
  startIcon,
  endIcon,
  name,
  disabled = false,
  className,
}: ElasticSliderProps) {
  const step = Number.isFinite(providedStep) && providedStep > 0 ? providedStep : 1;
  const reduced = useReducedMotion();
  const labelId = React.useId();
  const trackRef = React.useRef<HTMLDivElement>(null);
  const [trackWidth, setTrackWidth] = React.useState(300);
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue ?? min);
  const [dragging, setDragging] = React.useState(false);
  const [showTag, setShowTag] = React.useState(false);
  const [poppedMark, setPoppedMark] = React.useState<number | null>(null);
  const lastSnappedRef = React.useRef<number | null>(null);
  const hideTimerRef = React.useRef<number | null>(null);

  const isControlled = controlledValue !== undefined;
  const current = clamp(isControlled ? controlledValue : uncontrolled, min, max);
  const normalizedMarks = React.useMemo(
    () => marks.map((m) => (typeof m === "number" ? { value: m } : m)),
    [marks],
  );

  React.useEffect(() => {
    const el = trackRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w) setTrackWidth(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const stretchRaw = useMotionValue(0);
  const stretchSpring = useSpring(stretchRaw, motionBase.presets.gentle);
  const stretchPx = reduced ? stretchRaw : stretchSpring;

  const pct = ((current - min) / Math.max(1e-6, max - min)) * 100;
  const thumbXRaw = useMotionValue((pct / 100) * trackWidth);
  const tagXSpring = useSpring(thumbXRaw, motionBase.presets.gentle);
  const tagTilt = useTransform(tagXSpring, () => {
    if (reduced) return 0;
    const v = tagXSpring.getVelocity();
    return clamp(v * 0.018, -16, 16);
  });

  React.useEffect(() => {
    thumbXRaw.set((pct / 100) * trackWidth);
  }, [pct, trackWidth, thumbXRaw]);

  const scaleX = useTransform(
    stretchPx,
    (s) => 1 + Math.abs(s) / Math.max(1, trackWidth),
  );
  const thumbStretch = useTransform(
    stretchPx,
    (s) => s * 0.35 + Math.abs(s) * (pct / 100 - 0.5),
  );
  const scaleY = useTransform(
    stretchPx,
    (s) => 1 - Math.min(0.2, Math.abs(s) * 0.0085),
  );
  const trackShift = useTransform(stretchPx, (s) => s * 0.35);
  const startPush = useTransform(stretchPx, (s) => (s < 0 ? s * 0.6 : 0));
  const endPush = useTransform(stretchPx, (s) => (s > 0 ? s * 0.6 : 0));

  const snapStep = React.useCallback(
    (v: number) =>
      Number(
        clamp(Math.round((v - min) / step) * step + min, min, max).toFixed(10),
      ),
    [min, max, step],
  );

  const commit = React.useCallback(
    (v: number) => {
      onValueCommit?.(v);
    },
    [onValueCommit],
  );

  const latest = React.useRef(current);
  const activePointer = React.useRef<number | null>(null);
  const updateValue = React.useCallback(
    (next: number) => {
      const snapped = snapStep(next);
      latest.current = snapped;
      if (!isControlled) setUncontrolled(snapped);
      if (snapped !== current) onValueChange?.(snapped);
      return snapped;
    },
    [snapStep, isControlled, current, onValueChange],
  );

  const triggerDetentPop = React.useCallback(
    (val: number) => {
      if (reduced) return;
      setPoppedMark(val);
      if (typeof navigator !== "undefined" && navigator.vibrate) {
        try {
          navigator.vibrate(6);
        } catch {}
      }
      window.setTimeout(
        () => setPoppedMark((prev) => (prev === val ? null : prev)),
        220,
      );
    },
    [reduced],
  );

  const handlePointer = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect) return;
    const rawX = clientX - rect.left;
    const w = Math.max(1, rect.width);

    if (rawX < 0) {
      stretchRaw.set(reduced ? 0 : -22 * (1 - Math.exp(-Math.abs(rawX) / 110)));
      updateValue(min);
      return;
    }
    if (rawX > w) {
      stretchRaw.set(reduced ? 0 : 22 * (1 - Math.exp(-(rawX - w) / 110)));
      updateValue(max);
      return;
    }

    stretchRaw.set(0);
    for (const m of normalizedMarks) {
      const mx = ((m.value - min) / (max - min)) * w;
      if (Math.abs(rawX - mx) <= 7) {
        if (lastSnappedRef.current !== m.value) {
          lastSnappedRef.current = m.value;
          triggerDetentPop(m.value);
        }
        updateValue(m.value);
        return;
      }
    }
    lastSnappedRef.current = null;
    updateValue(min + clamp(rawX / w, 0, 1) * (max - min));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.nativeEvent.isComposing) return;
    const lStep = largeStep ?? (max - min) / 10;
    const delta = e.shiftKey ? lStep : step;
    let next: number | null = null;

    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      if (current >= max && !reduced) {
        stretchRaw.set(10);
        window.setTimeout(() => stretchRaw.set(0), 110);
      }
      next = current + delta;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      if (current <= min && !reduced) {
        stretchRaw.set(-10);
        window.setTimeout(() => stretchRaw.set(0), 110);
      }
      next = current - delta;
    } else if (e.key === "PageUp") {
      next = current + lStep;
    } else if (e.key === "PageDown") {
      next = current - lStep;
    } else if (e.key === "Home") {
      next = min;
    } else if (e.key === "End") {
      next = max;
    } else {
      return;
    }

    e.preventDefault();
    e.stopPropagation();
    const committed = updateValue(next);
    setShowTag(true);
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    hideTimerRef.current = window.setTimeout(() => setShowTag(false), 900);
    commit(committed);
  };

  return (
    <div
      className={[styles.root, disabled ? styles.disabled : "", className]
        .filter(Boolean)
        .join(" ")}
    >
      <div className={styles.header}>
        <span id={labelId} className={styles.label}>
          {label}
        </span>
        {showValue ? (
          <span className={styles.value} aria-hidden="true">
            {format(current)}
          </span>
        ) : null}
      </div>

      <div className={styles.row}>
        {startIcon ? (
          <motion.span
            className={styles.icon}
            style={{ x: startPush }}
            aria-hidden="true"
          >
            {startIcon}
          </motion.span>
        ) : null}

        <div
          ref={trackRef}
          className={styles.trackArea}
          onPointerDown={(e) => {
            if (disabled || !e.isPrimary || e.button !== 0 || activePointer.current !== null)
              return;
            activePointer.current = e.pointerId;
            if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
            e.currentTarget
              .querySelector<HTMLElement>("[role=slider]")
              ?.focus({ preventScroll: true });
            e.preventDefault();
            e.currentTarget.setPointerCapture(e.pointerId);
            setDragging(true);
            setShowTag(true);
            handlePointer(e.clientX);
          }}
          onPointerMove={(e) => {
            if (activePointer.current !== e.pointerId || disabled) return;
            handlePointer(e.clientX);
          }}
          onPointerUp={(e) => {
            if (activePointer.current !== e.pointerId) return;
            activePointer.current = null;
            setDragging(false);
            setShowTag(false);
            stretchRaw.set(0);
            if (!disabled) commit(latest.current);
          }}
          onLostPointerCapture={(e) => {
            if (activePointer.current !== e.pointerId) return;
            activePointer.current = null;
            setDragging(false);
            setShowTag(false);
            stretchRaw.set(0);
          }}
        >
          <motion.div
            aria-hidden="true"
            className={styles.tag}
            style={{
              x: reduced ? thumbXRaw : tagXSpring,
              rotate: tagTilt,
            }}
            animate={{ opacity: showTag ? 1 : 0 }}
            transition={{ duration: motionBase.durations.fast }}
          >
            {format(current)}
          </motion.div>

          <motion.div
            className={styles.shell}
            style={{ x: trackShift, scaleX, scaleY }}
          >
            <div className={styles.fill} style={{ width: `${pct}%` }} />
            {normalizedMarks.map((m) => {
              const mp = ((m.value - min) / (max - min)) * 100;
              return (
                <span
                  key={m.value}
                  aria-hidden="true"
                  className={[
                    styles.tick,
                    m.value <= current ? styles.tickPassed : "",
                    poppedMark === m.value ? styles.tickPop : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  style={{ left: `${mp}%` }}
                />
              );
            })}
          </motion.div>

          <motion.div
            role="slider"
            tabIndex={disabled ? -1 : 0}
            aria-labelledby={labelId}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={current}
            aria-valuetext={format(current)}
            aria-disabled={disabled || undefined}
            className={styles.thumb}
            style={{ left: `${pct}%`, x: thumbStretch }}
            animate={{ scale: dragging && !reduced ? 1.28 : 1 }}
            transition={
              reduced ? { duration: 0 } : motionBase.presets.responsive
            }
            onKeyDown={handleKeyDown}
          />
        </div>

        {endIcon ? (
          <motion.span
            className={styles.icon}
            style={{ x: endPush }}
            aria-hidden="true"
          >
            {endIcon}
          </motion.span>
        ) : null}
      </div>

      {normalizedMarks.some((m) => m.label) ? (
        <div className={styles.marks} aria-hidden="true">
          {normalizedMarks.map((m) => {
            if (!m.label) return null;
            const mp = ((m.value - min) / (max - min)) * 100;
            return (
              <button
                key={m.value}
                type="button"
                tabIndex={-1}
                disabled={disabled}
                className={[
                  styles.markBtn,
                  mp <= 1 ? styles.edgeStart : mp >= 99 ? styles.edgeEnd : "",
                  Math.abs(m.value - current) < step * 0.6
                    ? styles.markActive
                    : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                style={{ left: `${mp}%` }}
                onClick={() => {
                  const committed = updateValue(m.value);
                  triggerDetentPop(m.value);
                  commit(committed);
                }}
              >
                {m.label}
              </button>
            );
          })}
        </div>
      ) : null}

      {name ? <input type="hidden" name={name} disabled={disabled} value={current} /> : null}
    </div>
  );
}
