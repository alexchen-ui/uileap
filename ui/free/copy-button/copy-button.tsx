"use client";
import * as motionBase from "../../motion";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "../../use-reduced-motion";
import { presets } from "../../motion";
import "../foundation.css";
import styles from "./copy-button.module.css";

export type CopyState = "idle" | "copied" | "failed";

export interface CopyButtonProps {
  /** The text to copy to the clipboard. */
  value: string;
  failedLabel?: string;
  copiedLabel?: string;
  /** Idle label and accessible name. */
  label?: string;
  /** Hides the visible text label and shows only the icon. */
  iconOnly?: boolean;
  /** Visual button style: bordered outline or borderless plain. */
  variant?: "outline" | "plain";
  /** Disables the button. */
  disabled?: boolean;
  /** Called after a successful copy. */
  onCopied?: () => void;
  /** Extra CSS class on the button element. */
  className?: string;
}

const FEEDBACK_DURATION_MS = 1800;

async function writeToClipboard(text: string): Promise<boolean> {
  try {
    if (
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === "function"
    ) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to execCommand fallback
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-9999px";
    textarea.style.opacity = "0";
    const previous = document.activeElement;
    document.body.appendChild(textarea);
    try {
      textarea.select();
      return document.execCommand("copy");
    } finally {
      const restore = document.activeElement === textarea;
      textarea.remove();
      if (restore && previous instanceof HTMLElement && previous.isConnected)
        previous.focus({ preventScroll: true });
    }
  } catch {
    return false;
  }
}

export function useCopyFeedback(durationMs = FEEDBACK_DURATION_MS) {
  const [status, setStatus] = React.useState<CopyState>("idle");
  const timerRef = React.useRef<number | null>(null);

  const clearTimer = React.useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const request = React.useRef(0);
  React.useEffect(() => () => {
    request.current++;
    clearTimer();
  }, [clearTimer]);

  const trigger = React.useCallback(
    async (value: string, onCopied?: () => void) => {
      clearTimer();
      const id = ++request.current;
      const ok = await writeToClipboard(value);
      if (id !== request.current) return ok;
      setStatus(ok ? "copied" : "failed");
      if (ok && onCopied) {
        onCopied();
      }
      timerRef.current = window.setTimeout(() => {
        setStatus("idle");
        timerRef.current = null;
      }, durationMs);
      return ok;
    },
    [clearTimer, durationMs],
  );

  return { status, trigger };
}

function CopyGlyph() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="13" height="13" x="9" y="9" rx="2.5" ry="2.5" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function CheckGlyph({ reduced }: { reduced: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <motion.path
        d="M5 12.5l4.5 4.5L19 7.5"
        initial={reduced ? { pathLength: 1 } : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={
          reduced
            ? { duration: 0 }
            : {
                duration: motionBase.durations.fast,
                delay: motionBase.timing.stagger,
                ease: [0.22, 1, 0.36, 1],
              }
        }
      />
    </svg>
  );
}

function FailedGlyph() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9.5" />
      <path d="M12 8v4.5" />
      <path d="M12 16h.01" />
    </svg>
  );
}

export const CopyButton = React.forwardRef<HTMLButtonElement, CopyButtonProps>(
  function CopyButton(
    {
      value,
      label = "Copy",
      failedLabel = "Failed",
      copiedLabel = "Copied",
      iconOnly = false,
      variant = "outline",
      disabled = false,
      onCopied,
      className,
    },
    ref,
  ) {
    const reduced = useReducedMotion();
    const { status, trigger } = useCopyFeedback(FEEDBACK_DURATION_MS);

    const handleClick = React.useCallback(() => {
      if (disabled) return;
      void trigger(value, onCopied);
    }, [disabled, onCopied, trigger, value]);

    const announcement =
      status === "copied"
        ? `${label}: ${copiedLabel}`
        : status === "failed"
          ? `${label}: ${failedLabel}`
          : "";

    const buttonClasses = [
      styles.button,
      variant === "plain" ? styles.plain : styles.outline,
      iconOnly ? styles.iconOnly : "",
      status === "copied" ? styles.stateCopied : "",
      status === "failed" ? styles.stateFailed : "",
      className ?? "",
    ]
      .filter(Boolean)
      .join(" ");

    const iconTransition = reduced
      ? { duration: 0 }
      : {
          ...presets.snappy,
          opacity: { duration: motionBase.durations.instant },
        };

    const wordTransition = reduced
      ? { duration: 0 }
      : {
          duration: motionBase.durations.snappy,
          ease: [0.22, 1, 0.36, 1] as const,
        };

    return (
      <>
        <button
          ref={ref}
          type="button"
          className={buttonClasses}
          aria-label={
            status === "copied"
              ? copiedLabel
              : status === "failed"
                ? failedLabel
                : label
          }
          data-copy-state={status}
          disabled={disabled}
          onClick={handleClick}
        >
          <span className={styles.iconSlot} aria-hidden="true">
            <AnimatePresence mode="wait" initial={false}>
              {status === "idle" && (
                <motion.span
                  key="idle"
                  className={styles.iconInner}
                  initial={reduced ? false : { opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.85 }}
                  transition={
                    reduced
                      ? { duration: 0 }
                      : { duration: motionBase.durations.instant }
                  }
                >
                  <CopyGlyph />
                </motion.span>
              )}
              {status === "copied" && (
                <motion.span
                  key="copied"
                  className={styles.iconInner}
                  initial={reduced ? false : { opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.85 }}
                  transition={iconTransition}
                >
                  <CheckGlyph reduced={reduced} />
                </motion.span>
              )}
              {status === "failed" && (
                <motion.span
                  key="failed"
                  className={styles.iconInner}
                  initial={reduced ? false : { opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.85 }}
                  transition={iconTransition}
                >
                  <FailedGlyph />
                </motion.span>
              )}
            </AnimatePresence>
          </span>

          {!iconOnly && (
            <span className={styles.labelSlot}>
              <span
                className={styles.labelText}
                data-active={status === "idle" ? "true" : "false"}
                aria-hidden={status !== "idle"}
                style={{
                  transitionDuration: reduced
                    ? "0ms"
                    : status === "idle"
                      ? "var(--ms-duration-snappy, 160ms)"
                      : "var(--ms-duration-instant, 100ms)",
                }}
              >
                {label}
              </span>
              <span
                className={styles.labelText}
                data-active={status === "copied" ? "true" : "false"}
                aria-hidden={status !== "copied"}
                style={{
                  transitionDuration: reduced
                    ? "0ms"
                    : status === "copied"
                      ? "var(--ms-duration-snappy, 160ms)"
                      : "var(--ms-duration-instant, 100ms)",
                }}
              >
                {copiedLabel}
              </span>
              <span
                className={styles.labelText}
                data-active={status === "failed" ? "true" : "false"}
                aria-hidden={status !== "failed"}
                style={{
                  transitionDuration: reduced
                    ? "0ms"
                    : status === "failed"
                      ? "var(--ms-duration-snappy, 160ms)"
                      : "var(--ms-duration-instant, 100ms)",
                }}
              >
                {failedLabel}
              </span>
            </span>
          )}
        </button>

        <span className={styles.srOnly} role="status" aria-live="polite">
          {announcement}
        </span>
      </>
    );
  },
);
