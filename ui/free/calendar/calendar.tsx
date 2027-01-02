"use client";
import * as motionBase from "../../motion";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "../../use-reduced-motion";
import { easeOut, presets, timing } from "../../motion";
import "../foundation.css";
import styles from "./calendar.module.css";

/**
 * Returns today's local date at midnight.
 * Undefined during SSR and initial hydration, then stays current across midnight.
 */
export function useToday(): Date | undefined {
  const [today, setToday] = useState<Date | undefined>(undefined);

  useEffect(() => {
    const startOfToday = () => {
      const now = new Date();
      return new Date(now.getFullYear(), now.getMonth(), now.getDate());
    };

    setToday(startOfToday());

    let timerId: ReturnType<typeof setTimeout>;
    const scheduleMidnight = () => {
      const now = new Date();
      const next = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + 1,
      );
      const ms = Math.max(1000, next.getTime() - now.getTime() + 50);
      timerId = setTimeout(() => {
        setToday(startOfToday());
        scheduleMidnight();
      }, ms);
    };
    scheduleMidnight();

    return () => clearTimeout(timerId);
  }, []);

  return today;
}

export interface CalendarProps {
  /** Selected date (controlled). */
  value?: Date;
  /** Called when the user selects a date. */
  onChange?: (date: Date) => void;
  /** Controlled visible month (first day of month). */
  month?: Date;
  /** Called when the visible month changes, receiving the first day of the new month. */
  onMonthChange?: (month: Date) => void;
  /** Earliest selectable date. */
  minDate?: Date;
  /** Latest selectable date. */
  maxDate?: Date;
  /** Predicate returning true for dates that cannot be selected. */
  disabledDates?: (date: Date) => boolean;
  /** BCP 47 locale tag for month, weekday, and full date labels. Defaults to "en-US". */
  locale?: string;
  /** Show a quick "Today" button in the header. Defaults to false. */
  showToday?: boolean;
  /** First day of week: 0 = Sunday (default), 1 = Monday. */
  weekStartsOn?: 0 | 1;
  /** Show leading/trailing dates from adjacent months. Defaults to true. */
  showOutsideDays?: boolean;
  /** Extra className applied to the root <section>. */
  className?: string;
}

const INSTANT = { duration: 0 };

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function startOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

function addMonths(d: Date, delta: number): Date {
  return new Date(d.getFullYear(), d.getMonth() + delta, 1);
}

function addDays(d: Date, delta: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + delta);
}

function isSameDay(a?: Date, b?: Date): boolean {
  if (!a || !b) return false;
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function monthKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function dateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function buildMonthRows(monthDate: Date, weekStartsOn: 0 | 1): Date[][] {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);

  const leadOffset = (first.getDay() - weekStartsOn + 7) % 7;
  const totalCells = Math.ceil((leadOffset + last.getDate()) / 7) * 7;
  const rows: Date[][] = [];

  for (let i = 0; i < totalCells; i += 7) {
    const row: Date[] = [];
    for (let j = 0; j < 7; j++) {
      row.push(new Date(year, month, 1 - leadOffset + i + j));
    }
    rows.push(row);
  }
  return rows;
}

