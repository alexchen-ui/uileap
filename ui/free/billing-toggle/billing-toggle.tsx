"use client";
import * as motionBase from "../../motion";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "../../use-reduced-motion";
import { easeOut, timing } from "../../motion";
import "../foundation.css";
import styles from "./billing-toggle.module.css";

export interface BillingToggleOption {
  /** Stable identifier passed to onValueChange and used as React key. */
  value: string;
  /** Visible option label. */
  label: string;
  /** Optional short savings callout, e.g. "Save 20%". */
  badge?: string;
  /** Optional replacement badge text shown while this option is active. */
  activeBadge?: string;
}

export interface BillingToggleProps {
  /** Currently selected option value (controlled). */
  value: string;
  /** Called when the user clicks or navigates to a different option. */
  onValueChange: (value: string) => void;
  /** Ordered list of billing intervals. Defaults to Monthly and Yearly (Save 20%). */
  options?: readonly BillingToggleOption[];
  /** Accessible name for the radiogroup. */
  label?: string;
  /** Visual height & typography scale. */
  size?: "md" | "lg";
  /** Container corner style. */
  variant?: "pill" | "segmented";
  /** Stretch options evenly across the full container width. */
  fullWidth?: boolean;
  /** Optional extra className on the radiogroup root. */
  className?: string;
}

export const DEFAULT_BILLING_OPTIONS: readonly BillingToggleOption[] = [
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly", badge: "Save 20%" },
];

const THUMB_SPRING = {
  ...motionBase.presets.gentle,
};

const INSTANT_TRANSITION = { duration: 0 };

