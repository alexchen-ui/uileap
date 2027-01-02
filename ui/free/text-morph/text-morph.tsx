"use client";
import { useRef, useLayoutEffect } from "react";
import { motion, useMotionValue, animate, AnimatePresence } from "motion/react";
import { presets, instant, durations, timing } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
export type TextMorphProps = {
  children: string;
  as?: "span" | "div" | "p" | "strong" | "h1" | "h2" | "h3";
  className?: string;
  id?: string;
};
export function TextMorph({
  children,
  as: Tag = "span",
  className,
  id,
}: TextMorphProps) {
  const line = useRef<HTMLSpanElement>(null),
    visible = useRef<HTMLSpanElement>(null),
    width = useMotionValue<number | string>("auto"),
    reduced = useReducedMotion();
  useLayoutEffect(() => {
    const el = line.current!;
    const row = visible.current!;
    let measured = Math.ceil(el.getBoundingClientRect().width);
    // Keep short labels on one line while the spring catches up.
    const fit = () => {
      row.style.flexWrap = row.clientWidth < measured ? "wrap" : "nowrap";
    };
    if (reduced || width.get() === "auto") width.jump(measured);
    else animate(width, measured, { ...presets.morph, onComplete: fit });
    const observer = new ResizeObserver(() => {
      const next = Math.ceil(el.getBoundingClientRect().width);
      if (next !== measured) {
        width.jump(next);
        measured = next;
      }
      if (!width.isAnimating()) fit();
    });
    observer.observe(el);
    observer.observe(row);
    return () => {
      width.stop();
      observer.disconnect();
    };
  }, [children, reduced, width, Tag]);
  const counts = new Map<string, number>();
  const segments = typeof Intl.Segmenter === "function"
    ? new Intl.Segmenter().segment(children)
    : [{ segment: children }];
  const chars = Array.from(
    segments,
    ({ segment }) => {
      const n = counts.get(segment) ?? 0;
      counts.set(segment, n + 1);
      return { segment, key: segment + ":" + n };
    },
  );
  return (
    <Tag className={className} id={id}>
      <span
        style={{
          position: "absolute",
          height: 1,
          width: 1,
          overflow: "hidden",
          clipPath: "inset(50%)",
        }}
      >
        {children}
        <span ref={line} aria-hidden style={{ position: "absolute", display: "inline-flex", whiteSpace: "pre", width: "max-content" }}>
          {chars.map(({ key, segment }) => <span key={key}>{segment}</span>)}
        </span>
      </span>
      <motion.span
        aria-hidden
        style={{
          display: "inline-block",
          verticalAlign: "bottom",
          width,
          maxWidth: "100%",
        }}
      >
        <span
          ref={visible}
          style={{
            display: "inline-flex",
            position: "relative",
            whiteSpace: "pre",
            width: "max-content",
            maxWidth: "100%",
            overflowWrap: "anywhere",
          }}
        >
          <AnimatePresence initial={false} mode="popLayout">
            {chars.map(({ segment, key }, i) => (
              <motion.span
                key={key}
                layout={reduced ? false : "position"}
                initial={
                  reduced ? false : { opacity: 0, y: 3, filter: "blur(3px)" }
                }
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={
                  reduced
                    ? { opacity: 0 }
                    : { opacity: 0, y: -3, filter: "blur(3px)" }
                }
                transition={
                  reduced
                    ? instant
                    : {
                        layout: presets.morph,
                        duration: durations.standard,
                        delay: Math.min(
                          (i * timing.stagger) / 2,
                          durations.instant,
                        ),
                      }
                }
              >
                {segment}
              </motion.span>
            ))}
          </AnimatePresence>
        </span>
      </motion.span>
    </Tag>
  );
}
