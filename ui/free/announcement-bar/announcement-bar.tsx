"use client";

import * as React from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useTransform,
} from "motion/react";
import { durations, easeOut, instant, presets, timing } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import styles from "./announcement-bar.module.css";

export type AnnouncementTone = "neutral" | "inverted" | "accent";

export interface AnnouncementAction {
  label: string;
  href?: string;
  onClick?: (
    event: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>,
  ) => void;
}

export interface AnnouncementCountdown {
  /** Target end time (Date instance, ISO string, or Unix timestamp in ms). */
  to: Date | string | number;
  /** Optional prefix text before the timer (e.g. "Ends in"). */
  label?: string;
}

export interface Announcement {
  id: string;
  message: string;
  /** Optional short pill badge rendered before the message (e.g. "New", "v2.4"). */
  badge?: string;
  action?: AnnouncementAction;
  countdown?: AnnouncementCountdown;
}

export interface AnnouncementBarProps {
  /** One or more announcement items to display or rotate through. */
  messages: Announcement[];
  /** Persistence key for remembering dismissal in localStorage. */
  id?: string;
  /** Controlled open state. Overrides persisted dismissal when provided. */
  open?: boolean;
  /** Initial open state in uncontrolled mode. Defaults to true. */
  defaultOpen?: boolean;
  /** Called when the user dismisses the bar. */
  onOpenChange?: (open: boolean) => void;
  /** Controlled active message index. */
  index?: number;
  /** Initial active message index in uncontrolled mode. Defaults to 0. */
  defaultIndex?: number;
  /** Called when the active message changes via rotation or controls. */
  onIndexChange?: (index: number) => void;
  /** Rotation interval in milliseconds. Defaults to 6000. */
  interval?: number;
  /** Automatically rotate through multiple messages. Defaults to true. */
  autoPlay?: boolean;
  /** Show previous, pause (with timer ring), and next controls for multi-message bars. */
  controls?: boolean;
  /** Show the dismiss button on the trailing edge. Defaults to true. */
  dismissible?: boolean;
  /** Visual surface treatment. Defaults to "neutral". */
  tone?: AnnouncementTone;
  /** Fired after a message's own action.onClick when the CTA is activated. */
  onAction?: (announcement: Announcement) => void;
  /** Fired once when a message's countdown reaches zero. */
  onCountdownEnd?: (announcement: Announcement) => void;
  /** Accessible name for the landmark section. Defaults to "Announcements". */
  label?: string;
  className?: string;
}

const STORAGE_PREFIX = "uileap-announcement:";

function getStorageKey(id: string): string {
  return `${STORAGE_PREFIX}${id}`;
}

/** Clears the stored dismissal flag so an announcement bar with the given id renders again. */
export function clearAnnouncementDismissal(id: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(getStorageKey(id));
  } catch {
    // Ignore storage access errors in restricted browsing contexts.
  }
}

function readDismissed(id?: string): boolean {
  if (!id || typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(getStorageKey(id)) === "1";
  } catch {
    return false;
  }
}

function writeDismissed(id?: string): void {
  if (!id || typeof window === "undefined") return;
  try {
    window.localStorage.setItem(getStorageKey(id), "1");
  } catch {
    // Ignore storage access errors.
  }
}

function formatCountdownParts(targetMs: number, nowMs: number) {
  const remainingSec = Math.max(0, Math.ceil((targetMs - nowMs) / 1000));
  const days = Math.floor(remainingSec / 86400);
  const hours = Math.floor((remainingSec % 86400) / 3600);
  const minutes = Math.floor((remainingSec % 3600) / 60);
  const seconds = remainingSec % 60;
  const pad = (n: number) => String(n).padStart(2, "0");

  const display =
    days > 0
      ? `${days}d ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
      : `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;

  const spokenHours = days * 24 + hours;
  const spoken =
    remainingSec === 0
      ? "Ended"
      : `${spokenHours > 0 ? `${spokenHours} hours ` : ""}${minutes} minutes ${seconds} seconds remaining`;

  return { remainingSec, display, spoken };
}

interface CountdownChipProps {
  announcement: Announcement;
  reduced: boolean;
  onEnd?: (announcement: Announcement) => void;
}

