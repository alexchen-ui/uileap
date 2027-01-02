"use client";

import * as React from "react";
import { useReducedMotion } from "../../use-reduced-motion";
import "../../motion";
import "../foundation.css";
import styles from "./floating-button-group.module.css";

export interface FloatingButtonItem {
  type?: "item";
  id: string;
  label: string;
  icon?: React.ReactNode;
  iconOnly?: boolean;
  onSelect?: () => void;
  disabled?: boolean;
  pressed?: boolean;
  shortcut?: string;
  reserveLabels?: string[];
}

export interface FloatingButtonSeparator {
  type: "separator";
  id?: string;
}

export type FloatingButtonEntry = FloatingButtonItem | FloatingButtonSeparator;

export interface FloatingButtonGroupProps {
  items: FloatingButtonEntry[];
  label: string;
  variant?: "muted" | "floating";
  size?: "sm" | "md";
  orientation?: "horizontal" | "vertical";
  iconOnly?: boolean;
  tooltipSide?: "top" | "bottom" | "left" | "right";
  onAction?: (id: string) => void;
  className?: string;
  style?: React.CSSProperties;
}

export function FloatingButtonGroup({
  items,
  label,
  variant = "muted",
  size = "md",
  orientation = "horizontal",
  iconOnly = false,
  tooltipSide,
  onAction,
  className,
  style,
}: FloatingButtonGroupProps) {
  const reducedMotion = useReducedMotion();
  const trayRef = React.useRef<HTMLDivElement>(null);
  const highlightRef = React.useRef<HTMLDivElement>(null);
  const buttonRefs = React.useRef<Map<string, HTMLButtonElement>>(new Map());
  const activeIdRef = React.useRef<string | null>(null);
  const visibleRef = React.useRef(false);
  const pressedRef = React.useRef(false);
  const keyboardFocusRef = React.useRef(false);

  const actionItems = React.useMemo(
    () =>
      items.filter(
        (entry): entry is FloatingButtonItem => entry.type !== "separator",
      ),
    [items],
  );

  const [focusedId, setFocusedId] = React.useState<string>(() => {
    const firstEnabled = actionItems.find((i) => !i.disabled);
    return firstEnabled?.id ?? actionItems[0]?.id ?? "";
  });

  const moveHighlight = React.useCallback(
    (id: string | null, pressed: boolean) => {
      const tray = trayRef.current;
      const hl = highlightRef.current;
      if (!tray || !hl) return;

      if (!id) {
        visibleRef.current = false;
        pressedRef.current = false;
        activeIdRef.current = null;
        hl.classList.remove(styles.visible, styles.pressed);
        return;
      }

      const btn = buttonRefs.current.get(id);
      if (!btn || btn.getAttribute("aria-disabled") === "true") {
        visibleRef.current = false;
        hl.classList.remove(styles.visible, styles.pressed);
        return;
      }

      const trayRect = tray.getBoundingClientRect();
      const btnRect = btn.getBoundingClientRect();
      const x = Math.round(btnRect.left - trayRect.left);
      const y = Math.round(btnRect.top - trayRect.top);
      const w = Math.round(btnRect.width);
      const h = Math.round(btnRect.height);

      const appearing = !visibleRef.current;
      activeIdRef.current = id;
      pressedRef.current = pressed;

      if (appearing) {
        hl.classList.add(styles.instant);
        hl.style.width = `${w}px`;
        hl.style.height = `${h}px`;
        hl.style.transform = `translate3d(${x}px, ${y}px, 0) scale(0.94)`;
        hl.getBoundingClientRect();
        hl.classList.remove(styles.instant);
      }

      const scale = pressed ? 0.965 : 1;
      hl.style.width = `${w}px`;
      hl.style.height = `${h}px`;
      hl.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
      hl.classList.add(styles.visible);
      hl.classList.toggle(styles.pressed, pressed);
      visibleRef.current = true;
    },
    [],
  );

  React.useEffect(() => {
    const tray = trayRef.current;
    if (!tray || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => {
      if (visibleRef.current && activeIdRef.current) {
        moveHighlight(activeIdRef.current, pressedRef.current);
      }
    });
    ro.observe(tray);
    buttonRefs.current.forEach((btn) => ro.observe(btn));
    return () => ro.disconnect();
  }, [items, moveHighlight]);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Tab") keyboardFocusRef.current = true;
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const tabStop = actionItems.some((i) => i.id === focusedId && !i.disabled)
    ? focusedId
    : actionItems.find((i) => !i.disabled)?.id;
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const enabled = actionItems.filter((i) => !i.disabled);
    if (!enabled.length) return;

    const nextKey = orientation === "vertical" ? "ArrowDown" : "ArrowRight";
    const prevKey = orientation === "vertical" ? "ArrowUp" : "ArrowLeft";
    const currIdx = enabled.findIndex((i) => i.id === tabStop);

    if (e.key === nextKey || e.key === prevKey) {
      e.preventDefault();
      e.stopPropagation();
      keyboardFocusRef.current = true;
      const delta = e.key === nextKey ? 1 : -1;
      const next = enabled[(currIdx + delta + enabled.length) % enabled.length];
      setFocusedId(next.id);
      buttonRefs.current.get(next.id)?.focus();
      moveHighlight(next.id, false);
    } else if (e.key === "Home") {
      e.preventDefault();
      e.stopPropagation();
      keyboardFocusRef.current = true;
      setFocusedId(enabled[0].id);
      buttonRefs.current.get(enabled[0].id)?.focus();
      moveHighlight(enabled[0].id, false);
    } else if (e.key === "End") {
      e.preventDefault();
      e.stopPropagation();
      keyboardFocusRef.current = true;
      const last = enabled[enabled.length - 1];
      setFocusedId(last.id);
      buttonRefs.current.get(last.id)?.focus();
      moveHighlight(last.id, false);
    } else if ((e.key === "Enter" || e.key === " ") && activeIdRef.current) {
      moveHighlight(activeIdRef.current, true);
    }
  };

  const resolvedTipSide =
    tooltipSide ?? (orientation === "vertical" ? "right" : "top");

  return (
    <div
      ref={trayRef}
      role="toolbar"
      aria-label={label}
      aria-orientation={orientation}
      data-variant={variant}
      data-size={size}
      data-orientation={orientation}
      data-tip-side={resolvedTipSide}
      className={[styles.tray, reducedMotion ? styles.reduced : "", className]
        .filter(Boolean)
        .join(" ")}
      style={style}
      onPointerLeave={() => {
        if (!keyboardFocusRef.current) moveHighlight(null, false);
      }}
      onFocusCapture={() => {}}
      onBlur={(e) => {
        if (!trayRef.current?.contains(e.relatedTarget as Node | null)) {
          keyboardFocusRef.current = false;
          moveHighlight(null, false);
        }
      }}
      onKeyDown={handleKeyDown}
      onKeyUp={(e) => {
        if ((e.key === "Enter" || e.key === " ") && activeIdRef.current) {
          moveHighlight(activeIdRef.current, false);
        }
      }}
    >
      <div ref={highlightRef} className={styles.highlight} aria-hidden="true" />

      {items.map((entry, idx) => {
        if (entry.type === "separator") {
          return (
            <div
              key={entry.id ?? `sep-${idx}`}
              role="separator"
              aria-orientation={
                orientation === "vertical" ? "horizontal" : "vertical"
              }
              className={styles.separator}
            />
          );
        }

        const isIconOnly = entry.iconOnly ?? (iconOnly && Boolean(entry.icon));
        const showTip = isIconOnly || Boolean(entry.shortcut);

        return (
          <div key={entry.id} className={styles.itemWrap}>
            <button
              ref={(node) => {
                if (node) buttonRefs.current.set(entry.id, node);
                else buttonRefs.current.delete(entry.id);
              }}
              type="button"
              className={styles.button}
              data-icon-only={isIconOnly ? "true" : "false"}
              aria-label={entry.label}
              aria-pressed={entry.pressed}
              aria-disabled={entry.disabled ? "true" : undefined}
              tabIndex={tabStop === entry.id ? 0 : -1}
              onPointerEnter={(e) => {
                if (e.pointerType === "touch") return;
                keyboardFocusRef.current = false;
                if (!entry.disabled) moveHighlight(entry.id, false);
              }}
              onPointerDown={() => {
                keyboardFocusRef.current = false;
                if (!entry.disabled) {
                  setFocusedId(entry.id);
                  moveHighlight(entry.id, true);
                }
              }}
              onPointerUp={(e) => {
                if (entry.disabled) return;
                if (e.pointerType === "touch") moveHighlight(null, false);
                else moveHighlight(entry.id, false);
              }}
              onFocus={() => {
                if (!entry.disabled) setFocusedId(entry.id);
                if (keyboardFocusRef.current && !entry.disabled) {
                  moveHighlight(entry.id, false);
                }
              }}
              onClick={() => {
                if (entry.disabled) return;
                entry.onSelect?.();
                onAction?.(entry.id);
              }}
            >
              {entry.icon && (
                <span className={styles.icon} aria-hidden="true">
                  {entry.icon}
                </span>
              )}
              {!isIconOnly && (
                <span className={styles.labelGrid}>
                  {entry.reserveLabels?.map((ghost) => (
                    <span
                      key={ghost}
                      className={styles.labelGhost}
                      aria-hidden="true"
                    >
                      {ghost}
                    </span>
                  ))}
                  <span className={styles.labelLive}>{entry.label}</span>
                </span>
              )}
            </button>

            {showTip && (
              <span className={styles.tooltip} role="tooltip">
                {entry.label}
                {entry.shortcut && (
                  <span className={styles.tipKbd}>{entry.shortcut}</span>
                )}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
