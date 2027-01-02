"use client";

import {
  forwardRef,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { motion, useInView } from "motion/react";
import { useReducedMotion } from "../../use-reduced-motion";
import { durations, timing, presets } from "../../motion";
import "../foundation.css";
import styles from "./activity-heatmap.module.css";

export type HeatmapLevel = 0 | 1 | 2 | 3 | 4;

export type HeatmapDay = {
  /** ISO date string (YYYY-MM-DD) */
  date: string;
  /** Daily numeric count */
  count: number;
};

export type ActivityHeatmapProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  "onSelect" | "translate"
> & {
  /** Chronological array of daily entries */
  days: readonly HeatmapDay[];
  /** Accessible grid label (e.g. "Contributions in 2026") */
  label: string;
  /** Period suffix displayed in summary (e.g. "2026") */
  period: string;
  /** Singular/plural noun for counts */
  unit?: { one: string; other: string };
  /** Upper bounds for levels 1..3; defaults to quartiles of max count */
  thresholds?: [number, number, number];
  /** First row weekday: 0 = Sunday, 1 = Monday */
  weekStartsOn?: 0 | 1;
  /** Controlled selected ISO date (YYYY-MM-DD) */
  selectedDate?: string | null;
  /** Triggered when a day is clicked or activated via Enter/Space */
  onSelectDate?: (date: string) => void;
  /** Top-right slot (e.g. year segmented switcher) */
  actions?: ReactNode;
  /** Bottom detail bar slot rendered below the hairline divider */
  footer?: ReactNode;
  /** Cell size in px (9..15 recommended) */
  cellSize?: number;
  /** Cell corner radius in px */
  cellRadius?: number;
  /** Show month labels above columns */
  showMonths?: boolean;
  /** Show weekday labels along the left axis */
  showWeekdays?: boolean;
  /** Show interactive Less-More intensity legend */
  showLegend?: boolean;
  /** Locale for numbers and formatted dates */
  locale?: string;
  translate?: (message: string) => string;
};

function resolveLevel(
  count: number,
  bounds: [number, number, number],
): HeatmapLevel {
  if (count <= 0) return 0;
  if (count <= bounds[0]) return 1;
  if (count <= bounds[1]) return 2;
  if (count <= bounds[2]) return 3;
  return 4;
}

const DAY = 86400000;
const iso = (stamp: number) => new Date(stamp).toISOString().slice(0, 10);
const identity = (text: string) => text;

// Normalize calendar days before laying out the seven rows. UTC avoids DST gaps.
function calendar(
  days: readonly HeatmapDay[],
  week: number,
  locale: string,
  thresholds?: [number, number, number],
) {
  const values = new Map<number, number>();
  let first = Infinity,
    last = -Infinity,
    peak = 0,
    total = 0;
  for (const { date, count } of days) {
    const stamp = Date.parse(date + "T00:00:00Z");
    if (
      !Number.isFinite(stamp) ||
      iso(stamp) !== date ||
      !Number.isSafeInteger(count) ||
      count < 0
    )
      continue;
    values.set(stamp, count);
    first = Math.min(first, stamp);
    last = Math.max(last, stamp);
  }
  for (const count of values.values()) {
    total += count;
    peak = Math.max(peak, count);
  }
  const bounds =
    thresholds ??
    ([
      Math.max(1, Math.ceil(peak / 4)),
      Math.max(2, Math.ceil(peak / 2)),
      Math.max(3, Math.ceil(peak * 0.75)),
    ] as [number, number, number]);
  const length = values.size ? (last - first) / DAY + 1 : 0;
  const offset = length ? (new Date(first).getUTCDay() + 7 - week) % 7 : 0;
  const format = new Intl.DateTimeFormat(locale, {
    dateStyle: "full",
    timeZone: "UTC",
  });
  const month = new Intl.DateTimeFormat(locale, {
    month: "short",
    timeZone: "UTC",
  });
  const dow = new Intl.DateTimeFormat(locale, {
    weekday: "short",
    timeZone: "UTC",
  });
  const labels = Array.from({ length: 7 }, (_, r) =>
    dow.format(Date.UTC(2023, 0, 1 + week + r)),
  );
  const weeks = Math.ceil((length + offset) / 7);
  const months = new Map<number, string>();
  const counts = [0, 0, 0, 0, 0];
  let previous = -4;
  const cells = Array.from({ length }, (_, i) => {
    const stamp = first + i * DAY,
      count = values.get(stamp) ?? 0,
      level = resolveLevel(count, bounds);
    counts[level]++;
    const col = Math.floor((i + offset) / 7);
    if (
      (!i || new Date(stamp).getUTCDate() === 1) &&
      col - previous >= 3 &&
      col < weeks - 1
    ) {
      months.set(col, month.format(stamp));
      previous = col;
    }
    return {
      date: iso(stamp),
      count,
      level,
      caption: format.format(stamp),
      col,
      row: (i + offset) % 7,
    };
  });
  return { cells, total, bounds, counts, weeks, offset, months, labels };
}

function Total({ value, locale }: { value: number; locale: string }) {
  const reduced = useReducedMotion();
  const [shown, set] = useState(value);
  const current = useRef(value);
  useEffect(() => {
    const start = current.current;
    if (reduced || start === value) {
      current.current = value;
      set(value);
      return;
    }
    const begin = performance.now();
    let frame = 0;
    function update(now: number) {
      const u = Math.min(
        1,
        Math.max(0, (now - begin) / (timing.unfold * 1000)),
      );
      current.current = Math.round(
        start + (value - start) * (1 - (1 - u) ** 3),
      );
      set(current.current);
      if (u < 1) frame = requestAnimationFrame(update);
    }
    frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, [value, reduced]);
  return <b aria-hidden>{shown.toLocaleString(locale)}</b>;
}

export const ActivityHeatmap = forwardRef<HTMLDivElement, ActivityHeatmapProps>(
  function ActivityHeatmap(
    {
      days,
      label,
      period,
      unit,
      thresholds,
      weekStartsOn = 0,
      selectedDate,
      onSelectDate,
      actions,
      footer,
      cellSize,
      cellRadius = 2,
      showMonths = true,
      showWeekdays = true,
      showLegend = true,
      locale = "en-US",
      translate: t = identity,
      className = "",
      style,
      ...attrs
    },
    ref,
  ) {
    const reduced = useReducedMotion();
    const scroll = useRef<HTMLDivElement>(null);
    const grid = useRef<HTMLDivElement>(null);
    const header = useRef<HTMLDivElement>(null);
    const visible = useInView(header, { once: true });
    const id = useId();
    const model = useMemo(
      () => calendar(days, weekStartsOn, locale, thresholds),
      [days, weekStartsOn, locale, thresholds],
    );
    const { cells, total, bounds, counts, weeks, months, labels, offset } =
      model;
    const [picked, pick] = useState<string | null>(null);
    const chosen = selectedDate === undefined ? picked : selectedDate;
    const [locked, lock] = useState<number | null>(null);
    const [hover, preview] = useState<number | null>(null);
    const filter = showLegend ? (hover ?? locked) : null;
    const [cursor, focus] = useState<string>();
    const [hint, hintAt] = useState<{
      index: number;
      x: number;
      y: number;
    } | null>(null);
    const timer = useRef<number>(undefined);
    const [size, resize] = useState(9);
    const [legend, setLegend] = useState(0);
    const tip = hint && cells[hint.index];
    const start = cells[0]?.date,
      end = cells.at(-1)?.date;
    const selection = cells.findIndex((cell) => cell.date === chosen);
    const [sweep, setSweep] = useState({ start, backwards: false });
    if (sweep.start !== start) {
      setSweep({
        start,
        backwards: Boolean(start && sweep.start && start < sweep.start),
      });
    }
    const current = cells.findIndex((c) => c.date === (cursor ?? chosen));
    const tab = current < 0 ? cells.length - 1 : current;
    const words = unit ?? { one: t("contribution"), other: t("contributions") };
    const number = (n: number) => n.toLocaleString(locale);
    const noun = (n: number) => (n === 1 ? words.one : words.other);
    const amount = (n: number) => number(n) + " " + noun(n);
    const summary = amount(total) + " " + t("in") + " " + period;
    const levelName = (i: number) =>
      i === 0
        ? amount(0)
        : i === 4
          ? number(bounds[2] + 1) + "+ " + words.other
          : number(i === 1 ? 1 : bounds[i - 2] + 1) +
            "–" +
            amount(bounds[i - 1]);
    useEffect(() => {
      const node = scroll.current;
      if (!node) return;
      hintAt(null);
      focus(undefined);
      const observer = new ResizeObserver(() => {
        resize(
          Math.max(
            9,
            Math.min(
              15,
              cellSize ??
                Math.floor((node.clientWidth + 3) / Math.max(1, weeks)) - 3,
            ),
          ),
        );
        node.scrollLeft = node.scrollWidth;
        hintAt(null);
      });
      observer.observe(node);
      return () => {
        observer.disconnect();
        window.clearTimeout(timer.current);
      };
    }, [period, start, end, weeks, cellSize]);
    function hide(delay = 0) {
      window.clearTimeout(timer.current);
      if (delay) timer.current = window.setTimeout(() => hintAt(null), delay);
      else hintAt(null);
    }
    function show(index: number, el: HTMLElement) {
      window.clearTimeout(timer.current);
      const parent = scroll.current!.parentElement!.getBoundingClientRect();
      const box = el.getBoundingClientRect();
      hintAt({
        index,
        x: box.left - parent.left + box.width / 2,
        y: box.top - parent.top,
      });
    }
    function key(e: KeyboardEvent<HTMLButtonElement>, i: number) {
      if (e.defaultPrevented || e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.key === "Escape") {
        if (!hint) return;
        e.preventDefault();
        e.stopPropagation();
        hide();
        return;
      }
      const moves: Record<string, number> = {
        ArrowUp: i - 1,
        ArrowDown: i + 1,
        ArrowLeft: i - 7,
        ArrowRight: i + 7,
        Home: 0,
        End: cells.length - 1,
      };
      if (!Object.hasOwn(moves, e.key)) return;
      e.preventDefault();
      e.stopPropagation();
      const next = Math.max(0, Math.min(cells.length - 1, moves[e.key]));
      const target = grid.current?.querySelector<HTMLButtonElement>(
        '[data-day="' + next + '"]',
      );
      if (target) {
        const viewport = scroll.current;
        if (viewport) {
          const bounds = viewport.getBoundingClientRect();
          const cell = target.getBoundingClientRect();
          if (cell.left < bounds.left) viewport.scrollLeft += cell.left - bounds.left;
          else if (cell.right > bounds.right) viewport.scrollLeft += cell.right - bounds.right;
        }
        target.focus({ preventScroll: true });
        show(next, target);
      }
    }
    const title = tip ? amount(tip.count) + ", " + tip.caption : "";
    return (
      <div
        {...attrs}
        ref={ref}
        className={"ms-format " + styles.card + " " + className}
        style={
          {
            ...style,
            "--cell": size + "px",
            "--round": cellRadius + "px",
            "--cols": Math.max(1, weeks),
          } as CSSProperties
        }
      >
        <div ref={header} className={styles.header}>
          <div role="status" aria-label={summary}>
            <Total value={total} locale={locale} /> {noun(total)}{" "}
            <span className={styles.period}>
              {t("in")} {period}
            </span>
          </div>
          {actions}
        </div>
        {!cells.length ? (
          <div role="status">{t("No activity data")}</div>
        ) : (
          <>
            <div className={styles.plot}>
              {showWeekdays && (
                <div aria-hidden className={styles.axis}>
                  {labels.map((day, i) => (
                    <span key={i}>{i % 2 ? day : ""}</span>
                  ))}
                </div>
              )}
              <div
                className={styles.scroll}
                ref={scroll}
                onScroll={(e) => {
                  const el = document.activeElement;
                  if (el instanceof HTMLButtonElement && grid.current?.contains(el) && hint) {
                    const bounds = e.currentTarget.getBoundingClientRect();
                    const cell = el.getBoundingClientRect();
                    if (cell.left >= bounds.left && cell.right <= bounds.right) {
                      show(Number(el.dataset.day), el);
                      return;
                    }
                  }
                  hide();
                }}
              >
                {showMonths && (
                  <div aria-hidden className={styles.months}>
                    {Array.from(months, ([col, name]) => (
                      <span key={col} style={{ gridColumn: col + 1 }}>
                        {name}
                      </span>
                    ))}
                  </div>
                )}
                <div
                  role="grid"
                  aria-label={label}
                  aria-describedby={id}
                  className={styles.grid}
                  ref={grid}
                  data-ready={visible || reduced}
                  data-picked={selection >= 0}
                  style={
                    selection < 0
                      ? undefined
                      : ({
                          "--pick-x": Math.floor((selection + offset) / 7),
                          "--pick-y": (selection + offset) % 7,
                        } as CSSProperties)
                  }
                >
                  {labels.map((_, row) => (
                    <div key={row} role="row" className={styles.row}>
                      {Array.from({ length: weeks }, (_, col) => {
                        const i = col * 7 + row - offset,
                          d = cells[i];
                        if (!d) return null;
                        const selected = chosen === d.date;
                        return (
                          <button
                            key={col}
                            type="button"
                            role="gridcell"
                            aria-colindex={col + 1}
                            aria-selected={selected}
                            data-day={i}
                            data-date={d.date}
                            data-level={d.level}
                            data-muted={
                              filter !== null && filter !== d.level && !selected
                            }
                            aria-label={amount(d.count) + ", " + d.caption}
                            className={styles.cell}
                            tabIndex={i === tab ? 0 : -1}
                            style={{
                              gridColumn: col + 1,
                              transitionDelay: reduced
                                ? "0s"
                                : (timing.unfold *
                                    (sweep.backwards
                                      ? weeks + 5 - col - row
                                      : col + row)) /
                                    (weeks + 5) +
                                  "s, 0s, 0s",
                            }}
                            onKeyDown={(e) => key(e, i)}
                            onFocus={(e) => {
                              focus(d.date);
                              show(i, e.currentTarget);
                            }}
                            onBlur={() => hide()}
                            onPointerEnter={(e) => {
                              if (e.pointerType !== "touch")
                                show(i, e.currentTarget);
                            }}
                            onPointerLeave={(e) => {
                              if (e.pointerType !== "touch")
                                hide(durations.instant * 1000);
                            }}
                            onClick={(e) => {
                              focus(d.date);
                              if (selectedDate === undefined) pick(d.date);
                              onSelectDate?.(d.date);
                              show(i, e.currentTarget);
                              if (e.detail) hide(2400);
                            }}
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
              {tip && hint && (
                <motion.div
                  role="tooltip"
                  aria-hidden
                  className={styles.tip}
                  style={{
                    left:
                      "clamp(min(50%, 92px), " +
                      hint.x +
                      "px, max(50%, 100% - 92px))",
                    top: hint.y,
                  }}
                  initial={false}
                  animate={{ opacity: 1 }}
                >
                  <motion.div
                    key={tip.date}
                    initial={reduced ? false : { opacity: 0, y: 3 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={presets.snappy}
                  >
                    <b>{amount(tip.count)}</b>
                    <div>{tip.caption}</div>
                  </motion.div>
                </motion.div>
              )}
            </div>
            <span id={id} className={styles.sr}>
              {t("Daily activity from low to high")}:{" "}
              {[0, 1, 2, 3, 4].map(levelName).join(", ")}
            </span>
            <span aria-live="polite" className={styles.sr}>
              {title}
            </span>
            {showLegend && (
              <div className={styles.legend}>
                <span role="status">
                  {filter !== null &&
                    number(counts[filter]) +
                      " " +
                      t(counts[filter] === 1 ? "day" : "days")}
                </span>
                {t("Less")}
                <div
                  role="group"
                  aria-label={t("Highlight days")}
                  className={styles.keys}
                >
                  {counts.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      tabIndex={i === legend ? 0 : -1}
                      aria-label={t("Highlight days with") + " " + levelName(i)}
                      aria-pressed={locked === i}
                      onPointerEnter={(e) => {
                        if (e.pointerType !== "touch") preview(i);
                      }}
                      onPointerLeave={() => preview(null)}
                      onFocus={() => setLegend(i)}
                      onClick={() => {
                        lock(locked === i ? null : i);
                        preview(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Escape") {
                          lock(null);
                          preview(null);
                          return;
                        }
                        const move: Record<string, number> = {
                          Home: 0,
                          End: 4,
                          ArrowLeft: i - 1,
                          ArrowRight: i + 1,
                        };
                        if (Object.hasOwn(move, e.key)) {
                          e.preventDefault();
                          e.currentTarget
                            .parentElement!.querySelectorAll("button")
                            [Math.max(0, Math.min(4, move[e.key]))].focus();
                        }
                      }}
                    >
                      <span data-level={i} />
                    </button>
                  ))}
                </div>
                {t("More")}
              </div>
            )}
          </>
        )}
        {footer != null && <div className={styles.footer}>{footer}</div>}
      </div>
    );
  },
);
