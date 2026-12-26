"use client";
import { forwardRef, type ReactNode } from "react";
import { motion, AnimatePresence, type HTMLMotionProps } from "motion/react";
import { useReducedMotion } from "../../use-reduced-motion";
import { durations, presets, pressScale } from "../../motion";
import "../foundation.css";
import styles from "./button.module.css";
export type ButtonProps = Omit<HTMLMotionProps<"button">, "children"> & {
  children: ReactNode;
  size?: "sm" | "md" | "lg";
  variant?: "primary" | "secondary" | "danger" | "ghost";
  loading?: boolean;
  loadingLabel?: string;
  iconOnly?: boolean;
};
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      children,
      loading = false,
      loadingLabel = "Working…",
      size = "md",
      variant = "primary",
      iconOnly,
      className = "",
      disabled,
      onClick,
      type = "button",
      ...attrs
    },
    ref,
  ) {
    const reduced = useReducedMotion();
    const locked =
      loading ||
      disabled ||
      attrs["aria-disabled"] === true ||
      attrs["aria-disabled"] === "true";
    const title = Array.isArray(children)
      ? children.find((item) => typeof item === "string")
      : typeof children === "string"
        ? children
        : undefined;
    return (
      <motion.button
        {...attrs}
        ref={ref}
        type={type}
        disabled={disabled}
        data-ms-control=""
        data-tone={variant}
        data-scale={size}
        data-square={iconOnly || undefined}
        className={`ms-format ${styles.root} ${className}`}
        aria-label={loading ? loadingLabel : (attrs["aria-label"] ?? title)}
        aria-busy={loading || attrs["aria-busy"]}
        aria-disabled={loading || attrs["aria-disabled"]}
        whileTap={
          locked || reduced || attrs["aria-haspopup"]
            ? undefined
            : { scale: pressScale }
        }
        layout={reduced ? false : "size"}
        layoutDependency={title}
        transition={presets.snappy}
        onClick={(event) => {
          if (locked) {
            event.preventDefault();
            event.stopPropagation();
            return;
          }
          onClick?.(event);
        }}
      >
        <motion.span
          className={styles.line}
          animate={{ opacity: loading ? 0 : 1 }}
          initial={false}
          transition={{ duration: reduced ? 0 : durations.fast }}
        >
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={title ?? "static"}
              className={styles.line}
              initial={{ opacity: 0, y: reduced ? 0 : 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduced ? 0 : -3 }}
              transition={{ duration: reduced ? 0 : durations.fast }}
            >
              {children}
            </motion.span>
          </AnimatePresence>
        </motion.span>
        {loading && <span className={styles.busy} aria-hidden />}
      </motion.button>
    );
  },
);
