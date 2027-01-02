"use client";
import * as motionBase from "../../motion";

import * as React from "react";
import { motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { useReducedMotion } from "../../use-reduced-motion";
import { presets } from "../../motion";
import "../foundation.css";
import styles from "./expandable-text.module.css";

export interface ExpandableTextProps {
  children: React.ReactNode;
  lines?: number;
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  moreLabel?: string;
  lessLabel?: string;
  className?: string;
}

export function ExpandableText({
  children,
  lines = 3,
  expanded: controlledExpanded,
  defaultExpanded = false,
  onExpandedChange,
  moreLabel = "Read more",
  lessLabel = "Show less",
  className,
}: ExpandableTextProps) {
  const reduced = useReducedMotion();
  const contentId = React.useId();
  const textRef = React.useRef<HTMLDivElement>(null);
  const [uncontrolledExpanded, setUncontrolledExpanded] =
    React.useState(defaultExpanded);
  const [metrics, setMetrics] = React.useState<{
    clamped: number;
    full: number;
    overflows: boolean;
  }>({
    clamped: 0,
    full: 0,
    overflows: false,
  });

  const isControlled = controlledExpanded !== undefined;
  const isExpanded = isControlled ? controlledExpanded : uncontrolledExpanded;

  const setExpanded = React.useCallback(
    (next: boolean) => {
      if (!isControlled) setUncontrolledExpanded(next);
      onExpandedChange?.(next);
    },
    [isControlled, onExpandedChange],
  );

  React.useLayoutEffect(() => {
    const el = textRef.current;
    if (!el) return;

    const measure = () => {
      const lh = parseFloat(getComputedStyle(el).lineHeight) || 22;
      const count = Number.isFinite(lines) ? Math.max(1, Math.trunc(lines)) : 3;
      const clamped = Math.ceil(lh * count);
      const full = Math.ceil(el.scrollHeight);
      setMetrics((previous) => previous.full === full && previous.clamped === clamped
        ? previous
        : { clamped, full, overflows: full > clamped + 2 });
    };

    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [lines, children]);

  const targetHeight = metrics.overflows
    ? isExpanded
      ? metrics.full
      : metrics.clamped
    : metrics.full || "auto";

  return (
    <div className={[styles.root, className].filter(Boolean).join(" ")}>
      <motion.div
        id={contentId}
        className={styles.viewport}
        initial={false}
        animate={{ height: targetHeight }}
        transition={
          reduced
            ? { duration: 0 }
            : {
                duration: motionBase.durations.considered,
                ease: [0.22, 1, 0.36, 1],
              }
        }
      >
        <div ref={textRef} className={styles.text}>
          {children}
        </div>
        <motion.div
          aria-hidden="true"
          className={styles.fade}
          animate={{ opacity: metrics.overflows && !isExpanded ? 1 : 0 }}
          transition={{ duration: reduced ? 0 : motionBase.durations.standard }}
        />
      </motion.div>

      {metrics.overflows ? (
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={isExpanded}
          aria-controls={contentId}
          onClick={() => setExpanded(!isExpanded)}
        >
          <span>{isExpanded ? lessLabel : moreLabel}</span>
          <motion.span
            className={styles.chevron}
            aria-hidden="true"
            animate={{ rotate: isExpanded ? 180 : 0 }}
            transition={reduced ? { duration: 0 } : presets.snappy}
          >
            <ChevronDown size={14} />
          </motion.span>
        </button>
      ) : null}
    </div>
  );
}