function CountdownChip({ announcement, reduced, onEnd }: CountdownChipProps) {
  const countdown = announcement.countdown;
  const targetMs = React.useMemo(() => {
    if (!countdown) return 0;
    return countdown.to instanceof Date
      ? countdown.to.getTime()
      : new Date(countdown.to).getTime();
  }, [countdown]);

  const [nowMs, setNowMs] = React.useState<number | null>(null);
  const endedFiredRef = React.useRef<boolean>(false);

  React.useEffect(() => {
    endedFiredRef.current = false;
  }, [announcement.id, targetMs]);

  React.useEffect(() => {
    if (!Number.isFinite(targetMs)) return;
    let timerId: number | null = null;

    const scheduleNext = () => {
      const current = Date.now();
      setNowMs(current);
      if (current >= targetMs) {
        if (!endedFiredRef.current) {
          endedFiredRef.current = true;
          onEnd?.(announcement);
        }
        return;
      }
      const msUntilNextSecond = (targetMs - current) % 1000 || 1000;
      timerId = window.setTimeout(scheduleNext, msUntilNextSecond);
    };

    scheduleNext();
    return () => {
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, [announcement, targetMs, onEnd]);

  if (nowMs === null || !countdown || !Number.isFinite(targetMs)) return null;

  const { display, spoken } = formatCountdownParts(targetMs, nowMs);

  return (
    <span
      className={styles.countdown}
      role="timer"
      aria-live="off"
      aria-label={[countdown.label, spoken].filter(Boolean).join(" ")}
    >
      {countdown.label ? (
        <span className={styles.countdownLabel}>{countdown.label}</span>
      ) : null}
      <span className={styles.countdownDigits} aria-hidden="true">
        {display.split("").map((ch, idx) =>
          /\d/.test(ch) ? (
            <span key={idx} className={styles.digitMask}>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={ch}
                  initial={reduced ? { opacity: 1 } : { y: "-85%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  exit={reduced ? { opacity: 0 } : { y: "85%", opacity: 0 }}
                  transition={
                    reduced
                      ? instant
                      : { duration: durations.fast, ease: easeOut }
                  }
                  className={styles.digitChar}
                >
                  {ch}
                </motion.span>
              </AnimatePresence>
            </span>
          ) : (
            <span key={idx} className={styles.digitSep}>
              {ch}
            </span>
          ),
        )}
      </span>
    </span>
  );
}

const RING_RADIUS = 8.5;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export const AnnouncementBar = React.forwardRef<
  HTMLElement,
  AnnouncementBarProps
>(function AnnouncementBar(
  {
    messages,
    id,
    open: controlledOpen,
    defaultOpen = true,
    onOpenChange,
    index: controlledIndex,
    defaultIndex = 0,
    onIndexChange,
    interval = 6000,
    autoPlay = true,
    controls = false,
    dismissible = true,
    tone = "neutral",
    onAction,
    onCountdownEnd,
    label = "Announcements",
    className,
  },
  ref,
) {
  const reduced = useReducedMotion();
  const isControlledOpen = controlledOpen !== undefined;
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState<boolean>(
    () => defaultOpen && !id,
  );
  React.useEffect(() => {
    if (!isControlledOpen)
      setUncontrolledOpen(defaultOpen && !readDismissed(id));
  }, [id, isControlledOpen]);
  const isOpen = isControlledOpen ? Boolean(controlledOpen) : uncontrolledOpen;

  const total = messages.length;
  const isControlledIndex = controlledIndex !== undefined;
  const [uncontrolledIndex, setUncontrolledIndex] = React.useState<number>(
    () => (total > 0 ? ((defaultIndex % total) + total) % total : 0),
  );
  const requested = isControlledIndex ? controlledIndex : uncontrolledIndex;
  const activeIndex =
    total > 0 && Number.isFinite(requested)
      ? ((Math.trunc(requested) % total) + total) % total
      : 0;

  const [direction, setDirection] = React.useState<1 | -1>(1);
  const [userPaused, setUserPaused] = React.useState<boolean>(false);
  const [hoverPaused, setHoverPaused] = React.useState<boolean>(false);
  const [focusPaused, setFocusPaused] = React.useState<boolean>(false);
  const [tabHidden, setTabHidden] = React.useState<boolean>(false);
  const progress = useMotionValue(0);
  const offset = useTransform(progress, [0, 1], [RING_CIRCUMFERENCE, 0]);
  const ended = React.useRef(new Map<string, number>());
  const finish = React.useCallback(
    (item: Announcement) => {
      if (!item.countdown) return;
      const deadline = new Date(item.countdown.to).getTime();
      if (ended.current.get(item.id) === deadline) return;
      ended.current.set(item.id, deadline);
      onCountdownEnd?.(item);
    },
    [onCountdownEnd],
  );
  React.useEffect(() => {
    if (!isOpen) {
      setFocusPaused(false);
      setHoverPaused(false);
    }
  }, [isOpen]);

  const viewportRef = React.useRef<HTMLDivElement | null>(null);
  const slideRef = React.useRef<HTMLDivElement | null>(null);
  const [measuredHeight, setMeasuredHeight] = React.useState<
    number | undefined
  >(undefined);

  const canRotate = total > 1;
  const effectiveAutoPlay = autoPlay && canRotate && !reduced;
  const isPaused =
    !effectiveAutoPlay ||
    userPaused ||
    hoverPaused ||
    focusPaused ||
    tabHidden ||
    !isOpen;

  const goToIndex = React.useCallback(
    (nextIdx: number, dir: 1 | -1) => {
      if (total === 0) return;
      const normalized = ((nextIdx % total) + total) % total;
      setDirection(dir);
      progress.set(0);
      if (!isControlledIndex) {
        setUncontrolledIndex(normalized);
      }
      onIndexChange?.(normalized);
    },
    [total, isControlledIndex, onIndexChange],
  );

  const handleNext = React.useCallback(() => {
    goToIndex(activeIndex + 1, 1);
  }, [activeIndex, goToIndex]);

  const handlePrev = React.useCallback(() => {
    goToIndex(activeIndex - 1, -1);
  }, [activeIndex, goToIndex]);

  const handleDismiss = React.useCallback(() => {
    if (!isControlledOpen) {
      writeDismissed(id);
      setUncontrolledOpen(false);
    }
    onOpenChange?.(false);
  }, [id, isControlledOpen, onOpenChange]);

  // Pause automatically when browser tab is hidden.
  React.useEffect(() => {
    if (typeof document === "undefined") return;
    const onVisibility = () => setTabHidden(document.hidden);
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // Linear progress driver for auto-rotation and circular timer ring.
  const elapsedRef = React.useRef<number>(0);
  React.useEffect(() => {
    elapsedRef.current = 0;
    progress.set(0);
  }, [activeIndex, messages[activeIndex]?.id, interval, isOpen, progress]);

  React.useEffect(() => {
    if (isPaused) return;
    let rafId = 0;
    let last = performance.now();
    const safeInterval = Number.isFinite(interval) ? Math.max(1500, interval) : 6000;

    const step = (now: number) => {
      const dt = Math.max(0, now - last);
      last = now;
      elapsedRef.current += dt;
      const ratio = Math.min(1, elapsedRef.current / safeInterval);
      progress.set(ratio);

      if (elapsedRef.current >= safeInterval) {
        elapsedRef.current = 0;
        progress.set(0);
        handleNext();
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isPaused, interval, handleNext]);

  // Smoothly measure active slide height to prevent layout jumps on wrap.
  React.useLayoutEffect(() => {
    const node = slideRef.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    const updateHeight = () => {
      const h = node.getBoundingClientRect().height;
      if (h > 0) setMeasuredHeight(h);
    };
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(node);
    return () => observer.disconnect();
  }, [activeIndex, isOpen]);

  if (total === 0) return null;

  const current = messages[activeIndex];
  const showControls = (controls || reduced || !autoPlay) && canRotate;
  const slideDistance = 14;

  const slideTransition = reduced
    ? instant
    : { duration: timing.enter, ease: easeOut };

  const collapseTransition = reduced ? instant : presets.smooth;

  return (
    <AnimatePresence initial={false}>
      {isOpen ? (
        <motion.section
          ref={ref}
          key="announcement-bar"
          aria-label={label}
          aria-roledescription={canRotate ? "carousel" : undefined}
          data-tone={tone}
          className={["ms-format",styles.root, className].filter(Boolean).join(" ")}
          initial={reduced ? { opacity: 1 } : { height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
          transition={collapseTransition}
          onPointerEnter={(e) => setHoverPaused(e.pointerType === "mouse")}
          onPointerLeave={() => setHoverPaused(false)}
          onFocusCapture={() => setFocusPaused(true)}
          onBlurCapture={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              setFocusPaused(false);
            }
          }}
        >
          <div
            className={styles.inner}
            data-has-controls={showControls ? "true" : "false"}
          >
            <div
              className={styles.leadingSlot}
              aria-hidden={!showControls || undefined}
            >
              {showControls ? (
                <div className={styles.controlsGroup}>
                  <button
                    type="button"
                    className={styles.iconBtn}
                    onClick={handlePrev}
                    aria-label="Previous announcement"
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 16 16"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M9.75 3.75L5.5 8l4.25 4.25"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>

                  {effectiveAutoPlay && (
                    <button
                      type="button"
                      className={styles.pauseBtn}
                      onClick={() => setUserPaused((p) => !p)}
                      aria-pressed={userPaused}
                      aria-label={
                        userPaused ? "Resume rotation" : "Pause rotation"
                      }
                    >
                      <svg
                        className={styles.timerRing}
                        viewBox="0 0 22 22"
                        aria-hidden="true"
                      >
                        <circle
                          cx="11"
                          cy="11"
                          r={RING_RADIUS}
                          className={styles.ringTrack}
                        />
                        <motion.circle
                          cx="11"
                          cy="11"
                          r={RING_RADIUS}
                          className={styles.ringProgress}
                          strokeDasharray={RING_CIRCUMFERENCE}
                          strokeDashoffset={offset}
                        />
                      </svg>
                      {userPaused ? (
                        <svg
                          width="9"
                          height="9"
                          viewBox="0 0 12 12"
                          fill="currentColor"
                          aria-hidden="true"
                        >
                          <path d="M3 2.2v7.6L10 6 3 2.2z" />
                        </svg>
                      ) : (
                        <svg
                          width="9"
                          height="9"
                          viewBox="0 0 12 12"
                          fill="currentColor"
                          aria-hidden="true"
                        >
                          <rect
                            x="2.5"
                            y="2.2"
                            width="2.4"
                            height="7.6"
                            rx="0.7"
                          />
                          <rect
                            x="7.1"
                            y="2.2"
                            width="2.4"
                            height="7.6"
                            rx="0.7"
                          />
                        </svg>
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    className={styles.iconBtn}
                    onClick={handleNext}
                    aria-label="Next announcement"
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 16 16"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M6.25 3.75L10.5 8l-4.25 4.25"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                </div>
              ) : null}
            </div>

            <motion.div
              ref={viewportRef}
              className={styles.viewport}
              aria-live={isPaused ? "polite" : "off"}
              animate={
                measuredHeight !== undefined
                  ? { height: measuredHeight }
                  : undefined
              }
              transition={reduced ? instant : presets.snappy}
            >
              <AnimatePresence
                initial={false}
                mode="popLayout"
                custom={direction}
              >
                <motion.div
                  key={current.id}
                  ref={slideRef}
                  custom={direction}
                  role={canRotate ? "group" : undefined}
                  aria-roledescription={canRotate ? "slide" : undefined}
                  aria-label={
                    canRotate ? `${activeIndex + 1} of ${total}` : undefined
                  }
                  className={styles.slide}
                  initial={
                    reduced
                      ? { opacity: 0 }
                      : {
                          opacity: 0,
                          y: direction > 0 ? slideDistance : -slideDistance,
                        }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  variants={{
                    out: (dir: number) => ({
                      opacity: 0,
                      y: reduced ? 0 : -dir * slideDistance,
                    }),
                  }}
                  exit="out"
                  transition={slideTransition}
                >
                  {current.badge ? (
                    <span className={styles.badge}>{current.badge}</span>
                  ) : null}
                  <span className={styles.message}>{current.message}</span>
                  {current.countdown ? (
                    <CountdownChip
                      announcement={current}
                      reduced={reduced}
                      onEnd={finish}
                    />
                  ) : null}
                  {current.action ? (
                    current.action.href ? (
                      <a
                        href={current.action.href}
                        className={styles.actionLink}
                        onClick={(e) => {
                          current.action?.onClick?.(e);
                          onAction?.(current);
                        }}
                      >
                        <span>{current.action.label}</span>
                        <span className={styles.actionArrow} aria-hidden="true">
                          &rarr;
                        </span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        className={styles.actionLink}
                        onClick={(e) => {
                          current.action?.onClick?.(e);
                          onAction?.(current);
                        }}
                      >
                        <span>{current.action.label}</span>
                        <span className={styles.actionArrow} aria-hidden="true">
                          &rarr;
                        </span>
                      </button>
                    )
                  ) : null}
                </motion.div>
              </AnimatePresence>
            </motion.div>

            <div className={styles.trailingSlot}>
              {dismissible ? (
                <button
                  type="button"
                  className={styles.iconBtn}
                  onClick={handleDismiss}
                  aria-label="Dismiss announcement"
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M4.25 4.25l7.5 7.5M11.75 4.25l-7.5 7.5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              ) : null}
            </div>
          </div>
        </motion.section>
      ) : null}
    </AnimatePresence>
  );
});
