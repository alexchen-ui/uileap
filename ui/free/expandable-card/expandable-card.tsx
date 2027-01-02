"use client";
import * as motionBase from "../../motion";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { useReducedMotion } from "../../use-reduced-motion";
import { presets } from "../../motion";
import "../foundation.css";
import styles from "./expandable-card.module.css";

export interface ExpandableCardProps {
  title: string;
  description?: string;
  badge?: React.ReactNode;
  children: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  expandLabel?: string;
  collapseLabel?: string;
  className?: string;
}

export function ExpandableCard({
  title,
  description,
  badge,
  children,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  expandLabel = "Details",
  collapseLabel = "Less",
  className,
}: ExpandableCardProps) {
  const reduced = useReducedMotion();
  const panelId = React.useId();
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);

  const isControlled = controlledOpen !== undefined;
  const isOpen = isControlled ? controlledOpen : uncontrolledOpen;

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!isControlled) setUncontrolledOpen(next);
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange],
  );

  return (
    <article
      data-open={isOpen ? "true" : "false"}
      className={[styles.root, isOpen ? styles.open : "", className]
        .filter(Boolean)
        .join(" ")}
      onKeyDown={(e) => {
        if (e.key === "Escape" && isOpen && !e.defaultPrevented && !e.nativeEvent.isComposing) {
          e.stopPropagation();
          e.preventDefault();
          setOpen(false);
          triggerRef.current?.focus({ preventScroll: true });
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        className={styles.trigger}
        aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined}
        onClick={() => setOpen(!isOpen)}
      >
        <div className={styles.headLeft}>
          <div className={styles.titleRow}>
            <span className={styles.title}>{title}</span>
            {badge ? <span className={styles.badge}>{badge}</span> : null}
          </div>
          {description ? (
            <span className={styles.description}>{description}</span>
          ) : null}
        </div>
        <div className={styles.headRight}>
          <span className={styles.toggleLabel}>
            {isOpen ? collapseLabel : expandLabel}
          </span>
          <motion.span
            className={styles.chevron}
            aria-hidden="true"
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={reduced ? { duration: 0 } : presets.snappy}
          >
            <ChevronDown size={14} />
          </motion.span>
        </div>
      </button>

      <AnimatePresence initial={false}>
        {isOpen ? (
          <motion.div
            id={panelId}
            className={styles.panel}
            initial={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={reduced ? { opacity: 1 } : { height: "auto", opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={
              reduced
                ? { duration: motionBase.durations.instant }
                : {
                    duration: motionBase.durations.considered,
                    ease: [0.22, 1, 0.36, 1],
                  }
            }
          >
            <div className={styles.body}>{children}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </article>
  );
}
