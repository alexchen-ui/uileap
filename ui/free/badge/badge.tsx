"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  durations,
  blur,
  easeOut,
  instant,
  presets,
  timing,
} from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import styles from "./badge.module.css";

export type BadgeTone = "neutral" | "success" | "info" | "warning" | "danger";
export type BadgeColor =
  "teal" | "sky" | "orchid" | "violet" | "rose" | "amber";
export type BadgeSize = "sm" | "md" | "lg";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Semantic status role. Overridden when `color` is provided. Defaults to "neutral". */
  tone?: BadgeTone;
  /** Categorical accent color from UILeap's palette (overrides `tone`). */
  color?: BadgeColor;
  /** Visual height preset: sm (20px), md (24px), or lg (28px). Defaults to "md". */
  size?: BadgeSize;
  /** Leading icon element (auto-sized to 12/14/16px). Overrides `dot`. */
  icon?: React.ReactNode;
  /** Renders a leading status dot when `icon` is not provided. */
  dot?: boolean;
  /** Adds a subtle pulsing ring to the leading status dot (disabled under reduced motion). */
  pulse?: boolean;
  /** Hairline tinted border instead of soft filled background. */
  outline?: boolean;
  /** Full capsule border radius instead of subtle 5/6/7px corners. */
  pill?: boolean;
  /** Optional dismiss callback; renders a trailing close button when provided. */
  onDismiss?: () => void;
  /** Accessible label for the dismiss button. Defaults to "Remove". */
  dismissLabel?: string;
  children?: React.ReactNode;
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  function Badge(
    {
      tone = "neutral",
      color,
      size = "md",
      icon,
      dot = false,
      pulse = false,
      outline = false,
      pill = false,
      onDismiss,
      dismissLabel = "Remove",
      className,
      children,
      ...rest
    },
    ref,
  ) {
    const reduced = useReducedMotion();
    const isPrimitiveLabel =
      typeof children === "string" || typeof children === "number";
    const labelKey = isPrimitiveLabel ? String(children) : "static";

    const iconKey = React.isValidElement(icon)
      ? String(
          icon.key ??
            (typeof icon.type === "string"
              ? icon.type
              : ((icon.type as { name?: string }).name ?? "icon")),
        )
      : icon
        ? "node"
        : "none";

    const labelTransition = reduced
      ? instant
      : { duration: timing.enter, ease: easeOut };

    return (
      <motion.span
        ref={ref}
        layout={reduced ? false : "size"}
        transition={reduced ? instant : presets.snappy}
        data-tone={color ? undefined : tone}
        data-color={color}
        data-size={size}
        data-outline={outline ? "true" : "false"}
        data-pill={pill ? "true" : "false"}
        className={[styles.root, className].filter(Boolean).join(" ")}
        {...(rest as React.ComponentPropsWithoutRef<typeof motion.span>)}
      >
        {icon ? (
          <span className={styles.iconWrap} aria-hidden="true">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                key={iconKey}
                className={styles.iconInner}
                initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.8 }}
                transition={
                  reduced
                    ? instant
                    : { duration: durations.fast, ease: easeOut }
                }
              >
                {icon}
              </motion.span>
            </AnimatePresence>
          </span>
        ) : dot ? (
          <span
            className={[styles.dot, pulse && !reduced ? styles.dotPulse : ""]
              .filter(Boolean)
              .join(" ")}
            aria-hidden="true"
          />
        ) : null}

        {isPrimitiveLabel ? (
          <span className={styles.labelViewport}>
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                key={labelKey}
                className={styles.labelText}
                initial={
                  reduced
                    ? { opacity: 0 }
                    : { opacity: 0, y: 8, filter: `blur(${blur.soft - 1}px)` }
                }
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={
                  reduced
                    ? { opacity: 0 }
                    : { opacity: 0, y: -8, filter: `blur(${blur.soft - 1}px)` }
                }
                transition={labelTransition}
              >
                {children}
              </motion.span>
            </AnimatePresence>
          </span>
        ) : (
          <span className={styles.labelStatic}>{children}</span>
        )}

        {onDismiss ? (
          <button
            type="button"
            className={styles.dismissBtn}
            onClick={onDismiss}
            aria-label={dismissLabel}
          >
            <svg
              width="10"
              height="10"
              viewBox="0 0 12 12"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M3 3l6 6M9 3l-6 6"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        ) : null}
      </motion.span>
    );
  },
);
