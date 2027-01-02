"use client";
import * as motionBase from "../../motion";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "../../use-reduced-motion";
import { presets as motionPresets } from "../../motion";
import "../foundation.css";
import styles from "./date-range-picker.module.css";

export interface DateRange {
  start: Date;
  end: Date;
}

export interface DateRangePreset {
  label: string;
  range: (today: Date) => DateRange;
}

export interface DateRangePickerProps {
  /** Controlled selected range (inclusive). Pass null for empty. */
  value?: DateRange | null;
  /** Uncontrolled initial range. */
  defaultValue?: DateRange | null;
  /** Fired when the user clicks Apply. */
  onChange?: (range: DateRange) => void;
  /** Accessible name for trigger and dialog. */
  label?: string;
  /** Trigger text when no range is selected. */
  placeholder?: string;
  /** Shortcut presets list. */
  presets?: DateRangePreset[];
  /** Earliest selectable day (inclusive). */
  minDate?: Date;
  /** Latest selectable day (inclusive). */
  maxDate?: Date;
  /** First day of week: 0 = Sunday, 1 = Monday. */
  weekStartsOn?: 0 | 1;
  /** Formatting locale. */
  locale?: string;
  /** Force 1 or 2 months, or "auto" (2 months when width >= 712px). */
  months?: "auto" | 1 | 2;
  /** Optional bounding element for clamping popover position. */
  boundary?: () => HTMLElement | null;
  /** Extra CSS class on root element. */
  className?: string;
}

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function addDays(d: Date, delta: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + delta);
}

function addMonths(d: Date, delta: number): Date {
  return new Date(d.getFullYear(), d.getMonth() + delta, 1);
}

