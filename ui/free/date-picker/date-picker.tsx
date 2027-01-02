"use client";
import { useAnchoredPanel } from "../use-anchored-panel";
import * as motionBase from "../../motion";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "../../use-reduced-motion";
import { presets } from "../../motion";
import "../foundation.css";
import styles from "./date-picker.module.css";

export interface DatePickerProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "value" | "onChange"
> {
  /** Visible label tied to the trigger. */
  label: string;
  /** Selected date value. */
  value?: Date;
  /** Called when a day is picked or cleared (undefined). */
  onChange?: (date: Date | undefined) => void;
  /** Optional helper copy under the field. */
  description?: string;
  /** Shown when no value is selected. */
  placeholder?: string;
  /** Earliest selectable day (inclusive). */
  minDate?: Date;
  /** Latest selectable day (inclusive). */
  maxDate?: Date;
  /** Return true to disable a specific day. */
  disabledDates?: (date: Date) => boolean;
  /** Formatting and calendar locale. */
  locale?: string;
  /** Intl.DateTimeFormat options for formatting the value. */
  format?: Intl.DateTimeFormatOptions;
  /** Adds a Today shortcut button to the calendar header. */
  showToday?: boolean;
}

const DEFAULT_FORMAT: Intl.DateTimeFormatOptions = {
  month: "short",
  day: "numeric",
  year: "numeric",
};

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function isSameDay(a?: Date, b?: Date): boolean {
  if (!a || !b) return false;
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function addMonths(d: Date, delta: number): Date {
  return new Date(d.getFullYear(), d.getMonth() + delta, 1);
}

function buildMonthGrid(viewMonth: Date): Date[] {
  const first = new Date(viewMonth.getFullYear(), viewMonth.getMonth(), 1);
  const offset = first.getDay();
  const start = new Date(first.getFullYear(), first.getMonth(), 1 - offset);
  const days: Date[] = [];
  for (let i = 0; i < 42; i++) {
    days.push(
      new Date(start.getFullYear(), start.getMonth(), start.getDate() + i),
    );
  }
  return days;
}

function getWeekdayHeaders(locale: string): string[] {
  const fmt = new Intl.DateTimeFormat(locale, { weekday: "short" });
  // 2026-01-04 is a Sunday
  return Array.from({ length: 7 }, (_, i) =>
    fmt.format(new Date(2026, 0, 4 + i)).slice(0, 2),
  );
}

function CalendarGlyph() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="4" width="18" height="18" rx="3" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  );
}

function ChevronDownGlyph({ open }: { open: boolean }) {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={open ? styles.chevronOpen : styles.chevron}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function NavChevron({ dir }: { dir: "prev" | "next" }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {dir === "prev" ? (
        <path d="m15 18-6-6 6-6" />
      ) : (
        <path d="m9 18 6-6-6-6" />
      )}
    </svg>
  );
}

