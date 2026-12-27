"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { presets } from "../motion";
import { useReducedMotion } from "../use-reduced-motion";
export const limit = (n: number, l = 0, h = 100) => Math.min(h, Math.max(l, n));
export function useBound<T>(
  controlled: T | undefined,
  initial: T,
  notify?: (v: T) => void,
) {
  const [own, set] = useState(initial);
  const current = controlled === undefined ? own : controlled;
  return [
    current,
    (next: T) => {
      if (Object.is(current, next)) return;
      if (controlled === undefined) set(next);
      notify?.(next);
    },
  ] as const;
}
export function Flip({ children }: { children: string | number }) {
  const reduced = useReducedMotion();
  if (reduced) return <span>{children}</span>;
  return (
    <span
      style={{
        display: "inline-grid",
        verticalAlign: "middle",
        overflow: "hidden",
      }}
    >
      <AnimatePresence initial={false}>
        <motion.span
          style={{ gridArea: "1/1" }}
          key={children}
          initial={{ y: "60%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "-60%", opacity: 0 }}
          transition={presets.snappy}
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
export function useRepeat(run: (n: number) => void) {
  const timer = useRef<number>(undefined),
    cb = useRef(run);
  useEffect(() => {
    cb.current = run;
  });
  const stop = useCallback(() => window.clearTimeout(timer.current), []);
  useEffect(() => {
    window.addEventListener("blur", stop);
    return () => {
      stop();
      window.removeEventListener("blur", stop);
    };
  }, [stop]);
  return (n: number) => ({
    onPointerDown(e: React.PointerEvent<HTMLButtonElement>) {
      if (e.button !== 0) return;
      stop();
      e.currentTarget.setPointerCapture(e.pointerId);
      cb.current(n);
      let interval = 150;
      function again() {
        cb.current(n);
        timer.current = window.setTimeout(
          again,
          (interval = Math.max(40, interval - 12)),
        );
      }
      timer.current = window.setTimeout(again, 400);
    },
    onPointerUp: stop,
    onPointerCancel: stop,
    onLostPointerCapture: stop,
    onClick(e: React.MouseEvent) {
      if (!e.detail) cb.current(n);
    },
  });
}
export function useOverlay() {
  const [open, set] = useState(false),
    root = useRef<HTMLDivElement>(null),
    trigger = useRef<HTMLButtonElement>(null);
  function close(focus = true) {
    set(false);
    if (focus) trigger.current?.focus({ preventScroll: true });
  }
  useEffect(() => {
    if (!open) return;
    function outside(e: Event) {
      if (!root.current?.contains(e.target as Node)) set(false);
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open]);
  return { open, root, trigger, set, close };
}
export function rollKey(
  e: React.KeyboardEvent,
  index: number,
  count: number,
  rtl = false,
) {
  if (count < 1) return index;
  const delta: Record<string, number> = {
    ArrowLeft: rtl ? 1 : -1,
    ArrowRight: rtl ? -1 : 1,
    ArrowUp: -1,
    ArrowDown: 1,
  };
  if (!(e.key in delta) && e.key !== "Home" && e.key !== "End") return index;
  e.preventDefault();
  return e.key === "Home"
    ? 0
    : e.key === "End"
      ? count - 1
      : (index + count + delta[e.key]) % count;
}
export function useNavigation() {
  const [focus, set] = useState<number | null>(null);
  function move(e: React.KeyboardEvent<HTMLElement>) {
    const buttons = Array.from(
      e.currentTarget.querySelectorAll<HTMLElement>(
        "[data-nav]:not(:disabled)",
      ),
    );
    const i = buttons.indexOf(e.target as HTMLElement);
    if (i < 0) return;
    const n = rollKey(
      e,
      i,
      buttons.length,
      getComputedStyle(e.currentTarget).direction === "rtl",
    );
    if (n !== i) {
      set(n);
      buttons[n].focus();
    }
  }
  return { focus, set, move };
}