function isSameDay(a?: Date | null, b?: Date | null): boolean {
  if (!a || !b) return false;
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function dayCount(range: DateRange): number {
  const s = startOfDay(range.start).getTime();
  const e = startOfDay(range.end).getTime();
  return Math.round(Math.abs(e - s) / 86_400_000) + 1;
}

function normalizeRange(a: Date, b: Date): DateRange {
  const sa = startOfDay(a);
  const sb = startOfDay(b);
  return sa.getTime() <= sb.getTime()
    ? { start: sa, end: sb }
    : { start: sb, end: sa };
}

function formatRangeText(range: DateRange, locale: string): string {
  const sameYear = range.start.getFullYear() === range.end.getFullYear();
  const sameMonth = sameYear && range.start.getMonth() === range.end.getMonth();
  const fullFmt = new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  if (isSameDay(range.start, range.end)) {
    return fullFmt.format(range.start);
  }
  if (sameMonth) {
    const mFmt = new Intl.DateTimeFormat(locale, { month: "short" });
    return `${mFmt.format(range.start)} ${range.start.getDate()} – ${range.end.getDate()}, ${range.end.getFullYear()}`;
  }
  if (sameYear) {
    const mdFmt = new Intl.DateTimeFormat(locale, {
      month: "short",
      day: "numeric",
    });
    return `${mdFmt.format(range.start)} – ${fullFmt.format(range.end)}`;
  }
  return `${fullFmt.format(range.start)} – ${fullFmt.format(range.end)}`;
}

export const defaultDateRangePresets: DateRangePreset[] = [
  { label: "Today", range: (t) => ({ start: t, end: t }) },
  {
    label: "Yesterday",
    range: (t) => {
      const y = addDays(t, -1);
      return { start: y, end: y };
    },
  },
  { label: "Last 7 days", range: (t) => ({ start: addDays(t, -6), end: t }) },
  { label: "Last 30 days", range: (t) => ({ start: addDays(t, -29), end: t }) },
  {
    label: "This month",
    range: (t) => ({
      start: new Date(t.getFullYear(), t.getMonth(), 1),
      end: t,
    }),
  },
  {
    label: "Last month",
    range: (t) => ({
      start: new Date(t.getFullYear(), t.getMonth() - 1, 1),
      end: new Date(t.getFullYear(), t.getMonth(), 0),
    }),
  },
  {
    label: "This quarter",
    range: (t) => {
      const qMonth = Math.floor(t.getMonth() / 3) * 3;
      return { start: new Date(t.getFullYear(), qMonth, 1), end: t };
    },
  },
  {
    label: "Year to date",
    range: (t) => ({ start: new Date(t.getFullYear(), 0, 1), end: t }),
  },
];

/**
 * Returns the visitor's local date (undefined during SSR/hydration),
 * updating automatically at local midnight and when the tab becomes visible.
 */
export function useToday(): Date | undefined {
  const [today, setToday] = React.useState<Date | undefined>(undefined);

  React.useEffect(() => {
    const sync = () => setToday(startOfDay(new Date()));
    sync();

    const scheduleMidnight = () => {
      const now = new Date();
      const next = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + 1,
        0,
        0,
        1,
      );
      return window.setTimeout(
        () => {
          sync();
          timerId = scheduleMidnight();
        },
        Math.max(1000, next.getTime() - now.getTime()),
      );
    };

    let timerId = scheduleMidnight();
    const onVis = () => {
      if (document.visibilityState === "visible") sync();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.clearTimeout(timerId);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return today;
}

function buildWeeks(monthDate: Date, weekStartsOn: 0 | 1): Date[][] {
  const first = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
  const offset = (first.getDay() - weekStartsOn + 7) % 7;
  const gridStart = new Date(first.getFullYear(), first.getMonth(), 1 - offset);
  const weeks: Date[][] = [];
  for (let w = 0; w < 6; w++) {
    const row: Date[] = [];
    for (let d = 0; d < 7; d++) {
      row.push(addDays(gridStart, w * 7 + d));
    }
    weeks.push(row);
  }
  return weeks;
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

function ChevronDown({ open }: { open: boolean }) {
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

export function DateRangePicker({
  value,
  defaultValue = null,
  onChange,
  label = "Date range",
  placeholder = "Select dates",
  presets = defaultDateRangePresets,
  minDate,
  maxDate,
  weekStartsOn = 0,
  locale = "en-US",
  months = "auto",
  boundary,
  className,
}: DateRangePickerProps) {
  const reduced = useReducedMotion();
  const today = useToday() ?? startOfDay(new Date());
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = React.useState<DateRange | null>(
    defaultValue,
  );
  const committed = isControlled ? value : internalValue;

  const [open, setOpen] = React.useState(false);
  const [draftStart, setDraftStart] = React.useState<Date | null>(
    committed?.start ?? null,
  );
  const [draftEnd, setDraftEnd] = React.useState<Date | null>(
    committed?.end ?? null,
  );
  const [hovered, setHovered] = React.useState<Date | null>(null);
  const [isDual, setIsDual] = React.useState<boolean>(months === 2);
  const [baseMonth, setBaseMonth] = React.useState<Date>(() => {
    const anchor = committed?.end ?? today;
    return new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  });

  const rootRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const panel = React.useRef<HTMLDivElement>(null);
  React.useLayoutEffect(() => {
    if (!open) return;
    const trigger = rootRef.current;
    const popup = panel.current;
    if (!trigger || !popup) return;
    function place() {
      if (!trigger || !popup) return;
      const anchor = trigger.getBoundingClientRect();
      const bounds = boundary?.()?.getBoundingClientRect();
      const left = Math.max(0, bounds?.left ?? 0) + 12;
      const right =
        Math.min(
          document.documentElement.clientWidth,
          bounds?.right ?? innerWidth,
        ) - 12;
      popup.style.maxWidth = Math.max(0, right - left) + "px";
      const ideal = anchor.left + (anchor.width - popup.offsetWidth) / 2;
      popup.style.left =
        Math.max(left, Math.min(ideal, right - popup.offsetWidth)) -
        anchor.left +
        "px";
      const above =
        anchor.top > innerHeight - anchor.bottom &&
        anchor.bottom + popup.offsetHeight > innerHeight - 12;
      popup.style.top =
        (above
          ? Math.max(12 - anchor.top, -popup.offsetHeight - 6)
          : anchor.height + 6) + "px";
      popup.style.maxHeight =
        Math.max(0, (above ? anchor.top : innerHeight - anchor.bottom) - 18) +
        "px";
    }
    place();
    const observer = new ResizeObserver(place);
    observer.observe(trigger);
    observer.observe(popup);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open, boundary, isDual]);

  React.useEffect(() => {
    const updateLayout = () => {
      if (months === 1) {
        setIsDual(false);
        return;
      }
      if (months === 2) {
        setIsDual(true);
        return;
      }
      const boundEl = boundary?.();
      const avail =
        Math.min(window.innerWidth, boundEl?.clientWidth ?? Infinity) - 24;
      setIsDual(avail >= 712);
    };
    updateLayout();
    window.addEventListener("resize", updateLayout);
    return () => window.removeEventListener("resize", updateLayout);
  }, [months, boundary]);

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
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("focusin", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("focusin", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const isDisabled = React.useCallback(
    (day: Date) => {
      const d = startOfDay(day);
      if (minDate && d < startOfDay(minDate)) return true;
      if (maxDate && d > startOfDay(maxDate)) return true;
      return false;
    },
    [minDate, maxDate],
  );

  const [cursor, setCursor] = React.useState<Date | null>(null);
  const pendingDay = React.useRef<number | null>(null);
  React.useLayoutEffect(() => {
    if (!open || pendingDay.current === null) return;
    panel.current
      ?.querySelector<HTMLButtonElement>(
        `button[data-day="${pendingDay.current}"]:enabled`,
      )
      ?.focus();
    pendingDay.current = null;
  }, [open, baseMonth, cursor]);

  const boundDay = (day: Date) => {
    if (minDate && day < startOfDay(minDate)) return startOfDay(minDate);
    if (maxDate && day > startOfDay(maxDate)) return startOfDay(maxDate);
    return day;
  };
  const navigateDay = (event: React.KeyboardEvent, day: Date) => {
    if (event.defaultPrevented || event.nativeEvent.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;
    const offset = (day.getDay() - weekStartsOn + 7) % 7;
    const steps: Record<string, number> = {
      ArrowRight: 1,
      ArrowLeft: -1,
      ArrowUp: -7,
      ArrowDown: 7,
      Home: -offset,
      End: 6 - offset,
    };
    let target: Date;
    if (event.key === "PageUp" || event.key === "PageDown") {
      const month = addMonths(
        day,
        (event.key === "PageUp" ? -1 : 1) * (event.shiftKey ? 12 : 1),
      );
      target = addDays(
        month,
        Math.min(day.getDate(), addDays(addMonths(month, 1), -1).getDate()) - 1,
      );
    } else if (Object.hasOwn(steps, event.key)) {
      target = addDays(day, steps[event.key]);
    } else return;
    event.preventDefault();
    event.stopPropagation();
    target = boundDay(target);
    if (isSameDay(target, day)) return;
    pendingDay.current = target.getTime();
    setCursor(target);
    if (target < baseMonth) setBaseMonth(addMonths(target, 0));
    else if (target >= addMonths(baseMonth, isDual ? 2 : 1))
      setBaseMonth(addMonths(target, isDual ? -1 : 0));
    if (draftStart && !draftEnd) setHovered(target);
  };
  const openPopover = () => {
    setDraftStart(committed?.start ?? null);
    setDraftEnd(committed?.end ?? null);
    setHovered(null);
    const anchor = boundDay(committed?.end ?? today);
    setCursor(anchor);
    setBaseMonth(
      isDual
        ? new Date(anchor.getFullYear(), anchor.getMonth() - 1, 1)
        : new Date(anchor.getFullYear(), anchor.getMonth(), 1),
    );
    setOpen(true);
  };

  const previewRange: DateRange | null = React.useMemo(() => {
    if (draftStart && draftEnd) return normalizeRange(draftStart, draftEnd);
    if (draftStart && hovered && !isDisabled(hovered)) {
      return normalizeRange(draftStart, hovered);
    }
    return null;
  }, [draftStart, draftEnd, hovered, isDisabled]);

  const handleDayClick = (day: Date) => {
    if (isDisabled(day)) return;
    if (!draftStart || (draftStart && draftEnd)) {
      setDraftStart(day);
      setDraftEnd(null);
    } else {
      const norm = normalizeRange(draftStart, day);
      setDraftStart(norm.start);
      setDraftEnd(norm.end);
    }
  };

  const handlePreset = (preset: DateRangePreset) => {
    const r = preset.range(today);
    const norm = normalizeRange(r.start, r.end);
    setDraftStart(norm.start);
    setDraftEnd(norm.end);
    setHovered(null);
    setBaseMonth(
      isDual
        ? new Date(norm.end.getFullYear(), norm.end.getMonth() - 1, 1)
        : new Date(norm.end.getFullYear(), norm.end.getMonth(), 1),
    );
  };

  const handleApply = () => {
    if (!draftStart || !draftEnd) return;
    const norm = normalizeRange(draftStart, draftEnd);
    if (!isControlled) setInternalValue(norm);
    onChange?.(norm);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleCancel = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const weekdayLabels = React.useMemo(() => {
    const fmt = new Intl.DateTimeFormat(locale, { weekday: "short" });
    return Array.from({ length: 7 }, (_, i) =>
      fmt.format(new Date(2026, 0, 4 + ((i + weekStartsOn) % 7))).slice(0, 2),
    );
  }, [locale, weekStartsOn]);

  const monthFmt = React.useMemo(
    () => new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }),
    [locale],
  );

  const visibleMonths = isDual
    ? [baseMonth, addMonths(baseMonth, 1)]
    : [baseMonth];

  const monthEnd = addMonths(baseMonth, visibleMonths.length);
  const tabDay =
    cursor && cursor >= baseMonth && cursor < monthEnd && !isDisabled(cursor)
      ? cursor
      : boundDay(baseMonth);
  const renderMonth = (monthDate: Date, monthIdx: number) => {
    const weeks = buildWeeks(monthDate, weekStartsOn);
    const mNum = monthDate.getMonth();

    return (
      <div
        key={`${monthDate.getFullYear()}-${mNum}`}
        className={styles.monthPane}
      >
        <div className={styles.monthHeader}>
          {monthIdx === 0 ? (
            <button
              type="button"
              className={styles.navBtn}
              aria-label="Previous month"
              disabled={!!minDate && baseMonth <= startOfDay(minDate)}
              onClick={() => setBaseMonth((prev) => addMonths(prev, -1))}
            >
              <NavChevron dir="prev" />
            </button>
          ) : (
            <span className={styles.navSpacer} />
          )}
          <span className={styles.monthTitle}>
            {monthFmt.format(monthDate)}
          </span>
          {monthIdx === visibleMonths.length - 1 ? (
            <button
              type="button"
              className={styles.navBtn}
              aria-label="Next month"
              disabled={!!maxDate && monthEnd > startOfDay(maxDate)}
              onClick={() => setBaseMonth((prev) => addMonths(prev, 1))}
            >
              <NavChevron dir="next" />
            </button>
          ) : (
            <span className={styles.navSpacer} />
          )}
        </div>

        <div className={styles.weekdays} aria-hidden="true">
          {weekdayLabels.map((w) => (
            <span key={w} className={styles.weekday}>
              {w}
            </span>
          ))}
        </div>

        <div className={styles.weeks} role="group">
          {weeks.map((week, wIdx) => {
            let bandStart = -1;
            let bandEnd = -1;
            if (previewRange) {
              week.forEach((d, cIdx) => {
                if (d.getMonth() !== mNum) return;
                const t = startOfDay(d).getTime();
                if (
                  t >= previewRange.start.getTime() &&
                  t <= previewRange.end.getTime()
                ) {
                  if (bandStart === -1) bandStart = cIdx;
                  bandEnd = cIdx;
                }
              });
            }

            return (
              <div key={wIdx} className={styles.weekRow}>
                {bandStart !== -1 && (
                  <div
                    className={styles.rangeBand}
                    style={{
                      left: `${(bandStart / 7) * 100}%`,
                      width: `${((bandEnd - bandStart + 1) / 7) * 100}%`,
                    }}
                    aria-hidden="true"
                  />
                )}
                {week.map((day) => {
                  const inMonth = day.getMonth() === mNum;
                  const disabled = !inMonth || isDisabled(day);
                  const isStart =
                    inMonth &&
                    (isSameDay(day, previewRange?.start) ||
                      (!previewRange && isSameDay(day, draftStart)));
                  const isEnd = inMonth && isSameDay(day, previewRange?.end);
                  const isEndpoint = isStart || isEnd;
                  const isToday = inMonth && isSameDay(day, today);

                  return (
                    <button
                      key={day.toISOString()}
                      type="button"
                      disabled={disabled}
                      data-day={inMonth ? day.getTime() : undefined}
                      tabIndex={!disabled && isSameDay(day, tabDay) ? 0 : -1}
                      onFocus={() => setCursor(day)}
                      onKeyDown={(e) => navigateDay(e, day)}
                      aria-label={day.toLocaleDateString(locale, {
                        dateStyle: "full",
                      })}
                      aria-pressed={isEndpoint}
                      data-endpoint={isEndpoint ? "true" : "false"}
                      data-today={isToday ? "true" : "false"}
                      aria-current={isToday ? "date" : undefined}
                      className={styles.dayBtn}
                      onMouseEnter={() => {
                        if (!disabled && draftStart && !draftEnd)
                          setHovered(day);
                      }}
                      onClick={() => handleDayClick(day)}
                    >
                      <span>{inMonth ? day.getDate() : ""}</span>
                      {isToday && (
                        <span className={styles.todayDot} aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div
      ref={rootRef}
      className={[styles.root, className ?? ""].filter(Boolean).join(" ")}
    >
      <button
        ref={triggerRef}
        type="button"
        className={styles.trigger}
        aria-label={
          label +
          ": " +
          (committed ? formatRangeText(committed, locale) : placeholder)
        }
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => (open ? handleCancel() : openPopover())}
      >
        <span className={styles.triggerIcon}>
          <CalendarGlyph />
        </span>
        <span
          className={
            committed ? styles.triggerValue : styles.triggerPlaceholder
          }
        >
          {committed ? formatRangeText(committed, locale) : placeholder}
        </span>
        <ChevronDown open={open} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="false"
            aria-label={label}
            className={[
              styles.popover,
              isDual ? styles.popoverDual : styles.popoverSingle,
            ].join(" ")}
            initial={
              reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: -6 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -4 }}
            transition={
              reduced
                ? { duration: motionBase.durations.instant }
                : motionPresets.snappy
            }
          >
            <div className={isDual ? styles.bodyDual : styles.bodySingle}>
              <div
                className={isDual ? styles.presetsRail : styles.presetsStrip}
                role="listbox"
                aria-label="Date presets"
              >
                {presets.map((p) => {
                  const pr = p.range(today);
                  const active =
                    Boolean(draftStart && draftEnd) &&
                    isSameDay(draftStart, pr.start) &&
                    isSameDay(draftEnd, pr.end);
                  return (
                    <button
                      key={p.label}
                      type="button"
                      role="option"
                      aria-selected={active}
                      data-active={active ? "true" : "false"}
                      className={styles.presetBtn}
                      onClick={() => handlePreset(p)}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>

              <div className={styles.calendarsArea}>
                <div
                  className={isDual ? styles.monthsDual : styles.monthsSingle}
                >
                  {visibleMonths.map((m, idx) => renderMonth(m, idx))}
                </div>

                <div className={styles.footer}>
                  <div className={styles.footerSummary}>
                    {previewRange ? (
                      <>
                        <span className={styles.summaryRange}>
                          {formatRangeText(previewRange, locale)}
                        </span>
                        <span className={styles.summaryMeta}>
                          {dayCount(previewRange)}{" "}
                          {dayCount(previewRange) === 1 ? "day" : "days"}
                        </span>
                      </>
                    ) : draftStart ? (
                      <>
                        <span className={styles.summaryRange}>
                          {new Intl.DateTimeFormat(locale, {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          }).format(draftStart)}
                        </span>
                        <span className={styles.summaryMeta}>
                          Pick an end date
                        </span>
                      </>
                    ) : (
                      <span className={styles.summaryMeta}>
                        Pick a start date
                      </span>
                    )}
                  </div>

                  <div className={styles.footerActions}>
                    <button
                      type="button"
                      className={styles.cancelBtn}
                      onClick={handleCancel}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      className={styles.applyBtn}
                      disabled={!draftStart || !draftEnd}
                      onClick={handleApply}
                    >
                      Apply
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
