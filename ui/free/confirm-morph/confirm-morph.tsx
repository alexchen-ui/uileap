"use client";
import * as motionBase from "../../motion";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, Check, Loader2 } from "lucide-react";
import { presets, timing } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import styles from "./confirm-morph.module.css";

export type ConfirmMorphState =
  | "idle"
  | "confirming"
  | "pending"
  | "done"
  | "error";
export type ConfirmMorphMode = "press" | "hold" | "countdown";
export type ConfirmMorphTone = "danger" | "neutral";

export interface ConfirmMorphProps {
  label: React.ReactNode;
  promptLabel?: string;
  undoneLabel?: string;
  holdHint?: string;
  icon?: React.ReactNode;
  prompt?: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  pendingLabel?: string;
  doneLabel?: string;
  errorLabel?: string;
  retryLabel?: string;
  undoLabel?: string;
  undoingLabel?: string;
  tone?: ConfirmMorphTone;
  confirmMode?: ConfirmMorphMode;
  holdDuration?: number;
  countdown?: number;
  countdownLabel?: string;
  onConfirm?: () => void | Promise<unknown>;
  onUndo?: () => void | Promise<unknown>;
  onCancel?: () => void;
  state?: ConfirmMorphState;
  defaultState?: ConfirmMorphState;
  onStateChange?: (state: ConfirmMorphState) => void;
  confirmTimeout?: number;
  resultTimeout?: number;
  cancelOnOutsidePress?: boolean;
  disabled?: boolean;
  className?: string;
}

const ARM_GUARD_MS = 280;