export function BillingToggle({
  value,
  onValueChange,
  options = DEFAULT_BILLING_OPTIONS,
  label = "Billing period",
  size = "md",
  variant = "pill",
  fullWidth = false,
  className,
}: BillingToggleProps) {
  const reduced = useReducedMotion();
  const groupRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const [thumb, setThumb] = useState<{ left: number; width: number } | null>(
    null,
  );
  const hasMeasuredRef = useRef(false);

  const measureThumb = useCallback(() => {
    const groupEl = groupRef.current;
    const activeBtn = optionRefs.current.get(value);
    if (!groupEl || !activeBtn) {
      setThumb(null);
      return;
    }

    const nextLeft = activeBtn.offsetLeft;
    const nextWidth = activeBtn.offsetWidth;
    setThumb((prev) =>
      prev && prev.left === nextLeft && prev.width === nextWidth
        ? prev
        : { left: nextLeft, width: nextWidth },
    );
    hasMeasuredRef.current = true;
  }, [value]);

  useLayoutEffect(() => {
    measureThumb();
  }, [measureThumb, options, size, variant, fullWidth]);

  useEffect(() => {
    const groupEl = groupRef.current;
    if (!groupEl || typeof ResizeObserver === "undefined") return;

    const ro = new ResizeObserver(() => {
      measureThumb();
    });
    ro.observe(groupEl);
    optionRefs.current.forEach((button) => ro.observe(button));
    return () => ro.disconnect();
  }, [measureThumb, options]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
      if (e.defaultPrevented || e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      const count = options.length;
      if (count <= 1) return;

      let nextIndex: number | null = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        nextIndex = (index + 1) % count;
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        nextIndex = (index - 1 + count) % count;
      } else if (e.key === "Home") {
        nextIndex = 0;
      } else if (e.key === "End") {
        nextIndex = count - 1;
      }

      if (nextIndex === null) return;
      e.preventDefault();
      e.stopPropagation();
      if (["ArrowLeft", "ArrowRight"].includes(e.key) && getComputedStyle(e.currentTarget).direction === "rtl") {
        nextIndex = (index + count + (e.key === "ArrowLeft" ? 1 : -1)) % count;
      }
      const target = options[nextIndex];
      if (!target) return;
      onValueChange(target.value);
      optionRefs.current.get(target.value)?.focus();
    },
    [options, onValueChange],
  );

  const activeIndex = useMemo(() => {
    const idx = options.findIndex((o) => o.value === value);
    return idx >= 0 ? idx : 0;
  }, [options, value]);

  const rootClassName = [
    styles.root,
    size === "lg" ? styles.sizeLg : styles.sizeMd,
    variant === "segmented" ? styles.variantSegmented : styles.variantPill,
    fullWidth ? styles.fullWidth : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      ref={groupRef}
      role="radiogroup"
      aria-label={label}
      className={rootClassName}
    >
      {thumb && (
        <motion.span
          aria-hidden="true"
          className={styles.thumb}
          initial={false}
          animate={{ x: thumb.left, width: thumb.width }}
          transition={
            reduced || !hasMeasuredRef.current
              ? INSTANT_TRANSITION
              : THUMB_SPRING
          }
        />
      )}

      {options.map((opt, idx) => {
        const isSelected = opt.value === value;
        const isTabStop = idx === activeIndex;
        const idleBadge = opt.badge;
        const selectedBadge = opt.activeBadge ?? opt.badge;
        const hasBadge = Boolean(idleBadge || selectedBadge);
        const badgeText = isSelected ? selectedBadge : idleBadge;

        return (
          <button
            key={opt.value}
            ref={(el) => {
              if (el) optionRefs.current.set(opt.value, el);
              else optionRefs.current.delete(opt.value);
            }}
            type="button"
            role="radio"
            aria-checked={isSelected}
            tabIndex={isTabStop ? 0 : -1}
            className={styles.option}
            data-selected={isSelected ? "true" : "false"}
            onClick={() => {
              if (opt.value !== value) onValueChange(opt.value);
            }}
            onKeyDown={(e) => handleKeyDown(e, idx)}
          >
            <span className={styles.optionLabel}>{opt.label}</span>
            {hasBadge && (
              <span
                className={styles.badge}
                data-selected={isSelected ? "true" : "false"}
              >
                {/* Reserve width for both badge strings so toggling never causes layout shift */}
                {idleBadge && (
                  <span aria-hidden="true" className={styles.badgeSizer}>
                    {idleBadge}
                  </span>
                )}
                {selectedBadge && selectedBadge !== idleBadge && (
                  <span aria-hidden="true" className={styles.badgeSizer}>
                    {selectedBadge}
                  </span>
                )}

                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={badgeText ?? ""}
                    className={styles.badgeText}
                    initial={reduced ? false : { opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduced ? undefined : { opacity: 0, y: -4 }}
                    transition={
                      reduced
                        ? INSTANT_TRANSITION
                        : { duration: timing.enter, ease: easeOut }
                    }
                  >
                    {badgeText}
                  </motion.span>
                </AnimatePresence>
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* BillingPrice — Rolling odometer amount with optional strikethrough & unit  */
/* -------------------------------------------------------------------------- */

export interface BillingPriceProps {
  /** Active price figure to display. */
  amount: number;
  /** Currency symbol prefix. Defaults to "$". */
  currency?: string;
  /** Optional period suffix, e.g. "/ mo" or "one-time". */
  period?: string;
  /** Original comparison price; shown with <del> only when greater than amount. */
  was?: number;
  /** Fixed decimal places for amount and was. Defaults to 0. */
  decimals?: number;
  /** Optional secondary billing note below the price line. */
  caption?: string;
  /** Optional extra className on the price container. */
  className?: string;
}

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

function formatFigure(value: number, decimals: number): string {
  return value.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function DigitSlot({ char, reduced }: { char: string; reduced: boolean }) {
  const isDigit = char >= "0" && char <= "9";
  if (!isDigit) {
    return <span className={styles.digitStatic}>{char}</span>;
  }

  const digit = Number(char);
  return (
    <span className={styles.digitMask} aria-hidden="true">
      <motion.span
        className={styles.digitColumn}
        initial={false}
        animate={{ y: `${-digit * 10}%` }}
        transition={
          reduced
            ? INSTANT_TRANSITION
            : { duration: motionBase.durations.considered, ease: easeOut }
        }
      >
        {DIGITS.map((d) => (
          <span key={d} className={styles.digitCell}>
            {d}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

export function BillingPrice({
  amount,
  currency = "$",
  period,
  was,
  decimals = 0,
  caption,
  className,
}: BillingPriceProps) {
  const reduced = useReducedMotion();
  const srId = useId();
  const formattedAmount = formatFigure(amount, decimals);
  const chars = useMemo(() => formattedAmount.split(""), [formattedAmount]);
  const showWas = typeof was === "number" && was > amount;
  const formattedWas = showWas
    ? `${currency}${formatFigure(was, decimals)}`
    : "";

  return (
    <div
      className={[styles.priceWrap, className ?? ""].filter(Boolean).join(" ")}
    >
      <div className={styles.priceLine}>
        <span className={styles.amount} aria-labelledby={srId}>
          <span id={srId} className={styles.srOnly}>
            {currency}
            {formattedAmount}
          </span>
          <span aria-hidden="true" className={styles.currency}>
            {currency}
          </span>
          <span aria-hidden="true" className={styles.digits}>
            {chars.map((ch, idx) => (
              <DigitSlot
                key={`slot-${chars.length - idx}`}
                char={ch}
                reduced={reduced}
              />
            ))}
          </span>
        </span>

        <AnimatePresence initial={false}>
          {showWas && (
            <motion.del
              key="was-price"
              className={styles.was}
              initial={reduced ? false : { opacity: 0, x: -6, width: 0 }}
              animate={{ opacity: 1, x: 0, width: "auto" }}
              exit={reduced ? undefined : { opacity: 0, x: -6, width: 0 }}
              transition={
                reduced
                  ? INSTANT_TRANSITION
                  : { duration: motionBase.durations.swap, ease: easeOut }
              }
            >
              {formattedWas}
            </motion.del>
          )}
        </AnimatePresence>

        {period && (
          <span className={styles.periodWrap}>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={period}
                className={styles.period}
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={reduced ? undefined : { opacity: 0 }}
                transition={
                  reduced
                    ? INSTANT_TRANSITION
                    : { duration: timing.fade, ease: easeOut }
                }
              >
                {period}
              </motion.span>
            </AnimatePresence>
          </span>
        )}
      </div>

      {caption && (
        <div className={styles.captionWrap}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={caption}
              className={styles.caption}
              initial={reduced ? false : { opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -3 }}
              transition={
                reduced
                  ? INSTANT_TRANSITION
                  : { duration: timing.control, ease: easeOut }
              }
            >
              {caption}
            </motion.span>
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