export function Calendar({
  value,
  onChange,
  month: controlledMonth,
  onMonthChange,
  minDate,
  maxDate,
  disabledDates,
  locale = "en-US",
  showToday = false,
  weekStartsOn = 0,
  showOutsideDays = true,
  className,
}: CalendarProps) {
  const reduced = useReducedMotion();
  const today = useToday();

  const [uncontrolledMonth, setUncontrolledMonth] = useState<Date>(() =>
    startOfMonth(value ?? new Date()),
  );
  const activeMonth = controlledMonth
    ? startOfMonth(controlledMonth)
    : uncontrolledMonth;
  const [direction, setDirection] = useState<1 | -1>(1);
  const [focusedDate, setFocusedDate] = useState<Date>(() =>
    startOfDay(value ?? new Date()),
  );

  const gridViewportRef = useRef<HTMLDivElement>(null);
  const incomingGridRef = useRef<HTMLDivElement>(null);
  const [gridHeight, setGridHeight] = useState<number | undefined>(undefined);

  const minDay = useMemo(
    () => (minDate ? startOfDay(minDate) : undefined),
    [minDate],
  );
  const maxDay = useMemo(
    () => (maxDate ? startOfDay(maxDate) : undefined),
    [maxDate],
  );

  const isDisabled = useCallback(
    (d: Date): boolean => {
      const day = startOfDay(d);
      if (minDay && day.getTime() < minDay.getTime()) return true;
      if (maxDay && day.getTime() > maxDay.getTime()) return true;
      if (disabledDates && disabledDates(day)) return true;
      return false;
    },
    [minDay, maxDay, disabledDates],
  );

  const canGoPrev = useMemo(() => {
    if (!minDay) return true;
    const prevLastDay = new Date(
      activeMonth.getFullYear(),
      activeMonth.getMonth(),
      0,
    );
    return prevLastDay.getTime() >= minDay.getTime();
  }, [activeMonth, minDay]);

  const canGoNext = useMemo(() => {
    if (!maxDay) return true;
    const nextFirstDay = addMonths(activeMonth, 1);
    return nextFirstDay.getTime() <= maxDay.getTime();
  }, [activeMonth, maxDay]);

  const navigateMonth = useCallback(
    (next: Date) => {
      const target = startOfMonth(next);
      const dir: 1 | -1 = target.getTime() >= activeMonth.getTime() ? 1 : -1;
      setDirection(dir);
      if (!controlledMonth) setUncontrolledMonth(target);
      onMonthChange?.(target);
    },
    [activeMonth, controlledMonth, onMonthChange],
  );

  const rows = useMemo(
    () => buildMonthRows(activeMonth, weekStartsOn),
    [activeMonth, weekStartsOn],
  );

  // Measure incoming month height smoothly across 4/5/6-row months
  useLayoutEffect(() => {
    const el = incomingGridRef.current;
    if (!el) return;
    setGridHeight(el.offsetHeight);

    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => {
      if (incomingGridRef.current) {
        setGridHeight(incomingGridRef.current.offsetHeight);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [rows]);

  const weekdayLabels = useMemo(() => {
    const fmt = new Intl.DateTimeFormat(locale, { weekday: "short" });
    // Jan 4, 2026 is a Sunday
    const baseSun = new Date(2026, 0, 4);
    const out: string[] = [];
    for (let i = 0; i < 7; i++) {
      const d = addDays(baseSun, (weekStartsOn + i) % 7);
      out.push(fmt.format(d).slice(0, 2));
    }
    return out;
  }, [locale, weekStartsOn]);

  const monthName = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, { month: "long" }).format(activeMonth),
    [locale, activeMonth],
  );
  const yearStr = String(activeMonth.getFullYear());

  const fullDateFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      }),
    [locale],
  );

  const handleTodayClick = () => {
    const t = today ?? startOfDay(new Date());
    navigateMonth(t);
    setFocusedDate(t);
    if (!isDisabled(t)) {
      onChange?.(t);
    }
  };

  const pendingFocus = useRef<string | null>(null);
  useLayoutEffect(() => {
    const key = pendingFocus.current;
    if (!key) return;
    pendingFocus.current = null;
    // The outgoing grid may still contain a copy of the same date.
    const grid = gridViewportRef.current?.querySelector(
      `[data-month="${monthKey(activeMonth)}"]`,
    );
    grid?.querySelector<HTMLButtonElement>(`button[data-date="${key}"]`)?.focus({
      preventScroll: true,
    });
  }, [focusedDate, activeMonth]);

  const focusDay = useCallback(
    (target: Date) => {
      const d = startOfDay(target);
      if (
        d.getFullYear() !== activeMonth.getFullYear() ||
        d.getMonth() !== activeMonth.getMonth()
      ) {
        navigateMonth(d);
      }
      pendingFocus.current = dateKey(d);
      setFocusedDate(d);
    },
    [activeMonth, navigateMonth],
  );

  const moveByDays = useCallback(
    (from: Date, delta: number) => {
      const step = delta >= 0 ? 1 : -1;
      let candidate = addDays(from, delta);
      let guard = 0;
      while (isDisabled(candidate) && guard < 45) {
        candidate = addDays(candidate, step);
        guard++;
      }
      if (!isDisabled(candidate)) {
        focusDay(candidate);
      }
    },
    [isDisabled, focusDay],
  );

  const handleCellKeyDown = (
    e: KeyboardEvent<HTMLButtonElement>,
    cellDate: Date,
  ) => {
    if (e.defaultPrevented || e.nativeEvent.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      e.stopPropagation();
      moveByDays(cellDate, 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      e.stopPropagation();
      moveByDays(cellDate, -1);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      e.stopPropagation();
      moveByDays(cellDate, 7);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      e.stopPropagation();
      moveByDays(cellDate, -7);
    } else if (e.key === "Home") {
      e.preventDefault();
      e.stopPropagation();
      const offset = (cellDate.getDay() - weekStartsOn + 7) % 7;
      for (let n = -offset; n <= 0; n++) {
        const day = addDays(cellDate, n);
        if (!isDisabled(day)) return focusDay(day);
      }
    } else if (e.key === "End") {
      e.preventDefault();
      e.stopPropagation();
      const offset = 6 - ((cellDate.getDay() - weekStartsOn + 7) % 7);
      for (let n = offset; n >= 0; n--) {
        const day = addDays(cellDate, n);
        if (!isDisabled(day)) return focusDay(day);
      }
    } else if (e.key === "PageUp") {
      e.preventDefault();
      e.stopPropagation();
      const next = e.shiftKey
        ? addMonths(cellDate, -12)
        : addMonths(cellDate, -1);
      focusDay(
        new Date(
          next.getFullYear(),
          next.getMonth(),
          Math.min(cellDate.getDate(), new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate()),
        ),
      );
    } else if (e.key === "PageDown") {
      e.preventDefault();
      e.stopPropagation();
      const next = e.shiftKey
        ? addMonths(cellDate, 12)
        : addMonths(cellDate, 1);
      focusDay(
        new Date(
          next.getFullYear(),
          next.getMonth(),
          Math.min(cellDate.getDate(), new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate()),
        ),
      );
    }
  };

  const mKey = monthKey(activeMonth);
  const rovingTarget = useMemo(() => {
    const allCells = rows.flat().filter((day) => showOutsideDays || day.getMonth() === activeMonth.getMonth());
    const matchFocused = allCells.find(
      (d) => isSameDay(d, focusedDate) && !isDisabled(d),
    );
    if (matchFocused) return matchFocused;
    const matchValue = allCells.find(
      (d) => isSameDay(d, value) && !isDisabled(d),
    );
    if (matchValue) return matchValue;
    const firstInMonth = allCells.find(
      (d) => d.getMonth() === activeMonth.getMonth() && !isDisabled(d),
    );
    return firstInMonth ?? allCells[0];
  }, [rows, focusedDate, value, activeMonth, isDisabled, showOutsideDays]);

  return (
    <section
      aria-label={`${monthName} ${yearStr} calendar`}
      className={[styles.root, className ?? ""].filter(Boolean).join(" ")}
    >
      {/* Live region for screen-reader month announcements */}
      <div className={styles.srOnly} aria-live="polite" aria-atomic="true">
        {monthName} {yearStr}
      </div>

      {/* Header */}
      <header className={styles.header}>
        <div className={styles.titleWrap}>
          <AnimatePresence mode="popLayout" initial={false} custom={direction}>
            <motion.span
              key={mKey}
              className={styles.titleText}
              initial={reduced ? false : { opacity: 0, y: direction * 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: direction * -8 }}
              transition={
                reduced ? INSTANT : { duration: timing.enter, ease: easeOut }
              }
            >
              {monthName} {yearStr}
            </motion.span>
          </AnimatePresence>
        </div>

        <div className={styles.controls}>
          {showToday && (
            <button
              type="button"
              className={styles.todayBtn}
              onClick={handleTodayClick}
            >
              Today
            </button>
          )}
          <button
            type="button"
            className={styles.navBtn}
            aria-label="Previous month"
            aria-disabled={!canGoPrev || undefined}
            disabled={!canGoPrev}
            onClick={() =>
              canGoPrev && navigateMonth(addMonths(activeMonth, -1))
            }
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M9.75 4.25L6 8L9.75 11.75"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <button
            type="button"
            className={styles.navBtn}
            aria-label="Next month"
            aria-disabled={!canGoNext || undefined}
            disabled={!canGoNext}
            onClick={() =>
              canGoNext && navigateMonth(addMonths(activeMonth, 1))
            }
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M6.25 4.25L10 8L6.25 11.75"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </header>

      {/* Weekday Row */}
      <div className={styles.weekdays} aria-hidden="true">
        {weekdayLabels.map((wd, i) => (
          <span key={`${wd}-${i}`} className={styles.weekday}>
            {wd}
          </span>
        ))}
      </div>

      {/* Animated Month Grid Viewport */}
      <div
        ref={gridViewportRef}
        className={styles.gridViewport}
        style={gridHeight ? { height: `${gridHeight}px` } : undefined}
      >
        <AnimatePresence mode="popLayout" initial={false} custom={direction}>
          <motion.div
            key={mKey}
            ref={incomingGridRef}
            data-month={mKey}
            role="grid"
            aria-label={`${monthName} ${yearStr}`}
            className={styles.grid}
            initial={reduced ? false : { opacity: 0, x: direction * 26 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduced ? undefined : { opacity: 0, x: direction * -26 }}
            transition={
              reduced
                ? INSTANT
                : { duration: motionBase.durations.swap, ease: easeOut }
            }
          >
            {rows.map((row, rIdx) => (
              <div key={rIdx} role="row" className={styles.row}>
                {row.map((cellDate) => {
                  const key = dateKey(cellDate);
                  const outside =
                    cellDate.getMonth() !== activeMonth.getMonth();
                  const disabled = isDisabled(cellDate);
                  const selected = isSameDay(cellDate, value);
                  const isTodayCell = isSameDay(cellDate, today);
                  const isTabStop = isSameDay(cellDate, rovingTarget);

                  if (outside && !showOutsideDays) {
                    return (
                      <div
                        key={key}
                        role="gridcell"
                        className={styles.cellEmpty}
                      />
                    );
                  }

                  return (
                    <div
                      key={key}
                      role="gridcell"
                      aria-selected={selected}
                      className={styles.cell}
                    >
                      <button
                        data-date={key}
                        type="button"
                        tabIndex={isTabStop ? 0 : -1}
                        disabled={disabled}
                        aria-label={fullDateFormatter.format(cellDate)}
                        aria-pressed={selected}
                        aria-current={isTodayCell ? "date" : undefined}
                        className={[
                          styles.dayBtn,
                          outside ? styles.outside : "",
                          selected ? styles.selected : "",
                          isTodayCell ? styles.today : "",
                        ]
                          .filter(Boolean)
                          .join(" ")}
                        onClick={() => {
                          if (disabled) return;
                          setFocusedDate(cellDate);
                          if (outside) navigateMonth(cellDate);
                          onChange?.(cellDate);
                        }}
                        onKeyDown={(e) => handleCellKeyDown(e, cellDate)}
                      >
                        {selected && (
                          <motion.span
                            layoutId={reduced ? undefined : `cal-sel-${mKey}`}
                            aria-hidden="true"
                            className={styles.selectedBg}
                            transition={reduced ? INSTANT : presets.morph}
                          />
                        )}
                        <span className={styles.dayNum}>
                          {cellDate.getDate()}
                        </span>
                        {isTodayCell && (
                          <span
                            className={styles.todayDot}
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
