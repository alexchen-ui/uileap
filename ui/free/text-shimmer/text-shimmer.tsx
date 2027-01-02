"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { durations, presets, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import styles from "./text-shimmer.module.css";
export type TextShimmerProps = {
  children: string;
  active?: boolean;
  duration?: number;
  as?: "span" | "p" | "div" | "h2" | "h3" | "h4";
  id?: string;
  className?: string;
};
export function TextShimmer({
  children,
  active = true,
  duration = 1.8,
  as: Tag = "span",
  id,
  className,
}: TextShimmerProps) {
  const ref = useRef<HTMLSpanElement>(null),
    reduced = useReducedMotion();
  const [visible, view] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    if (!active || reduced || typeof IntersectionObserver === "undefined") {
      view(false);
      return;
    }
    let near = false;
    const sync = () => view(near && !document.hidden);
    const observer = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting;
        sync();
      },
      { rootMargin: "64px" },
    );
    observer.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [active, reduced, Tag]);
  return (
    <Tag className={className} id={id} aria-busy={active}>
      <motion.span
        className={styles.line}
        ref={ref}
        layout={reduced ? false : "size"}
        transition={reduced ? instant : presets.morph}
        data-busy={active}
        data-moving={active && visible && !reduced}
      >
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={children}
            className={styles.word}
            initial={{
              opacity: 0,
              y: reduced ? 0 : 6,
              filter: reduced ? "none" : "blur(3px)",
            }}
            animate={{
              opacity: 1,
              y: 0,
              filter: reduced ? "none" : "blur(0px)",
            }}
            exit={{ opacity: 0, y: reduced ? 0 : -5 }}
            transition={reduced ? instant : { duration: durations.fast }}
          >
            {children}
            <span
              aria-hidden
              className={styles.light}
              style={{
                animationDuration:
                  (Number.isFinite(duration) && duration > 0 ? duration : 1.8) *
                    1.32 +
                  "s",
              }}
            >
              {children}
            </span>
          </motion.span>
        </AnimatePresence>
      </motion.span>
    </Tag>
  );
}
