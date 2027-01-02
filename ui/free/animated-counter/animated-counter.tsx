"use client";

import * as React from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  animate,
  type MotionValue,
  useTransform,
} from "motion/react";
import { durations, easeOut, instant, presets, timing } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import styles from "./animated-counter.module.css";

export type AnimatedCounterSize = "sm" | "md" | "lg" | "xl";
export type AnimatedCounterAlign = "start" | "center";

export interface AnimatedCounterProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "children"
> {
  /** Target numeric value to display and animate toward. */
  value: number;
  /** Optional descriptive label displayed above the counter. */
  label?: string;
  /** Optional text displayed before the formatted number (e.g. "$"). */
  prefix?: string;
  /** Optional text displayed after the formatted number (e.g. "%", "ms"). */
  suffix?: string;
  /** Number of fractional digits to display. Defaults to 0. */
  decimals?: number;
  /** Animate from zero the first time the counter enters the viewport. */
  animateOnView?: boolean;
  /** BCP 47 locale tag used for number grouping and decimal formatting. */
  locale?: string;
  /** Typographic scale for the counter value. Defaults to "md". */
  size?: AnimatedCounterSize;
  /** Horizontal alignment of the label and counter row. Defaults to "center". */
  align?: AnimatedCounterAlign;
  /** Show a momentary delta badge (+N / -N) when the value changes. */
  showDelta?: boolean;
}

interface Token {
  key: string;
  kind: "digit" | "static";
  char: string;
  digit?: number;
  /** Distance from the rightmost digit (0 = least significant digit). */
  placeIndex: number;
}

const MINUS_SIGN = "\u2212";

function tokenizeNumber(
  value: number,
  locale: string,
  decimals: number,
): { formatted: string; tokens: Token[]; glyphs: string[] } {
  const safeDecimals = decimals;
  const isNegative = Object.is(value, -0) ? false : value < 0;
  const absValue = Math.abs(Number.isFinite(value) ? value : 0);

  const formatter = new Intl.NumberFormat(locale, {
    minimumFractionDigits: safeDecimals,
    maximumFractionDigits: safeDecimals,
  });

  const digits = new Intl.NumberFormat(locale, { useGrouping: false });
  const glyphs = Array.from({ length: 10 }, (_, n) => digits.format(n));
  const parts = formatter.formatToParts(absValue);
  const rawFormatted = `${isNegative ? MINUS_SIGN : ""}${formatter.format(absValue)}`;

  const integerChars: Array<{ kind: "digit" | "static"; char: string }> = [];
  const fractionChars: Array<{ kind: "digit" | "static"; char: string }> = [];
  let decimalSep: string | null = null;
  let inFraction = false;

  for (const part of parts) {
    if (part.type === "decimal") {
      decimalSep = part.value;
      inFraction = true;
      continue;
    }
    if (part.type === "integer" || part.type === "fraction") {
      const target = inFraction ? fractionChars : integerChars;
      for (const ch of part.value) {
        target.push({ kind: "digit", char: ch });
      }
    } else if (part.type === "group") {
      integerChars.push({ kind: "static", char: part.value });
    }
  }

  const tokens: Token[] = [];

  if (isNegative) {
    tokens.push({
      key: "sign-minus",
      kind: "static",
      char: MINUS_SIGN,
      placeIndex: integerChars.length + fractionChars.length + 1,
    });
  }

  // Key integer digits and separators from the right so place values remain stable
  // when the magnitude crosses 9 -> 10, 999 -> 1,000, etc.
  let intDigitPos = integerChars.filter((c) => c.kind === "digit").length - 1;
  let sepPos = integerChars.filter((c) => c.kind === "static").length - 1;
  const fracCount = fractionChars.length;

  for (const item of integerChars) {
    if (item.kind === "digit") {
      tokens.push({
        key: `int-${intDigitPos}`,
        kind: "digit",
        char: item.char,
        digit: glyphs.indexOf(item.char),
        placeIndex: intDigitPos + fracCount,
      });
      intDigitPos -= 1;
    } else {
      tokens.push({
        key: `sep-${sepPos}`,
        kind: "static",
        char: item.char,
        placeIndex: intDigitPos + fracCount + 1,
      });
      sepPos -= 1;
    }
  }

  if (decimalSep !== null && fracCount > 0) {
    tokens.push({
      key: "dec-point",
      kind: "static",
      char: decimalSep,
      placeIndex: fracCount,
    });
    fractionChars.forEach((item, idx) => {
      tokens.push({
        key: `frac-${idx}`,
        kind: "digit",
        char: item.char,
        digit: glyphs.indexOf(item.char),
        placeIndex: fracCount - 1 - idx,
      });
    });
  }

  return { formatted: rawFormatted, tokens, glyphs };
}

