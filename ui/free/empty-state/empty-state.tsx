"use client";
import * as motionBase from "../../motion";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Folder } from "lucide-react";
import { useReducedMotion } from "../../use-reduced-motion";
import { presets } from "../../motion";
import "../foundation.css";
import styles from "./empty-state.module.css";

export interface EmptyStateProps {
  title: string;
  description: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
  label?: string;
}

export function EmptyState({
  title,
  description,
  action,
  icon,
  className,
  label,
}: EmptyStateProps) {
  const reduced = useReducedMotion();
  const innerRef = React.useRef<HTMLDivElement>(null);
  const [height, setHeight] = React.useState<number | "auto">("auto");

  React.useEffect(() => {
    const el = innerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      const h = entries[0]?.borderBoxSize?.[0]?.blockSize ?? el.offsetHeight;
      if (h > 0) {
        const frame = el.parentElement;
        const border = frame ? frame.offsetHeight - frame.clientHeight : 0;
        setHeight(Math.ceil(h) + border);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const iconNode = icon ?? <Folder size={22} />;
  const iconKey = React.isValidElement(iconNode)
    ? String(
        iconNode.key ??
          (typeof iconNode.type === "string"
            ? iconNode.type
            : ((iconNode.type as { displayName?: string; name?: string })
                ?.displayName ??
              (iconNode.type as { name?: string })?.name ??
              "icon")),
      )
    : "default-icon";

  return (
    <motion.section
      aria-label={label ?? title}
      className={[styles.root, className].filter(Boolean).join(" ")}
      initial={false}
      animate={{ height }}
      transition={reduced ? { duration: 0 } : presets.smooth}
    >
      <div ref={innerRef} className={styles.inner}>
        <div
          className={[styles.iconWrap, reduced ? styles.noFloat : ""]
            .filter(Boolean)
            .join(" ")}
          aria-hidden="true"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={iconKey}
              className={styles.iconSlot}
              initial={
                reduced
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.82, filter: "blur(4px)" }
              }
              animate={
                reduced
                  ? { opacity: 1 }
                  : { opacity: 1, scale: 1, filter: "blur(0px)" }
              }
              exit={
                reduced
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.86, filter: "blur(3px)" }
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
              {iconNode}
            </motion.span>
          </AnimatePresence>
        </div>

        <div className={styles.copySlot}>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.h3
              key={title}
              className={styles.title}
              initial={
                reduced
                  ? { opacity: 0 }
                  : { opacity: 0, y: 8, filter: "blur(2px)" }
              }
              animate={
                reduced
                  ? { opacity: 1 }
                  : { opacity: 1, y: 0, filter: "blur(0px)" }
              }
              exit={
                reduced
                  ? { opacity: 0 }
                  : { opacity: 0, y: -8, filter: "blur(2px)" }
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
              {title}
            </motion.h3>
          </AnimatePresence>
        </div>

        <div className={styles.copySlot}>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.p
              key={description}
              className={styles.description}
              initial={
                reduced
                  ? { opacity: 0 }
                  : { opacity: 0, y: 8, filter: "blur(2px)" }
              }
              animate={
                reduced
                  ? { opacity: 1 }
                  : { opacity: 1, y: 0, filter: "blur(0px)" }
              }
              exit={
                reduced
                  ? { opacity: 0 }
                  : { opacity: 0, y: -8, filter: "blur(2px)" }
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
              {description}
            </motion.p>
          </AnimatePresence>
        </div>

        {action ? <div className={styles.actions}>{action}</div> : null}
      </div>
    </motion.section>
  );
}
