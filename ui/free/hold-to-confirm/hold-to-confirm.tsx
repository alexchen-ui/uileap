"use client";
import { useRef, useState, useEffect, useId, type ReactNode } from "react";
import {
  motion,
  useMotionValue,
  useTransform,
  animate,
  type HTMLMotionProps,
} from "motion/react";
import { Trash2 } from "lucide-react";
import { useReducedMotion } from "../../use-reduced-motion";
import { presets, durations, instant, pressScale } from "../../motion";
import "../foundation.css";
import s from "./hold-to-confirm.module.css";
export type HoldToConfirmProps = Omit<
  HTMLMotionProps<"button">,
  "children" | "onClick" | "onConfirm" | "type"
> & {
  label: string;
  onConfirm: () => void;
  confirmedLabel?: string;
  confirmed?: boolean;
  icon?: ReactNode;
  tone?: "danger" | "neutral";
  duration?: number;
  onHoldChange?: (value: boolean) => void;
};
export function HoldToConfirm({
  label,
  onConfirm,
  confirmedLabel = "Done",
  confirmed,
  icon = <Trash2 size={18} />,
  tone = "danger",
  duration = 1200,
  onHoldChange,
  disabled,
  className = "",
  ...rest
}: HoldToConfirmProps) {
  const [complete, setComplete] = useState(false),
    [holding, setHolding] = useState(false),
    id = useId(),
    reduce = useReducedMotion();
  const done = confirmed ?? complete,
    locked =
      disabled ||
      done ||
      rest["aria-disabled"] === true ||
      rest["aria-disabled"] === "true";
  const progress = useMotionValue(0),
    clipPath = useTransform(
      progress,
      (v) => "inset(0 " + (1 - v) * 100 + "% 0 0)",
    );
  const source = useRef<string | number | null>(null),
    callbacks = useRef({ onConfirm, onHoldChange, locked });
  const delay = Number.isFinite(duration) ? Math.max(1, duration) : 1200;
  useEffect(() => {
    callbacks.current = { onConfirm, onHoldChange, locked };
  });
  function cancel(key = source.current) {
    if (key === null || key !== source.current) return;
    source.current = null;
    progress.stop();
    setHolding(false);
    if (reduce) progress.set(0);
    else animate(progress, 0, presets.smooth);
    callbacks.current.onHoldChange?.(false);
  }
  useEffect(() => {
    if (locked) cancel();
    if (!holding) progress.jump(done ? 1 : 0);
  }, [done, locked]);
  useEffect(() => {
    const leave = () => cancel();
    window.addEventListener("blur", leave);
    return () => {
      window.removeEventListener("blur", leave);
      progress.stop();
      source.current = null;
    };
  }, [progress]);
  function start(key: string | number, touch = false) {
    if (locked || source.current !== null) return;
    progress.stop();
    source.current = key;
    setHolding(true);
    onHoldChange?.(true);
    animate(progress, 1, {
      ease: "linear",
      duration: ((1 - progress.get()) * delay) / 1000,
      onComplete: () => {
        if (source.current !== key || callbacks.current.locked) return;
        source.current = null;
        setHolding(false);
        callbacks.current.onHoldChange?.(false);
        if (confirmed === undefined) setComplete(true);
        else if (!confirmed) progress.jump(0);
        if (touch) navigator.vibrate?.(15);
        callbacks.current.onConfirm();
      },
    });
  }
  const face = (
    <motion.span
      className={s.face}
      key={String(done)}
      initial={{ opacity: 0, y: reduce ? 0 : 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: durations.fast }}
    >
      {done ? (
        <svg
          width="18"
          height="18"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <motion.path
            d="M3 10l5 5L17 5"
            initial={{ pathLength: reduce ? 1 : 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: durations.considered }}
          />
        </svg>
      ) : (
        icon
      )}
      {done ? confirmedLabel : label}
    </motion.span>
  );
  return (
    <span className={s.wrap}>
      <motion.button
        {...rest}
        type="button"
        className={"ms-format " + s.pad + " " + className}
        data-tone={tone}
        disabled={disabled}
        aria-disabled={locked}
        aria-label={done ? confirmedLabel : label}
        aria-describedby={[id, rest["aria-describedby"]]
          .filter(Boolean)
          .join(" ")}
        layout={reduce ? false : "size"}
        animate={{ scale: holding && !reduce ? pressScale : 1 }}
        transition={reduce ? instant : presets.snappy}
        onPointerDown={(e) => {
          rest.onPointerDown?.(e);
          if (!locked && e.isPrimary && !e.button && !e.defaultPrevented) {
            e.currentTarget.setPointerCapture(e.pointerId);
            start(e.pointerId, e.pointerType === "touch");
          }
        }}
        onPointerMove={(e) => {
          rest.onPointerMove?.(e);
          const r = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < r.left - 24 ||
            e.clientX > r.right + 24 ||
            e.clientY < r.top - 24 ||
            e.clientY > r.bottom + 24
          )
            cancel(e.pointerId);
        }}
        onPointerUp={(e) => {
          cancel(e.pointerId);
          rest.onPointerUp?.(e);
        }}
        onPointerCancel={(e) => {
          cancel(e.pointerId);
          rest.onPointerCancel?.(e);
        }}
        onLostPointerCapture={(e) => {
          cancel(e.pointerId);
          rest.onLostPointerCapture?.(e);
        }}
        onBlur={(e) => {
          cancel();
          rest.onBlur?.(e);
        }}
        onContextMenu={(e) => {
          e.preventDefault();
          rest.onContextMenu?.(e);
        }}
        onKeyDown={(e) => {
          rest.onKeyDown?.(e);
          if (e.nativeEvent.isComposing || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) {
            cancel();
            return;
          }
          if (!e.defaultPrevented && ["Enter", " "].includes(e.key)) {
            e.preventDefault();
            if (!e.repeat) start(e.key);
          }
          if (e.key === "Escape") cancel();
        }}
        onKeyUp={(e) => {
          cancel(e.key);
          rest.onKeyUp?.(e);
        }}
      >
        <span aria-hidden>{face}</span>
        <motion.span aria-hidden className={s.fill} style={{ clipPath }}>
          {face}
        </motion.span>
      </motion.button>
      <span id={id} className={s.hidden}>
        Hold Space or Enter for {delay / 1000} seconds.
      </span>
      <span role="status" className={s.hidden}>
        {done ? confirmedLabel : ""}
      </span>
    </span>
  );
}
