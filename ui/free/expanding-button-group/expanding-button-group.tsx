"use client";
import * as motionBase from "../../motion";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check } from "lucide-react";
import { useReducedMotion } from "../../use-reduced-motion";
import { presets } from "../../motion";
import "../foundation.css";
import styles from "./expanding-button-group.module.css";

export interface ExpandingButtonItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  onSelect?: () => void | boolean | Promise<void | boolean>;
  doneLabel?: string;
  tone?: "neutral" | "danger";
  disabled?: boolean;
}

export interface ExpandingButtonGroupProps {
  items: ExpandingButtonItem[];
  label: string;
  size?: "sm" | "md";
  defaultExpanded?: string | null;
  onAction?: (id: string) => void;
  confirmDuration?: number;
  className?: string;
  style?: React.CSSProperties;
}

export function ExpandingButtonGroup({
  items,
  label,
  size = "md",
  defaultExpanded,
  onAction,
  confirmDuration = 1400,
  className,
  style,
}: ExpandingButtonGroupProps) {
  const reduced = useReducedMotion();
  const restingId = React.useMemo(() => {
    if (defaultExpanded !== undefined) return defaultExpanded;
    return items.find((i) => !i.disabled)?.id ?? items[0]?.id ?? null;
  }, [defaultExpanded, items]);

  const [expandedId, setExpandedId] = React.useState<string | null>(restingId);
  const [rovingId, setRovingId] = React.useState<string | null>(restingId);
  const enabled = items.filter((item) => !item.disabled);
  const tabStop = enabled.some((item) => item.id === rovingId)
    ? rovingId
    : enabled[0]?.id;
  const [confirmedIds, setConfirmedIds] = React.useState<
    Record<string, boolean>
  >({});
  const [busyIds, setBusyIds] = React.useState<Record<string, boolean>>({});
  const [announcement, setAnnouncement] = React.useState("");
  const [labelWidths, setLabelWidths] = React.useState<Record<string, number>>(
    {},
  );

  const btnRefs = React.useRef<Record<string, HTMLButtonElement | null>>({});
  const measureRefs = React.useRef<Record<string, HTMLSpanElement | null>>({});
  const lastPointerRef = React.useRef({ x: -1, y: -1 });
  const focusedIdRef = React.useRef<string | null>(null);
  const timersRef = React.useRef<Record<string, number>>({});

  const iconSize = size === "sm" ? 28 : 36;
  const padRight = size === "sm" ? 10 : 12;

  React.useLayoutEffect(() => {
    const updateWidths = () => {
      const next: Record<string, number> = {};
      for (const item of items) {
        const node = measureRefs.current[item.id];
        if (node) next[item.id] = Math.ceil(node.getBoundingClientRect().width);
      }
      setLabelWidths(next);
    };
    updateWidths();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(updateWidths);
    Object.values(measureRefs.current).forEach((el) => el && ro.observe(el));
    return () => ro.disconnect();
  }, [items, size]);

  React.useEffect(() => {
    return () => {
      Object.values(timersRef.current).forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const triggerAction = async (item: ExpandingButtonItem) => {
    if (item.disabled || busyIds[item.id]) return;
    onAction?.(item.id);
    try {
      const result = item.onSelect?.();
      if (result && typeof (result as Promise<unknown>).then === "function") {
        setBusyIds((p) => ({ ...p, [item.id]: true }));
        const resolved = await result;
        setBusyIds((p) => ({ ...p, [item.id]: false }));
        if (resolved === false) return;
      } else if (result === false) {
        return;
      }
      if (item.doneLabel) {
        window.clearTimeout(timersRef.current[item.id]);
        setConfirmedIds((p) => ({ ...p, [item.id]: true }));
        setAnnouncement("");
        window.requestAnimationFrame(() =>
          setAnnouncement(item.doneLabel || ""),
        );
        timersRef.current[item.id] = window.setTimeout(() => {
          setConfirmedIds((p) => ({ ...p, [item.id]: false }));
        }, confirmDuration);
      }
    } catch {
      setBusyIds((p) => ({ ...p, [item.id]: false }));
    }
  };

  return (
    <div
      role="toolbar"
      aria-label={label}
      data-size={size}
      style={style}
      className={[styles.toolbar, className].filter(Boolean).join(" ")}
      onPointerLeave={() => setExpandedId(focusedIdRef.current ?? restingId)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          focusedIdRef.current = null;
          setExpandedId(restingId);
        }
      }}
    >
      <span className={styles.srOnly} aria-live="polite" aria-atomic="true">
        {announcement}
      </span>

      {items.map((item) => {
        const isExpanded = expandedId === item.id;
        const isConfirmed = Boolean(confirmedIds[item.id]);
        const isBusy = Boolean(busyIds[item.id]);
        const measured = labelWidths[item.id] ?? 54;
        const targetWidth = isExpanded
          ? iconSize + measured + padRight
          : iconSize;

        return (
          <motion.button
            key={item.id}
            ref={(el) => {
              btnRefs.current[item.id] = el;
            }}
            type="button"
            tabIndex={tabStop === item.id ? 0 : -1}
            aria-label={item.label}
            aria-disabled={item.disabled || undefined}
            aria-busy={isBusy || undefined}
            data-expanded={isExpanded ? "true" : "false"}
            data-tone={item.tone ?? "neutral"}
            data-confirmed={isConfirmed ? "true" : undefined}
            className={styles.button}
            animate={{ width: targetWidth }}
            transition={reduced ? { duration: 0 } : presets.morph}
            onPointerMove={(e) => {
              if (e.pointerType === "touch") return;
              if (
                e.clientX === lastPointerRef.current.x &&
                e.clientY === lastPointerRef.current.y
              )
                return;
              lastPointerRef.current = { x: e.clientX, y: e.clientY };
              const rect = e.currentTarget.getBoundingClientRect();
              if (e.clientX - rect.left >= 4 && rect.right - e.clientX >= 4) {
                setExpandedId(item.id);
              }
            }}
            onFocus={(e) => {
              if (e.currentTarget.matches(":focus-visible")) {
                focusedIdRef.current = item.id;
                setRovingId(item.id);
                setExpandedId(item.id);
              }
            }}
            onKeyDown={(e) => {
              if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
              if (!enabled.length) return;
              const idx = enabled.indexOf(item);
              let nextIdx: number | null = null;
              if (e.key === "ArrowRight") nextIdx = (idx + 1) % enabled.length;
              else if (e.key === "ArrowLeft")
                nextIdx = (idx - 1 + enabled.length) % enabled.length;
              else if (e.key === "Home") nextIdx = 0;
              else if (e.key === "End") nextIdx = enabled.length - 1;
              if (nextIdx !== null) {
                e.preventDefault();
                e.stopPropagation();
                const target = enabled[nextIdx];
                focusedIdRef.current = target.id;
                setRovingId(target.id);
                setExpandedId(target.id);
                btnRefs.current[target.id]?.focus();
              }
            }}
            onClick={(e) => {
              if (
                (e.nativeEvent as PointerEvent).pointerType === "touch" &&
                expandedId !== item.id
              ) {
                setExpandedId(item.id);
                return;
              }
              void triggerAction(item);
            }}
          >
            <span className={styles.iconSlot} aria-hidden="true">
              {isConfirmed ? (
                <Check size={size === "sm" ? 14 : 15} />
              ) : (
                item.icon
              )}
            </span>

            <span className={styles.labelSlot} aria-hidden="true">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={isConfirmed ? "done" : "idle"}
                  className={styles.word}
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: 7 }}
                  animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, y: -7 }}
                  transition={
                    reduced
                      ? { duration: motionBase.durations.instant }
                      : {
                          duration: motionBase.durations.standard,
                          ease: [0.22, 1, 0.36, 1],
                        }
                  }
                >
                  {isConfirmed && item.doneLabel ? item.doneLabel : item.label}
                </motion.span>
              </AnimatePresence>
            </span>

            {/* Invisible measurement copy reserving max(label, doneLabel) width */}
            <span
              ref={(el) => {
                measureRefs.current[item.id] = el;
              }}
              className={styles.measureProbe}
              aria-hidden="true"
            >
              <span>{item.label}</span>
              {item.doneLabel ? <span>{item.doneLabel}</span> : null}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}
