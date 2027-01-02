"use client";
import { useRef, useState, useLayoutEffect, type CSSProperties } from "react";
import { motion, animate, useMotionValue, AnimatePresence } from "motion/react";
import { presets, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
export type SlotTextProps = {
  value: string | number;
  format?: (n: number) => string;
  duration?: number;
  stagger?: number;
  spins?: number;
  align?: "start" | "end";
  announce?: boolean;
  className?: string;
  style?: CSSProperties;
};
function Reel({
  char,
  seconds,
  turns,
  down,
  quiet,
}: {
  char: string;
  seconds: number;
  turns: number;
  down: boolean;
  quiet: boolean;
}) {
  const wheel = /^[0-9]$/.test(char)
    ? "0123456789"
    : /^[a-z]$/.test(char)
      ? "abcdefghijklmnopqrstuvwxyz"
      : /^[A-Z]$/.test(char)
        ? "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
        : "";
  const position = useMotionValue(wheel.indexOf(char)),
    track = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    if (!wheel) return;
    const el = track.current!,
      n = wheel.length,
      dest = wheel.indexOf(char),
      dir = down ? -1 : 1;
    const from = position.get();
    const steps = ((((dest - from) * dir) % n) + n) % n;
    function paint(v: number) {
      const idx = Math.floor(v);
      el.children[0].textContent = wheel[((idx % n) + n) % n];
      el.children[1].textContent = wheel[(((idx + 1) % n) + n) % n];
      el.style.transform = "translateY(" + (idx - v) * 50 + "%)";
      el.style.filter =
        "blur(" + Math.min(2, Math.abs(position.getVelocity()) * 0.018) + "px)";
    }
    function settle() {
      position.jump(dest);
      paint(dest);
      el.style.filter = "none";
    }
    if (quiet || seconds <= 0 || steps === 0) {
      settle();
      return;
    }
    paint(from);
    const un = position.on("change", paint);
    const animation = animate(position, from + dir * (steps + turns * n), {
      duration: seconds,
      ease: [0.13, 0.78, 0.21, 1],
      onComplete: settle,
    });
    return () => {
      un();
      animation.stop();
    };
  }, [wheel, char, quiet, position, seconds, turns]);
  return (
    <span
      style={{
        display: "inline-block",
        position: "relative",
        overflow: "hidden",
        verticalAlign: "top",
        whiteSpace: "pre",
      }}
    >
      <span style={{ visibility: wheel ? "hidden" : "visible" }}>{char}</span>
      {wheel && (
        <span
          ref={track}
          style={{
            display: "grid",
            position: "absolute",
            insetInline: 0,
            top: 0,
            height: "200%",
          }}
        >
          <span>{char}</span>
          <span>{char}</span>
        </span>
      )}
    </span>
  );
}
export function SlotText({
  value,
  format,
  duration = 0.9,
  stagger = 0.07,
  spins = 1,
  align,
  announce,
  className,
  style,
}: SlotTextProps) {
  const reduced = useReducedMotion(),
    last = useRef(value),
    num = typeof value === "number",
    text = num ? (format?.(value) ?? value.toLocaleString("en-US")) : value;
  const down = num && typeof last.current === "number" && value < last.current;
  useLayoutEffect(() => {
    last.current = value;
  }, [value]);
  const [spoken, setSpoken] = useState(text);
  useLayoutEffect(() => {
    if (!announce || reduced) {
      setSpoken(text);
      return;
    }
    const timer = window.setTimeout(() => setSpoken(text), 180);
    return () => window.clearTimeout(timer);
  }, [text, announce, reduced]);
  const parts = Array.from(
      typeof Intl.Segmenter === "function" ? new Intl.Segmenter().segment(text) : [{ segment: text, index: 0, input: text }],
      (g) => g.segment,
    ),
    start = parts.findIndex((x) => /[\p{N}\p{L}]/u.test(x)),
    end = align ? align === "end" : num;
  return (
    <span className={className} style={style}>
      <span
        aria-live={announce ? "polite" : undefined}
        aria-atomic={announce}
        style={{
          position: "absolute",
          height: 1,
          width: 1,
          overflow: "hidden",
          clipPath: "inset(50%)",
        }}
      >
        {announce ? spoken : text}
      </span>
      <span
        aria-hidden
        style={{
          display: "inline-flex",
          fontVariantNumeric: "tabular-nums",
          whiteSpace: "pre",
          verticalAlign: "middle",
        }}
      >
        <AnimatePresence initial={false}>
          {parts.map((char, i) => (
            <motion.span
              key={end && i >= start ? "r" + (parts.length - i) : "l" + i}
              layout={reduced ? false : "size"}
              initial={reduced ? false : { width: 0, opacity: 0 }}
              animate={{ width: "auto", opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={reduced ? instant : presets.smooth}
              style={{ overflow: "hidden" }}
            >
              <Reel
                char={char}
                down={down}
                seconds={(Number.isFinite(duration) ? Math.max(0, duration) : 0.9) + (Number.isFinite(stagger) ? Math.max(0, stagger) : 0.07) * i}
                turns={Number.isFinite(spins) ? Math.max(0, Math.floor(spins)) : 1}
                quiet={reduced}
              />
            </motion.span>
          ))}
        </AnimatePresence>
      </span>
    </span>
  );
}