// Keep the wheel continuous when another update interrupts a roll.
function Glyph({
  index,
  text,
  position,
}: {
  index: number;
  text: string;
  position: MotionValue<number>;
}) {
  const y = useTransform(
    position,
    (n) => (((((index - n + 5) % 10) + 10) % 10) - 5) * 100 + "%",
  );
  return (
    <motion.span className={styles.glyph} style={{ y }}>
      {text}
    </motion.span>
  );
}
function DigitReel({
  digit,
  direction,
  reduced,
  reveal,
  place,
  glyphs,
}: {
  digit: number;
  direction: number;
  reduced: boolean;
  reveal: boolean;
  place: number;
  glyphs: string[];
}) {
  const position = useMotionValue(reveal && !reduced ? 0 : digit);
  const last = React.useRef({
    digit: reveal && !reduced ? 0 : digit,
    step: reveal && !reduced ? 0 : digit,
  });
  React.useEffect(() => {
    const delta = digit - last.current.digit;
    const travel = direction < 0 ? -((10 - delta) % 10) : (delta + 10) % 10;
    const step = last.current.step + travel;
    last.current = { digit, step };
    if (reduced) {
      position.jump(step);
      return;
    }
    const roll = animate(position, step, {
      type: "spring",
      bounce: 0,
      visualDuration: reveal ? durations.spin : timing.count,
      delay: reveal ? Math.min(timing.maxDelay, place * timing.stagger) : 0,
    });
    return () => roll.stop();
  }, [digit, direction, place, position, reduced, reveal]);
  return (
    <span data-digit={digit} className={styles.wheel}>
      <span className={styles.sizer}>{glyphs[0]}</span>
      {glyphs.map((text, index) => (
        <Glyph key={index} index={index} text={text} position={position} />
      ))}
    </span>
  );
}

