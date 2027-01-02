"use client";

import {
  forwardRef,
  useLayoutEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import {
  CircleCheck,
  CircleX,
  Info,
  TriangleAlert,
  Bell,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "../../use-reduced-motion";
import { blur, durations, easeOut, presets } from "../../motion";
import "../foundation.css";
import styles from "./alert.module.css";

export type AlertTone = "info" | "success" | "warning" | "danger" | "neutral";
export type AlertAppearance = "surface" | "tinted";

export type AlertProps = Omit<HTMLAttributes<HTMLDivElement>, "title"> & {
  /** Heading text; rises smoothly when changed in place */
  title: string;
  /** Semantic tone; danger uses role="alert", others use role="status" */
  tone?: AlertTone;
  /** Surface style: neutral card ("surface") or subtle tinted background ("tinted") */
  appearance?: AlertAppearance;
  /** Supporting body copy; strings crossfade smoothly when updated */
  children?: ReactNode;
  /** Optional inline action control placed on the trailing edge */
  action?: ReactNode;
  /** Controlled visibility with smooth height collapse */
  open?: boolean;
  /** Renders a dismiss button; collapses height first in uncontrolled mode */
  onDismiss?: () => void;
  dismissLabel?: string;
};

const icons = {
  info: Info,
  warning: TriangleAlert,
  danger: CircleX,
  success: CircleCheck,
  neutral: Bell,
};

export const Alert = forwardRef<HTMLDivElement, AlertProps>(function Alert(
  {
    title,
    tone = "info",
    appearance = "surface",
    children,
    action,
    open: controlledOpen,
    onDismiss,
    dismissLabel,
    className = "",
    ...attrs
  },
  ref,
) {
  const ToneIcon = icons[tone];
  const reduced = useReducedMotion();
  const [uncontrolledOpen, setUncontrolledOpen] = useState(true);
  const isControlled = controlledOpen !== undefined;
  const isOpen = isControlled ? controlledOpen : uncontrolledOpen;
  const [pendingDismiss, setPendingDismiss] = useState(false);

  // Measure inner content height via ResizeObserver for zero-jump spring height transitions
  const innerRef = useRef<HTMLDivElement | null>(null);
  const [measuredHeight, setMeasuredHeight] = useState<number | "auto">("auto");

  useLayoutEffect(() => {
    const el = innerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    setMeasuredHeight(el.offsetHeight || "auto");
    const ro = new ResizeObserver((entries) => {
      const h =
        entries[0]?.borderBoxSize?.[0]?.blockSize ??
        el.offsetHeight;
      if (h > 0) setMeasuredHeight(h);
    });
    ro.observe(el, { box: "border-box" });
    return () => ro.disconnect();
  }, [isOpen]);

  const handleDismiss = () => {
    if (isControlled) {
      onDismiss?.();
      return;
    }
    setPendingDismiss(true);
    setUncontrolledOpen(false);
  };

  const role = tone === "danger" ? "alert" : "status";
  const softBlur = reduced ? "none" : `blur(${blur.soft}px)`;

  return (
    <AnimatePresence
      initial={false}
      onExitComplete={() => {
        if (pendingDismiss) {
          setPendingDismiss(false);
          onDismiss?.();
        }
      }}
    >
      {isOpen ? (
        <motion.div
          key="alert-presence"
          initial={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
          animate={
            reduced ? { opacity: 1 } : { opacity: 1, height: measuredHeight }
          }
          exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
          transition={
            reduced ? { duration: durations.instant } : presets.smooth
          }
          className={styles.presence}
        >
          <div
            ref={(node) => {
              innerRef.current = node;
              if (typeof ref === "function") ref(node);
              else if (ref) ref.current = node;
            }}
            role={role}
            aria-atomic="true"
            data-tone={tone}
            data-appearance={appearance}
            className={`ms-format ${styles.root} ${className}`.trim()}
            {...attrs}
          >
            <div className={styles.badge} aria-hidden="true">
              <AnimatePresence initial={false} mode="popLayout">
                <motion.span
                  key={tone}
                  className={styles.iconLayer}
                  initial={
                    reduced
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.62, filter: softBlur }
                  }
                  animate={{ opacity: 1, scale: 1, filter: "none" }}
                  exit={
                    reduced
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.62, filter: softBlur }
                  }
                  transition={{
                    duration: reduced ? durations.instant : durations.standard,
                    ease: easeOut,
                  }}
                >
                  <ToneIcon size={18} />
                </motion.span>
              </AnimatePresence>
            </div>

            <div className={styles.body}>
              <span className={styles.sr}>{title}</span>
              <div aria-hidden className={styles.titleStage}>
                <AnimatePresence initial={false} mode="popLayout">
                  <motion.div
                    key={title}
                    className={styles.title}
                    initial={reduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduced ? { opacity: 0 } : { opacity: 0, y: -7 }}
                    transition={{
                      duration: reduced
                        ? durations.instant
                        : durations.standard,
                      ease: easeOut,
                    }}
                  >
                    {title}
                  </motion.div>
                </AnimatePresence>
              </div>

              {children !== undefined && children !== null ? (
                typeof children === "string" ? (
                  <>
                    {" "}
                    <span className={styles.sr}>{children}</span>
                    <div aria-hidden className={styles.descStage}>
                      <AnimatePresence initial={false} mode="popLayout">
                        <motion.div
                          key={children}
                          className={styles.desc}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{
                            duration: reduced
                              ? durations.instant
                              : durations.fast,
                            ease: easeOut,
                          }}
                        >
                          {children}
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  </>
                ) : (
                  <div className={styles.desc}>{children}</div>
                )
              ) : null}
            </div>

            {action || onDismiss ? (
              <div className={styles.trailing}>
                {action ? (
                  <div className={styles.actionSlot}>{action}</div>
                ) : null}
                {onDismiss ? (
                  <button
                    type="button"
                    className={styles.dismiss}
                    aria-label={dismissLabel ?? `Dismiss ${title}`}
                    onClick={handleDismiss}
                  >
                    <X size={14} aria-hidden />
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
});