export const DatePicker = React.forwardRef<HTMLButtonElement, DatePickerProps>(
  function DatePicker(
    {
      label,
      value,
      onChange,
      description,
      placeholder = "Select a date",
      minDate,
      maxDate,
      disabledDates,
      locale = "en-US",
      format = DEFAULT_FORMAT,
      showToday = false,
      id,
      disabled = false,
      className,
      onClick,
      ...rest
    },
    ref,
  ) {
    const reduced = useReducedMotion();
    const autoId = React.useId();
    const triggerId = id ?? `uileap-dp-${autoId}`;
    const descId = description ? `${triggerId}-desc` : undefined;
    const dialogId = `${triggerId}-dialog`;

    const today = React.useMemo(() => startOfDay(new Date()), []);
    const [open, setOpen] = React.useState(false);
    const [viewMonth, setViewMonth] = React.useState<Date>(
      () =>
        new Date(
          (value ?? today).getFullYear(),
          (value ?? today).getMonth(),
          1,
        ),
    );
    const [monthDir, setMonthDir] = React.useState<number>(1);
    const [rollDir, setRollDir] = React.useState<number>(1);
    const prevValueRef = React.useRef<Date | undefined>(value);
    const rootRef = React.useRef<HTMLDivElement>(null);
    const triggerInnerRef = React.useRef<HTMLButtonElement | null>(null);
    const panelRef = useAnchoredPanel(open, triggerInnerRef);
    const closeTimerRef = React.useRef<number | null>(null);

    const setTriggerRef = React.useCallback(
      (node: HTMLButtonElement | null) => {
        triggerInnerRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      },
      [ref],
    );

    React.useEffect(() => {
      if (value && prevValueRef.current) {
        setRollDir(value.getTime() >= prevValueRef.current.getTime() ? 1 : -1);
      }
      prevValueRef.current = value;
    }, [value]);

    React.useEffect(() => {
      return () => {
        if (closeTimerRef.current !== null) {
          window.clearTimeout(closeTimerRef.current);
        }
      };
    }, []);

    React.useEffect(() => {
      if (!open) return;
      const onPointerDown = (e: Event) => {
        if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
          setOpen(false);
        }
      };
      const onKeyDown = (e: KeyboardEvent) => {
        if (!e.defaultPrevented && !e.isComposing && e.key === "Escape") {
          e.preventDefault();
          setOpen(false);
          triggerInnerRef.current?.focus({ preventScroll: true });
        }
      };
      document.addEventListener("pointerdown", onPointerDown);
      document.addEventListener("focusin", onPointerDown);
      document.addEventListener("keydown", onKeyDown);
      return () => {
        document.removeEventListener("pointerdown", onPointerDown);
        document.removeEventListener("focusin", onPointerDown);
        if (closeTimerRef.current !== null) {
          window.clearTimeout(closeTimerRef.current);
          closeTimerRef.current = null;
        }
        document.removeEventListener("keydown", onKeyDown);
      };
    }, [open]);

    const isDayDisabled = React.useCallback(
      (d: Date) => {
        const day = startOfDay(d);
        if (minDate && day < startOfDay(minDate)) return true;
        if (maxDate && day > startOfDay(maxDate)) return true;
        if (disabledDates && disabledDates(day)) return true;
        return false;
      },
      [minDate, maxDate, disabledDates],
    );

    const formatter = React.useMemo(
      () => new Intl.DateTimeFormat(locale, format),
      [locale, format],
    );
    const monthFormatter = React.useMemo(
      () => new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }),
      [locale],
    );
    const weekdays = React.useMemo(() => getWeekdayHeaders(locale), [locale]);
    const days = React.useMemo(() => buildMonthGrid(viewMonth), [viewMonth]);

    const formattedValue = value ? formatter.format(value) : "";

    const handleToggle = (e: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(e);
      if (disabled || e.defaultPrevented) return;
      if (!open) {
        const anchor = value ?? today;
        setViewMonth(new Date(anchor.getFullYear(), anchor.getMonth(), 1));
      }
      setOpen((prev) => !prev);
    };

    const handlePick = (day: Date) => {
      if (isDayDisabled(day)) return;
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
      onChange?.(day);
      if (reduced) {
        setOpen(false);
        triggerInnerRef.current?.focus({ preventScroll: true });
      } else {
        closeTimerRef.current = window.setTimeout(() => {
          setOpen(false);
          triggerInnerRef.current?.focus({ preventScroll: true });
          closeTimerRef.current = null;
        }, 240);
      }
    };

    const handleClear = () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      onChange?.(undefined);
      setOpen(false);
      triggerInnerRef.current?.focus({ preventScroll: true });
    };

    const handleToday = () => {
      const nextMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      setMonthDir(nextMonth >= viewMonth ? 1 : -1);
      setViewMonth(nextMonth);
      if (!isDayDisabled(today)) {
        handlePick(today);
      }
    };

    const stepMonth = (delta: number) => {
      setMonthDir(delta);
      setViewMonth((prev) => addMonths(prev, delta));
    };

    return (
      <div
        ref={rootRef}
        className={[styles.root, className ?? ""].filter(Boolean).join(" ")}
      >
        <label htmlFor={triggerId} className={styles.label}>
          {label}
        </label>

        <div className={styles.anchor}>
          <button
            {...rest}
            ref={setTriggerRef}
            id={triggerId}
            type="button"
            disabled={disabled}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={open ? dialogId : undefined}
            aria-describedby={descId}
            data-open={open ? "true" : "false"}
            className={styles.trigger}
            onClick={handleToggle}
          >
            <span className={styles.triggerLeft}>
              <span className={styles.triggerIcon}>
                <CalendarGlyph />
              </span>
              <span className={styles.valueSlot}>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={formattedValue || "placeholder"}
                    className={
                      formattedValue ? styles.valueText : styles.placeholderText
                    }
                    initial={
                      reduced ? false : { opacity: 0, y: rollDir > 0 ? 8 : -8 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      reduced
                        ? { opacity: 0 }
                        : { opacity: 0, y: rollDir > 0 ? -8 : 8 }
                    }
                    transition={
                      reduced
                        ? { duration: 0 }
                        : {
                            duration: motionBase.durations.snappy,
                            ease: [0.22, 1, 0.36, 1],
                          }
                    }
                  >
                    {formattedValue || placeholder}
                  </motion.span>
                </AnimatePresence>
              </span>
            </span>
            <ChevronDownGlyph open={open} />
          </button>

          <AnimatePresence>
            {open && (
              <motion.div
                ref={panelRef}
                id={dialogId}
                role="dialog"
                aria-modal="false"
                aria-label={`Choose ${label}`}
                className={styles.popover}
                initial={
                  reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -4 }
                }
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={
                  reduced ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: -3 }
                }
                transition={
                  reduced
                    ? { duration: motionBase.durations.instant }
                    : presets.snappy
                }
              >
                <div className={styles.calHeader}>
                  <span className={styles.monthLabel} aria-live="polite">
                    {monthFormatter.format(viewMonth)}
                  </span>
                  <div className={styles.navActions}>
                    {showToday && (
                      <button
                        type="button"
                        className={styles.todayBtn}
                        onClick={handleToday}
                      >
                        Today
                      </button>
                    )}
                    <button
                      type="button"
                      className={styles.navBtn}
                      aria-label="Previous month"
                      onClick={() => stepMonth(-1)}
                    >
                      <NavChevron dir="prev" />
                    </button>
                    <button
                      type="button"
                      className={styles.navBtn}
                      aria-label="Next month"
                      onClick={() => stepMonth(1)}
                    >
                      <NavChevron dir="next" />
                    </button>
                  </div>
                </div>

                <div className={styles.weekdays} aria-hidden="true">
                  {weekdays.map((wd) => (
                    <span key={wd} className={styles.weekday}>
                      {wd}
                    </span>
                  ))}
                </div>

                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={`${viewMonth.getFullYear()}-${viewMonth.getMonth()}`}
                    className={styles.daysGrid}
                    role="group"
                    aria-label="Choose a day"
                    initial={
                      reduced
                        ? { opacity: 0 }
                        : { opacity: 0, x: monthDir > 0 ? 12 : -12 }
                    }
                    animate={{ opacity: 1, x: 0 }}
                    exit={
                      reduced
                        ? { opacity: 0 }
                        : { opacity: 0, x: monthDir > 0 ? -12 : 12 }
                    }
                    transition={
                      reduced
                        ? { duration: 0 }
                        : {
                            duration: motionBase.durations.snappy,
                            ease: [0.22, 1, 0.36, 1],
                          }
                    }
                  >
                    {days.map((day) => {
                      const inMonth = day.getMonth() === viewMonth.getMonth();
                      const selected = isSameDay(day, value);
                      const isToday = isSameDay(day, today);
                      const dayDisabled = !inMonth || isDayDisabled(day);

                      return (
                        <button
                          key={day.toISOString()}
                          type="button"
                          disabled={dayDisabled}
                          aria-pressed={selected}
                          aria-current={isToday ? "date" : undefined}
                          aria-label={formatter.format(day)}
                          data-selected={selected ? "true" : "false"}
                          data-today={isToday ? "true" : "false"}
                          data-outside={!inMonth ? "true" : "false"}
                          className={styles.dayBtn}
                          onClick={() => handlePick(day)}
                        >
                          <span>{day.getDate()}</span>
                          {isToday && (
                            <span
                              className={styles.todayDot}
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </motion.div>
                </AnimatePresence>

                <div className={styles.calFooter}>
                  <button
                    type="button"
                    className={styles.clearBtn}
                    onClick={handleClear}
                  >
                    Clear
                  </button>
                  <span className={styles.summary}>
                    {value ? `Selected ${formattedValue}` : "No date selected"}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {description && (
          <p id={descId} className={styles.description}>
            {description}
          </p>
        )}
      </div>
    );
  },
);