export const ConfirmMorph = React.forwardRef<HTMLDivElement, ConfirmMorphProps>(
  function ConfirmMorph(
    {
      label,
      icon,
      prompt,
      confirmLabel = "Delete",
      promptLabel = "Confirm action",
      undoneLabel = "Action undone.",
      holdHint = "Keep holding to confirm.",
      cancelLabel = "Cancel",
      pendingLabel = "Deleting",
      doneLabel = "Deleted",
      errorLabel = "Couldn’t finish",
      retryLabel = "Retry",
      undoLabel = "Undo",
      undoingLabel = "Restoring",
      tone = "danger",
      confirmMode = "press",
      holdDuration = 1000,
      countdown = 3,
      countdownLabel,
      onConfirm,
      onUndo,
      onCancel,
      state: controlledState,
      defaultState = "idle",
      onStateChange,
      confirmTimeout = 6000,
      resultTimeout = 5000,
      cancelOnOutsidePress = true,
      disabled = false,
      className,
    },
    forwardedRef,
  ) {
    const reduced = useReducedMotion();
    const isControlled = controlledState !== undefined;
    const [internalState, setInternalState] =
      React.useState<ConfirmMorphState>(defaultState);
    const currentState = isControlled ? controlledState : internalState;

    const [isCounting, setIsCounting] = React.useState(false);
    const [secondsLeft, setSecondsLeft] = React.useState(countdown);
    const retryUndo = React.useRef(false);
    const [isUndoing, setIsUndoing] = React.useState(false);
    const [holdProgress, setHoldProgress] = React.useState(0);
    const [announcement, setAnnouncement] = React.useState("");
    const [hovered, setHovered] = React.useState(false);
    const [capsuleWidth, setCapsuleWidth] = React.useState<number | "auto">(
      "auto",
    );
    const [shrinking, setShrinking] = React.useState(false);

    const rootRef = React.useRef<HTMLDivElement>(null);
    const faceRef = React.useRef<HTMLDivElement>(null);
    const triggerBtnRef = React.useRef<HTMLButtonElement>(null);
    const confirmBtnRef = React.useRef<HTMLButtonElement>(null);
    const undoBtnRef = React.useRef<HTMLButtonElement>(null);
    const retryBtnRef = React.useRef<HTMLButtonElement>(null);

    const armedAtRef = React.useRef(0);
    const holdRafRef = React.useRef<number | null>(null);
    const holdStartRef = React.useRef<number | null>(null);
    const prevWidthRef = React.useRef<number>(0);

    const promptId = React.useId();

    const setRootRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        rootRef.current = node;
        if (typeof forwardedRef === "function") forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
      },
      [forwardedRef],
    );

    const setState = React.useCallback(
      (next: ConfirmMorphState) => {
        if (!isControlled) setInternalState(next);
        onStateChange?.(next);
      },
      [isControlled, onStateChange],
    );

    const visualFaceKey = isCounting
      ? "counting"
      : currentState === "pending" && isUndoing
        ? "undoing"
        : currentState;

    // Measure natural width of current face for leading-edge spring morph
    React.useLayoutEffect(() => {
      const el = faceRef.current;
      if (!el) return;
      const measure = () => {
        const w = Math.ceil(el.getBoundingClientRect().width);
        if (w > 0) {
          setShrinking(prevWidthRef.current > 0 && w < prevWidthRef.current);
          prevWidthRef.current = w;
          setCapsuleWidth(w);
        }
      };
      measure();
      if (typeof ResizeObserver === "undefined") return;
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      return () => ro.disconnect();
    }, [visualFaceKey, label, prompt, confirmLabel, doneLabel, errorLabel]);

    // Never pull focus back from another control after an async transition.
    const ownsFocus = React.useCallback(() =>
      document.activeElement === document.body ||
      rootRef.current?.contains(document.activeElement), []);
    const hasUndo = !!onUndo;
    React.useEffect(() => {
      if (currentState === "confirming" && !isCounting)
        armedAtRef.current = performance.now();
      if (!ownsFocus()) return;
      if (currentState === "confirming" && !isCounting) {
        confirmBtnRef.current?.focus();
      } else if (isCounting || currentState === "pending") {
        rootRef.current?.focus();
      } else if (currentState === "done") {
        if (hasUndo) undoBtnRef.current?.focus();
      } else if (currentState === "error") {
        retryBtnRef.current?.focus();
      }
    }, [currentState, isCounting, hasUndo, ownsFocus]);

    const cancelConfirm = React.useCallback(() => {
      if (holdRafRef.current) cancelAnimationFrame(holdRafRef.current);
      holdStartRef.current = null;
      setHoldProgress(0);
      setIsCounting(false);
      setSecondsLeft(countdown);
      setState("idle");
      setAnnouncement("");
      onCancel?.();
      window.requestAnimationFrame(() => { if (ownsFocus()) triggerBtnRef.current?.focus(); });
    }, [countdown, onCancel, ownsFocus, setState]);

    const executeConfirm = React.useCallback(async () => {
      setIsCounting(false);
      setHoldProgress(0);
      setIsUndoing(false);
      retryUndo.current = false;
      if (!onConfirm) {
        setState("done");
        setAnnouncement(
          onUndo ? `${doneLabel}. ${undoLabel}` : doneLabel,
        );
        return;
      }
      try {
        const maybePromise = onConfirm();
        if (
          maybePromise &&
          typeof (maybePromise as Promise<unknown>).then === "function"
        ) {
          setState("pending");
          setAnnouncement(pendingLabel);
          await maybePromise;
        }
        setState("done");
        setAnnouncement(
          onUndo ? `${doneLabel}. ${undoLabel}` : doneLabel,
        );
      } catch {
        setState("error");
        setAnnouncement(errorLabel);
      }
    }, [doneLabel, errorLabel, onConfirm, onUndo, pendingLabel, setState, undoLabel]);

    const executeUndo = React.useCallback(async () => {
      if (!onUndo) return;
      try {
        const maybePromise = onUndo();
        if (
          maybePromise &&
          typeof (maybePromise as Promise<unknown>).then === "function"
        ) {
          setIsUndoing(true);
          setState("pending");
          setAnnouncement(undoingLabel);
          await maybePromise;
        }
        setIsUndoing(false);
        retryUndo.current = false;
        setAnnouncement(undoneLabel);
        setState("idle");
        window.requestAnimationFrame(() => { if (ownsFocus()) triggerBtnRef.current?.focus(); });
      } catch {
        setIsUndoing(false);
        retryUndo.current = true;
        setState("error");
        setAnnouncement(errorLabel);
      }
    }, [errorLabel, onUndo, ownsFocus, setState, undoingLabel, undoneLabel]);

    // Outside pointerdown cancellation
    React.useEffect(() => {
      if (!cancelOnOutsidePress || currentState !== "confirming" || isCounting)
        return;
      const onPointerDown = (e: PointerEvent) => {
        const target = e.target as Node | null;
        if (!target || !rootRef.current) return;
        if (!rootRef.current.contains(target)) {
          cancelConfirm();
        }
      };
      document.addEventListener("pointerdown", onPointerDown);
      return () => document.removeEventListener("pointerdown", onPointerDown);
    }, [cancelConfirm, cancelOnOutsidePress, currentState, isCounting]);

    // Confirm auto-timeout (pauses on hover or hidden tab)
    React.useEffect(() => {
      if (
        currentState !== "confirming" ||
        isCounting ||
        confirmTimeout <= 0 ||
        hovered
      )
        return;
      const timer = window.setTimeout(() => {
        if (!document.hidden) cancelConfirm();
      }, confirmTimeout);
      return () => window.clearTimeout(timer);
    }, [cancelConfirm, confirmTimeout, currentState, hovered, isCounting]);

    // Result auto-reset timeout (pauses on hover)
    React.useEffect(() => {
      if (
        (currentState !== "done" && currentState !== "error") ||
        resultTimeout <= 0 ||
        hovered
      ) {
        return;
      }
      const timer = window.setTimeout(() => {
        if (!document.hidden) {
          setAnnouncement("");
          setState("idle");
        }
      }, resultTimeout);
      return () => window.clearTimeout(timer);
    }, [currentState, hovered, resultTimeout, setState]);

    // Countdown tick
    React.useEffect(() => {
      if (!isCounting) return;
      if (secondsLeft <= 0) {
        void executeConfirm();
        return;
      }
      const timer = window.setTimeout(() => {
        setSecondsLeft((s) => s - 1);
      }, 1000);
      return () => window.clearTimeout(timer);
    }, [executeConfirm, isCounting, secondsLeft]);

    // Hold-to-confirm handlers
    const startHold = () => {
      if (performance.now() - armedAtRef.current < ARM_GUARD_MS) return;
      if (holdStartRef.current !== null) return;
      holdStartRef.current = performance.now();
      const step = (now: number) => {
        if (holdStartRef.current === null) return;
        const pct = Math.min(
          1,
          (now - holdStartRef.current) / Math.max(150, holdDuration),
        );
        setHoldProgress(pct);
        if (pct >= 1) {
          holdStartRef.current = null;
          holdRafRef.current = null;
          void executeConfirm();
          return;
        }
        holdRafRef.current = requestAnimationFrame(step);
      };
      holdRafRef.current = requestAnimationFrame(step);
    };

    const endHold = () => {
      if (holdStartRef.current === null) return;
      if (holdRafRef.current) cancelAnimationFrame(holdRafRef.current);
      holdStartRef.current = null;
      holdRafRef.current = null;
      if (holdProgress > 0 && holdProgress < 1) {
        setAnnouncement(holdHint);
      }
      setHoldProgress(0);
    };

    const handleConfirmTrigger = () => {
      if (performance.now() - armedAtRef.current < ARM_GUARD_MS) return;
      if (confirmMode === "countdown") {
        setSecondsLeft(countdown);
        setIsCounting(true);
        setAnnouncement(
          `${countdownLabel ?? `${pendingLabel} in`} ${countdown}`,
        );
      } else if (confirmMode === "press") {
        void executeConfirm();
      }
    };

    const handleRootKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.key === "Escape") {
        if (currentState === "confirming" || isCounting) {
          e.preventDefault();
          e.stopPropagation();
          cancelConfirm();
        } else if (currentState === "done" || currentState === "error") {
          e.preventDefault();
          e.stopPropagation();
          setAnnouncement("");
          setState("idle");
          window.requestAnimationFrame(() => { if (ownsFocus()) triggerBtnRef.current?.focus(); });
        }
      } else if (
        e.key === "Enter" &&
        isCounting &&
        !e.repeat &&
        e.target === e.currentTarget
      ) {
        e.preventDefault();
        void executeConfirm();
      }
    };

    const resolvedPrompt =
      prompt ?? (typeof label === "string" ? `${label}?` : label);
    const resolvedCountdownLabel = countdownLabel ?? `${pendingLabel} in`;

    return (
      <div
        ref={setRootRef}
        tabIndex={isCounting || currentState === "pending" ? -1 : undefined}
        aria-busy={currentState === "pending" || isCounting || undefined}
        data-state={currentState}
        data-mode={confirmMode}
        data-tone={tone}
        className={[styles.root, className ?? ""].filter(Boolean).join(" ")}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onKeyDown={handleRootKeyDown}
      >
        <motion.div
          className={styles.surface}
          animate={
            capsuleWidth === "auto" ? undefined : { width: capsuleWidth }
          }
          transition={
            reduced
              ? { duration: 0 }
              : shrinking
                ? motionBase.presets.responsive
                : motionBase.presets.gentle
          }
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={visualFaceKey}
              ref={faceRef}
              className={styles.face}
              initial={reduced ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0 }}
              transition={reduced ? { duration: 0 } : { duration: timing.fade }}
            >
              {currentState === "idle" ? (
                <button
                  ref={triggerBtnRef}
                  type="button"
                  disabled={disabled}
                  className={styles.trigger}
                  onClick={() => {
                    setState("confirming");
                    setAnnouncement(
                      typeof resolvedPrompt === "string"
                        ? resolvedPrompt
                        : promptLabel,
                    );
                  }}
                >
                  {icon ? (
                    <span className={styles.icon} aria-hidden="true">
                      {icon}
                    </span>
                  ) : null}
                  <span>{label}</span>
                </button>
              ) : null}

              {currentState === "confirming" && !isCounting ? (
                <div
                  role="group"
                  aria-labelledby={promptId}
                  className={styles.confirmRow}
                >
                  <span id={promptId} className={styles.prompt}>
                    {resolvedPrompt}
                  </span>
                  <button
                    type="button"
                    className={styles.secondary}
                    onClick={cancelConfirm}
                  >
                    {cancelLabel}
                  </button>
                  <button
                    ref={confirmBtnRef}
                    type="button"
                    className={[
                      styles.confirm,
                      confirmMode === "hold" ? styles.confirmHold : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    aria-description={
                      confirmMode === "hold" ? holdHint : undefined
                    }
                    onClick={
                      confirmMode === "hold" ? undefined : handleConfirmTrigger
                    }
                    onBlur={confirmMode === "hold" ? endHold : undefined}
                    onPointerDown={
                      confirmMode === "hold"
                        ? (e) => {
                            if (e.button === 0 && e.isPrimary) startHold();
                          }
                        : undefined
                    }
                    onPointerUp={confirmMode === "hold" ? endHold : undefined}
                    onPointerLeave={
                      confirmMode === "hold" ? endHold : undefined
                    }
                    onPointerCancel={
                      confirmMode === "hold" ? endHold : undefined
                    }
                    onKeyDown={(e) => {
                      if (e.repeat) {
                        e.preventDefault();
                        return;
                      }
                      if (
                        confirmMode === "hold" &&
                        (e.key === "Enter" || e.key === " ")
                      ) {
                        e.preventDefault();
                        if (!e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) startHold();
                      }
                    }}
                    onKeyUp={(e) => {
                      if (
                        confirmMode === "hold" &&
                        (e.key === "Enter" || e.key === " ")
                      ) {
                        endHold();
                      }
                    }}
                  >
                    <span className={styles.confirmText}>{confirmLabel}</span>
                    {confirmMode === "hold" ? (
                      <span
                        className={styles.holdFill}
                        style={{
                          clipPath: `inset(0 ${(1 - holdProgress) * 100}% 0 0)`,
                        }}
                        aria-hidden="true"
                      >
                        {confirmLabel}
                      </span>
                    ) : null}
                  </button>
                </div>
              ) : null}

              {isCounting ? (
                <div className={styles.statusRow}>
                  <span className={styles.countdownRing} aria-hidden="true" />
                  <span className={styles.prompt}>
                    {resolvedCountdownLabel}{" "}
                    <span className={styles.tabular}>{secondsLeft}</span>
                  </span>
                  <button
                    type="button"
                    className={styles.secondary}
                    onClick={cancelConfirm}
                  >
                    {cancelLabel}
                  </button>
                </div>
              ) : null}

              {currentState === "pending" ? (
                <div className={styles.statusRow}>
                  <Loader2
                    className={styles.spinner}
                    size={15}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <span className={styles.statusText}>
                    {isUndoing ? undoingLabel : pendingLabel}
                  </span>
                </div>
              ) : null}

              {currentState === "done" ? (
                <div className={styles.statusRow}>
                  <Check
                    className={styles.doneIcon}
                    size={15}
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                  <span className={styles.statusText}>{doneLabel}</span>
                  {onUndo ? (
                    <button
                      ref={undoBtnRef}
                      type="button"
                      className={styles.secondary}
                      onClick={() => void executeUndo()}
                    >
                      {undoLabel}
                    </button>
                  ) : null}
                </div>
              ) : null}

              {currentState === "error" ? (
                <div className={styles.statusRow}>
                  <AlertCircle
                    className={styles.errorIcon}
                    size={15}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <span className={styles.statusText}>{errorLabel}</span>
                  <button
                    ref={retryBtnRef}
                    type="button"
                    className={styles.confirm}
                    onClick={() =>
                      void (retryUndo.current
                        ? executeUndo()
                        : executeConfirm())
                    }
                  >
                    {retryLabel}
                  </button>
                </div>
              ) : null}
            </motion.div>
          </AnimatePresence>
        </motion.div>

        <span className={styles.srOnly} aria-live="polite" aria-atomic="true">
          {announcement}
        </span>
      </div>
    );
  },
);