export function AnimatedCounter({
  value: input,
  label,
  prefix,
  suffix,
  decimals: precision = 0,
  animateOnView = false,
  locale = "en-US",
  size = "md",
  align = "center",
  showDelta = false,
  className,
  ...rest
}: AnimatedCounterProps) {
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();
  const isInView = useInView(rootRef, { once: true, amount: 0.6 });

  const value = Number.isFinite(input) ? input : 0;
  const decimals = Number.isFinite(precision)
    ? Math.max(0, Math.min(6, Math.trunc(precision)))
    : 0;
  const ready = !animateOnView || isInView || reduced;
  const [snapshot, update] = React.useState({
    value,
    ready,
    direction: 1,
    reveal: false,
  });
  if (value !== snapshot.value || ready !== snapshot.ready) {
    update({
      value,
      ready,
      direction: value < (snapshot.ready ? snapshot.value : 0) ? -1 : 1,
      reveal: ready && !snapshot.ready,
    });
  }
  // Compare the same rounded readings the digit reels display.
  const displayed = Math.sign(value) * Number(Math.abs(value).toLocaleString("en-US", {
    useGrouping: false, maximumFractionDigits: decimals,
  }));
  const prevValueRef = React.useRef({ displayed, decimals });
  const [deltaBadge, setDeltaBadge] = React.useState<{
    id: number;
    amount: number;
  } | null>(null);
  React.useEffect(() => {
    const previous = prevValueRef.current;
    const diff = previous.decimals === decimals ? displayed - previous.displayed : 0;
    prevValueRef.current = { displayed, decimals };
    if (!showDelta || !ready || !diff || !Number.isFinite(diff)) {
      setDeltaBadge(null);
      return;
    }
    setDeltaBadge({ id: Date.now(), amount: diff });
    const timer = window.setTimeout(() => setDeltaBadge(null), 1700);
    return () => window.clearTimeout(timer);
  }, [displayed, decimals, showDelta, ready]);
  const { formatted, tokens, glyphs } = React.useMemo(
    () => tokenizeNumber(value, locale, decimals),
    [value, locale, decimals],
  );
  const deltaText = React.useMemo(() => {
    if (!deltaBadge) return "";
    const absDiff = Math.abs(deltaBadge.amount);
    const formatter = new Intl.NumberFormat(locale, {
      minimumFractionDigits: Math.max(0, Math.min(6, Math.floor(decimals))),
      maximumFractionDigits: Math.max(0, Math.min(6, Math.floor(decimals))),
    });
    const sign = deltaBadge.amount > 0 ? "+" : MINUS_SIGN;
    return `${sign}${prefix ?? ""}${formatter.format(absDiff)}${suffix ?? ""}`;
  }, [deltaBadge, locale, decimals, prefix, suffix]);

  const fullAccessibleText = `${prefix ?? ""}${formatted}${suffix ?? ""}`;

  const columnTransition = reduced
    ? instant
    : { duration: timing.enter, ease: easeOut };

  return (
    <div
      ref={rootRef}
      className={["ms-format", styles.root, className]
        .filter(Boolean)
        .join(" ")}
      data-size={size}
      data-align={align}
      data-show-delta={showDelta ? "true" : "false"}
      {...rest}
    >
      {label ? <span className={styles.label}>{label}</span> : null}

      <div className={styles.valueRow}>
        <span data-counter-value={fullAccessibleText} className={styles.srOnly}>
          {fullAccessibleText}
        </span>

        <span dir="ltr" className={styles.reelGroup} aria-hidden="true">
          {prefix ? <span className={styles.affix}>{prefix}</span> : null}

          <AnimatePresence initial={false} mode="popLayout">
            {tokens.map((token) => (
              <motion.span
                key={token.key}
                layout={reduced ? false : "position"}
                initial={reduced ? false : { opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "auto" }}
                exit={reduced ? undefined : { opacity: 0, width: 0 }}
                transition={columnTransition}
                className={
                  token.kind === "digit" ? styles.digitSlot : styles.staticSlot
                }
              >
                {token.kind === "digit" ? (
                  <DigitReel
                    digit={ready ? (token.digit ?? 0) : 0}
                    direction={snapshot.direction}
                    reduced={reduced}
                    glyphs={glyphs}
                    reveal={snapshot.reveal}
                    place={token.placeIndex}
                  />
                ) : (
                  <span className={styles.staticChar}>{token.char}</span>
                )}
              </motion.span>
            ))}
          </AnimatePresence>

          {suffix ? <span className={styles.affix}>{suffix}</span> : null}
        </span>

        <AnimatePresence>
          {showDelta && deltaBadge ? (
            <motion.span
              key={deltaBadge.id}
              initial={
                reduced ? { opacity: 1 } : { opacity: 0, y: 4, scale: 0.94 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                reduced ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.96 }
              }
              transition={reduced ? instant : presets.snappy}
              className={styles.deltaBadge}
              data-trend={deltaBadge.amount > 0 ? "up" : "down"}
              aria-hidden="true"
            >
              {deltaText}
            </motion.span>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}
