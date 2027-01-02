"use client";
import { useRef, useLayoutEffect, useState } from "react";
import { motion } from "motion/react";
import { durations, timing, instant, easeOut } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
export type InViewTitleProps = {
  text: string;
  as?: "h1" | "h2" | "h3";
  variant?: "blur" | "word" | "line" | "tracking" | "wipe";
  lines?: string[];
  once?: boolean;
  className?: string;
  id?: string;
};
export function InViewTitle({
  text,
  variant = "blur",
  lines,
  once = true,
  className,
  id,
  as: Tag = "h2",
}: InViewTitleProps) {
  const node = useRef<HTMLDivElement>(null),
    [state, show] = useState<"pending" | "out" | "leaving" | "in" | "past">(
      "pending",
    ),
    reduce = useReducedMotion();
  useLayoutEffect(() => {
    const el = node.current!;
    if (
      reduce ||
      typeof IntersectionObserver === "undefined" ||
      (once && el.getBoundingClientRect().bottom <= 0)
    ) {
      show("past");
      return;
    }
    show("out");
    const obs = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.intersectionRatio >= 0.45 ||
          (entry.isIntersecting && entry.boundingClientRect.height > (entry.rootBounds?.height ?? innerHeight));
        show(
          visible
            ? "in"
            : entry.boundingClientRect.bottom <= 0 && once
              ? "past"
              : once
                ? "out"
                : "leaving",
        );
        if (visible && once) obs.disconnect();
      },
      { threshold: [0, 0.45] },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [once, reduce, Tag]);
  const row = variant === "line",
    wipe = variant === "wipe",
    parts = row
      ? lines?.length
        ? lines
        : [text]
      : wipe
        ? [text]
        : text.split(/\s+/);
  const hidden = (state === "out" || state === "leaving") && !reduce,
    skip = state === "past" || state === "pending" || reduce;
  return (
    <div className={className} ref={node}>
      <Tag
        id={id}
        aria-label={text}
        style={{
          margin: 0,
          font: "var(--ms-type-metric)",
          letterSpacing: "var(--ms-type-metric-tracking)",
          overflowWrap: "anywhere",
        }}
      >
        {parts.map((str, i) => {
          const delay =
            i *
            Math.min(
              timing.stagger,
              durations.instant / Math.max(1, parts.length - 1),
            );
          const transition = skip
            ? instant
            : hidden
              ? { duration: state === "leaving" ? durations.exit : 0 }
              : {
                  duration: durations.considered,
                  ease: easeOut,
                  delay,
                  opacity: { duration: durations.instant, delay },
                  filter: { duration: durations.standard, delay },
                };
          const tracking = variant === "tracking",
            letters = tracking && typeof Intl.Segmenter === "function"
              ? Array.from(new Intl.Segmenter().segment(str), (g) => g.segment)
              : [str];
          return (
            <span aria-hidden key={i}>
              {!row && i > 0 ? " " : null}
              <span
                style={{
                  display: row ? "block" : "inline-block",
                  maxWidth: "100%",
                  overflow: variant === "word" || row ? "clip" : "visible",
                  verticalAlign: "top",
                }}
              >
                {letters.map((part, j) => (
                  <motion.span
                    key={j}
                    initial={false}
                    animate={{
                      opacity: hidden ? 0 : 1,
                      x:
                        tracking && hidden
                          ? (j - (letters.length - 1) / 2) * 0.16 + "em"
                          : "0em",
                      y:
                        hidden && !tracking && !wipe
                          ? variant === "blur"
                            ? ".3em"
                            : "1em"
                          : "0em",
                      filter:
                        hidden && variant === "blur"
                          ? "blur(5px)"
                          : "blur(0px)",
                      maskPosition: hidden ? "100% 0%" : "0% 0%",
                    }}
                    transition={transition}
                    style={{
                      display: "inline-block",
                      maxWidth: "100%",
                      maskImage:
                        wipe && !reduce
                          ? "linear-gradient(to right,black 42%,transparent 58%)"
                          : undefined,
                      maskSize: "250% 100%",
                    }}
                  >
                    {part}
                  </motion.span>
                ))}
              </span>
            </span>
          );
        })}
      </Tag>
    </div>
  );
}
