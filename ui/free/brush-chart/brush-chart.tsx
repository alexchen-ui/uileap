"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import styles from "./brush-chart.module.css";

export interface BrushChartDatum {
  /** Timestamp or Date in ascending chronological order. */
  date: Date | number;
  /** Numeric metric value at this point. */
  value: number;
}

export interface BrushChartAnnotation {
  /** Timestamp or Date of the event. */
  date: Date | number;
  /** Short label shown above the vertical marker when space permits. */
  label: string;
  /** Optional detail shown in the tooltip and accessible data table. */
  description?: string;
}

export interface BrushChartProps {
  /** Ascending time-series points. */
  data: readonly BrushChartDatum[];
  /** Accessible chart name for assistive technologies. */
  label: string;
  /** Unit suffix appended after formatted values in tooltips and table cells. */
  unit?: string;
  /** Custom value formatter for tooltip and accessible table. */
  formatValue?: (value: number) => string;
  /** Custom Y-axis tick formatter. Defaults to compact notation (e.g. 10K). */
  formatTick?: (value: number) => string;
  /** Custom date formatter for tooltip and screen-reader announcements. */
  formatDate?: (date: Date) => string;
  /** Optional event markers drawn across the main plot and overview strip. */
  annotations?: readonly BrushChartAnnotation[];
  /** Controlled brush window as [startMs, endMs]. */
  range?: [number, number];
  /** Initial uncontrolled window as [startMs, endMs]. Defaults to full series. */
  defaultRange?: [number, number];
  /** Called whenever the brush window changes via drag, resize, keyboard, or reset. */
  onRangeChange?: (range: [number, number]) => void;
  /** Minimum allowed window span in milliseconds. Defaults to 7 days. */
  minSpan?: number;
  /** Main plot height in pixels. Defaults to 240. */
  height?: number;
  /** Overview brush strip height in pixels. Defaults to 52. */
  overviewHeight?: number;
  /** Toggle 7-point rolling mean & min/max envelope on wide spans. Defaults to true. */
  showTrendBand?: boolean;
  /** Placeholder copy when fewer than two points are provided. */
  emptyLabel?: string;
  /** Extra className applied to the outer <figure>. */
  className?: string;
}

const DAY_MS = 86_400_000;
const DEFAULT_MIN_SPAN = 7 * DAY_MS;

function toMs(d: Date | number): number {
  return d instanceof Date ? d.getTime() : d;
}

function defaultFormatValue(value: number): string {
  return Math.round(value).toLocaleString("en-US");
}

function defaultFormatTick(value: number): string {
  if (value === 0) return "0";
  if (Math.abs(value) >= 1_000_000) {
    const n = value / 1_000_000;
    return `${Number.isInteger(n) ? n : n.toFixed(1)}M`;
  }
  if (Math.abs(value) >= 1_000) {
    const n = value / 1_000;
    return `${Number.isInteger(n) ? n : n.toFixed(1)}K`;
  }
  return String(Math.round(value));
}

function defaultFormatDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function niceYAxis(maxVal: number): { top: number; ticks: number[] } {
  if (maxVal <= 0) return { top: 10, ticks: [0, 5, 10] };
  const rawStep = maxVal / 3;
  const mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const norm = rawStep / mag;
  let niceNorm = 1;
  if (norm <= 1) niceNorm = 1;
  else if (norm <= 2) niceNorm = 2;
  else if (norm <= 2.5) niceNorm = 2.5;
  else if (norm <= 5) niceNorm = 5;
  else niceNorm = 10;
  const step = niceNorm * mag;
  const top = Math.ceil(maxVal / step) * step;
  const ticks: number[] = [];
  for (let v = 0; v <= top + step * 0.001; v += step) {
    ticks.push(Math.round(v * 1000) / 1000);
  }
  return { top: ticks[ticks.length - 1] ?? top, ticks };
}

function buildXAxisTicks(
  startMs: number,
  endMs: number,
  plotW: number,
): { ms: number; label: string }[] {
  const maxTicks = Math.max(3, Math.floor(plotW / 76));
  const spanDays = (endMs - startMs) / DAY_MS;
  const ticks: { ms: number; label: string }[] = [];

  if (spanDays <= 45) {
    const stepDays = Math.max(5, Math.ceil(spanDays / maxTicks));
    for (
      let ms = startMs + stepDays * DAY_MS * 0.5;
      ms < endMs - DAY_MS * 2;
      ms += stepDays * DAY_MS
    ) {
      const d = new Date(ms);
      ticks.push({
        ms,
        label: d.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
      });
    }
    return ticks;
  }

  const start = new Date(startMs);
  const cursor = new Date(start.getFullYear(), start.getMonth() + 1, 1);
  const months: Date[] = [];
  while (cursor.getTime() < endMs) {
    months.push(new Date(cursor.getTime()));
    cursor.setMonth(cursor.getMonth() + 1);
  }
  const stride = Math.max(1, Math.ceil(months.length / maxTicks));
  months.forEach((d, idx) => {
    if (idx % stride !== 0) return;
    const isJan = d.getMonth() === 0;
    ticks.push({
      ms: d.getTime(),
      label: isJan
        ? String(d.getFullYear())
        : d.toLocaleDateString("en-US", { month: "short" }),
    });
  });
  return ticks;
}

export function BrushChart({
  data,
  label,
  unit = "",
  formatValue = defaultFormatValue,
  formatTick = defaultFormatTick,
  formatDate = defaultFormatDate,
  annotations = [],
  range: controlledRange,
  defaultRange,
  onRangeChange,
  minSpan: requestedSpan = DEFAULT_MIN_SPAN,
  height = 240,
  overviewHeight = 52,
  showTrendBand = true,
  emptyLabel = "No data yet",
  className,
}: BrushChartProps) {
  const reduced = useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const containerRef = useRef<HTMLDivElement>(null);
  const overviewRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(220);

  const normalized = useMemo(
    () =>
      data.map((d) => ({
        ms: toMs(d.date),
        date: d.date instanceof Date ? d.date : new Date(d.date),
        value: d.value,
      })).filter((point) => Number.isFinite(point.ms) && Number.isFinite(point.value))
        .sort((a, b) => a.ms - b.ms),
    [data],
  );

  const normAnnotations = useMemo(
    () =>
      annotations.map((a) => ({
        ms: toMs(a.date),
        date: a.date instanceof Date ? a.date : new Date(a.date),
        label: a.label,
        description: a.description,
      })),
    [annotations],
  );

  const domainStart = normalized[0]?.ms ?? 0;
  const domainEnd = normalized[normalized.length - 1]?.ms ?? 0;
  const domainSpan = Math.max(1, domainEnd - domainStart);

  const minSpan = Math.min(domainSpan, Number.isFinite(requestedSpan) ? Math.max(1, requestedSpan) : DEFAULT_MIN_SPAN);
  const clampRange = useCallback(
    (r: [number, number]): [number, number] => {
      if (!r.every(Number.isFinite)) return [domainStart, domainEnd];
      const effectiveMin = Math.min(minSpan, domainSpan);
      let [s, e] = r[0] <= r[1] ? r : [r[1], r[0]];
      if (e - s < effectiveMin) {
        const mid = (s + e) / 2;
        s = mid - effectiveMin / 2;
        e = mid + effectiveMin / 2;
      }
      if (s < domainStart) {
        e = Math.min(domainEnd, e + (domainStart - s));
        s = domainStart;
      }
      if (e > domainEnd) {
        s = Math.max(domainStart, s - (e - domainEnd));
        e = domainEnd;
      }
      return [s, e];
    },
    [domainStart, domainEnd, domainSpan, minSpan],
  );

  // Before the first edit, let late data define the initial domain.
  const [uncontrolledRange, setUncontrolledRange] = useState(defaultRange);
  const activeRange = clampRange(controlledRange ?? uncontrolledRange ?? [domainStart, domainEnd]);

  const commitRange = useCallback(
    (next: [number, number]) => {
      const clamped = clampRange(next);
      if (!controlledRange) {
        setUncontrolledRange(clamped);
      }
      onRangeChange?.(clamped);
    },
    [clampRange, controlledRange, onRangeChange],
  );

  // Measure responsive width
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w && w > 0) setWidth(Math.round(w));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [domainStart, domainEnd]);

  // Hover / keyboard scrub state on main plot
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  // Dragging state on overview strip
  const dragRef = useRef<{
    pointerId: number;
    mode: "move" | "left" | "right" | "create";
    startX: number;
    anchorMs: number;
    origRange: [number, number];
  } | null>(null);

  const visiblePoints = useMemo(
    () =>
      normalized.filter(
        (p) => p.ms >= activeRange[0] && p.ms <= activeRange[1],
      ),
    [normalized, activeRange],
  );

  const visibleAnnotations = useMemo(
    () =>
      normAnnotations.filter(
        (a) => a.ms >= activeRange[0] && a.ms <= activeRange[1],
      ),
    [normAnnotations, activeRange],
  );

  const isDense = showTrendBand && visiblePoints.length > 120;

  const rolledPoints = useMemo(() => {
    if (!isDense) return [];
    const win = 7;
    const half = Math.floor(win / 2);
    return visiblePoints.map((pt, i) => {
      const lo = Math.max(0, i - half);
      const hi = Math.min(visiblePoints.length - 1, i + half);
      let sum = 0;
      let minV = Infinity;
      let maxV = -Infinity;
      for (let j = lo; j <= hi; j++) {
        const v = visiblePoints[j].value;
        sum += v;
        if (v < minV) minV = v;
        if (v > maxV) maxV = v;
      }
      return {
        ms: pt.ms,
        avg: sum / (hi - lo + 1),
        min: minV,
        max: maxV,
      };
    });
  }, [isDense, visiblePoints]);

  if (normalized.length < 2 || domainStart === domainEnd) {
    return (
      <figure
        className={[styles.root, className ?? ""].filter(Boolean).join(" ")}
      >
        <div className={styles.empty}>{emptyLabel}</div>
      </figure>
    );
  }

  // Main plot geometry
  const padTop = 22;
  const padBottom = 24;
  const padLeft = 4;
  const padRight = 42;
  const plotW = Math.max(180, width - padLeft - padRight);
  const plotH = Math.max(80, height - padTop - padBottom);
  const plotBottom = padTop + plotH;

  const visMax = visiblePoints.reduce((m, p) => Math.max(m, p.value), 0);
  const yAxis = niceYAxis(visMax);
  const visSpan = Math.max(1, activeRange[1] - activeRange[0]);

  const xFor = (ms: number) =>
    padLeft + ((ms - activeRange[0]) / visSpan) * plotW;
  const yFor = (val: number) => plotBottom - (val / yAxis.top) * plotH;

  const rawLinePath = visiblePoints
    .map(
      (p, i) =>
        `${i === 0 ? "M" : "L"}${xFor(p.ms).toFixed(1)},${yFor(p.value).toFixed(1)}`,
    )
    .join(" ");

  const rawAreaPath =
    visiblePoints.length > 0
      ? `${rawLinePath} L${xFor(visiblePoints[visiblePoints.length - 1].ms).toFixed(1)},${plotBottom.toFixed(1)} L${xFor(visiblePoints[0].ms).toFixed(1)},${plotBottom.toFixed(1)} Z`
      : "";

  const trendLinePath = isDense
    ? rolledPoints
        .map(
          (p, i) =>
            `${i === 0 ? "M" : "L"}${xFor(p.ms).toFixed(1)},${yFor(p.avg).toFixed(1)}`,
        )
        .join(" ")
    : "";

  const trendBandPath =
    isDense && rolledPoints.length > 0
      ? [
          ...rolledPoints.map(
            (p, i) =>
              `${i === 0 ? "M" : "L"}${xFor(p.ms).toFixed(1)},${yFor(p.max).toFixed(1)}`,
          ),
          ...[...rolledPoints]
            .reverse()
            .map((p) => `L${xFor(p.ms).toFixed(1)},${yFor(p.min).toFixed(1)}`),
          "Z",
        ].join(" ")
      : "";

  const xTicks = buildXAxisTicks(activeRange[0], activeRange[1], plotW);

  // Overview strip geometry
  const ovW = Math.max(180, width - padLeft - padRight);
  const ovPadTop = 10;
  const ovPadBottom = 6;
  const ovInnerH = Math.max(20, overviewHeight - ovPadTop - ovPadBottom);
  const ovMax = normalized.reduce((m, p) => Math.max(m, p.value), 1);

  const ovXFor = (ms: number) =>
    padLeft + ((ms - domainStart) / domainSpan) * ovW;
  const ovYFor = (val: number) =>
    ovPadTop + ovInnerH - (val / ovMax) * ovInnerH;

  const ovStep = Math.max(1, Math.floor(normalized.length / 240));
  const ovPath = normalized
    .filter((_, i) => i % ovStep === 0 || i === normalized.length - 1)
    .map(
      (p, i) =>
        `${i === 0 ? "M" : "L"}${ovXFor(p.ms).toFixed(1)},${ovYFor(p.value).toFixed(1)}`,
    )
    .join(" ");

  const selLeft = ovXFor(activeRange[0]);
  const selRight = ovXFor(activeRange[1]);
  const selWidth = Math.max(12, selRight - selLeft);

  // Pointer handlers for main plot scrub
  const handlePlotPointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const ratio = Math.max(0, Math.min(1, (px - padLeft) / plotW));
    const targetMs = activeRange[0] + ratio * visSpan;
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < visiblePoints.length; i++) {
      const dist = Math.abs(visiblePoints[i].ms - targetMs);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    setHoverIndex(bestIdx);
  };

  const handlePlotKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.defaultPrevented || e.nativeEvent.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
    const len = visiblePoints.length;
    if (!len) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      e.stopPropagation();
      setHoverIndex((prev) =>
        prev === null ? 0 : Math.min(len - 1, prev + 1),
      );
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      e.stopPropagation();
      setHoverIndex((prev) =>
        prev === null ? len - 1 : Math.max(0, prev - 1),
      );
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      setHoverIndex(null);
    }
  };

  // Overview pointer drag (move / resize / create)
  const msFromClientX = (clientX: number) => {
    const rect = overviewRef.current?.getBoundingClientRect();
    if (!rect) return domainStart;
    const ratio = Math.max(
      0,
      Math.min(1, (clientX - rect.left - padLeft) / ovW),
    );
    return domainStart + ratio * domainSpan;
  };

  const startDrag = (
    mode: "move" | "left" | "right" | "create",
    e: ReactPointerEvent,
  ) => {
    if (!e.isPrimary || e.button !== 0 || dragRef.current) return;
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    dragRef.current = {
      pointerId: e.pointerId,
      mode,
      startX: e.clientX,
      anchorMs: msFromClientX(e.clientX),
      origRange: [...activeRange],
    };
  };

  const handleOverviewPointerMove = (e: ReactPointerEvent) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    const dMs = (dx / ovW) * domainSpan;
    const [oS, oE] = d.origRange;

    if (d.mode === "move") {
      const span = oE - oS;
      let nextS = oS + dMs;
      let nextE = nextS + span;
      if (nextS < domainStart) {
        nextS = domainStart;
        nextE = domainStart + span;
      }
      if (nextE > domainEnd) {
        nextE = domainEnd;
        nextS = domainEnd - span;
      }
      commitRange([nextS, nextE]);
    } else if (d.mode === "left") {
      const nextS = Math.min(oE - minSpan, Math.max(domainStart, oS + dMs));
      commitRange([nextS, oE]);
    } else if (d.mode === "right") {
      const nextE = Math.max(oS + minSpan, Math.min(domainEnd, oE + dMs));
      commitRange([oS, nextE]);
    } else if (d.mode === "create") {
      const curMs = msFromClientX(e.clientX);
      commitRange([Math.min(d.anchorMs, curMs), Math.max(d.anchorMs, curMs)]);
    }
  };

  const endDrag = (e: ReactPointerEvent) => {
    if (dragRef.current?.pointerId !== e.pointerId) return;
    dragRef.current = null;
  };

  // Keyboard handlers for window & handles
  const handleWindowKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.defaultPrevented || e.nativeEvent.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
    const span = activeRange[1] - activeRange[0];
    const step =
      e.shiftKey || e.key === "PageUp" || e.key === "PageDown"
        ? span * 0.5
        : span * 0.1;

    if (e.key === "ArrowRight" || e.key === "PageUp") {
      e.preventDefault();
      e.stopPropagation();
      const shift = Math.min(step, domainEnd - activeRange[1]);
      commitRange([activeRange[0] + shift, activeRange[1] + shift]);
    } else if (e.key === "ArrowLeft" || e.key === "PageDown") {
      e.preventDefault();
      e.stopPropagation();
      const shift = Math.min(step, activeRange[0] - domainStart);
      commitRange([activeRange[0] - shift, activeRange[1] - shift]);
    } else if (e.key === "+" || e.key === "=") {
      e.preventDefault();
      e.stopPropagation();
      const nextSpan = Math.max(minSpan, span * 0.75);
      const mid = (activeRange[0] + activeRange[1]) / 2;
      commitRange([mid - nextSpan / 2, mid + nextSpan / 2]);
    } else if (e.key === "-" || e.key === "_") {
      e.preventDefault();
      e.stopPropagation();
      const nextSpan = Math.min(domainSpan, span * 1.33);
      const mid = (activeRange[0] + activeRange[1]) / 2;
      commitRange([mid - nextSpan / 2, mid + nextSpan / 2]);
    } else if (e.key === "Home") {
      e.preventDefault();
      e.stopPropagation();
      commitRange([domainStart, domainStart + span]);
    } else if (e.key === "End") {
      e.preventDefault();
      e.stopPropagation();
      commitRange([domainEnd - span, domainEnd]);
    } else if (e.key === "Escape" || e.key === "0") {
      e.preventDefault();
      e.stopPropagation();
      commitRange([domainStart, domainEnd]);
    }
  };

  const handleEdgeKeyDown = (
    edge: "left" | "right",
    e: KeyboardEvent<HTMLDivElement>,
  ) => {
    if (e.defaultPrevented || e.nativeEvent.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
    const step = (e.shiftKey ? 10 : 1) * DAY_MS;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      e.stopPropagation();
      if (edge === "left")
        commitRange([
          Math.max(domainStart, activeRange[0] - step),
          activeRange[1],
        ]);
      else
        commitRange([
          activeRange[0],
          Math.max(activeRange[0] + minSpan, activeRange[1] - step),
        ]);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      e.stopPropagation();
      if (edge === "left")
        commitRange([
          Math.min(activeRange[1] - minSpan, activeRange[0] + step),
          activeRange[1],
        ]);
      else
        commitRange([
          activeRange[0],
          Math.min(domainEnd, activeRange[1] + step),
        ]);
    } else if (e.key === "Home") {
      e.preventDefault();
      e.stopPropagation();
      if (edge === "left") commitRange([domainStart, activeRange[1]]);
      else commitRange([activeRange[0], activeRange[0] + minSpan]);
    } else if (e.key === "End") {
      e.preventDefault();
      e.stopPropagation();
      if (edge === "left")
        commitRange([activeRange[1] - minSpan, activeRange[1]]);
      else commitRange([activeRange[0], domainEnd]);
    } else if (e.key === "Escape" || e.key === "0") {
      e.preventDefault();
      e.stopPropagation();
      commitRange([domainStart, domainEnd]);
    }
  };

  // Active tooltip point + week-over-week comparison
  const activePt =
    hoverIndex !== null ? (visiblePoints[hoverIndex] ?? null) : null;
  let wowText = "";
  if (activePt) {
    const targetPrev = activePt.ms - 7 * DAY_MS;
    const prevPt = normalized.find(
      (p) => Math.abs(p.ms - targetPrev) < DAY_MS * 0.6,
    );
    if (prevPt && prevPt.value > 0) {
      const pct = ((activePt.value - prevPt.value) / prevPt.value) * 100;
      wowText = `${pct >= 0 ? "+" : ""}${pct.toFixed(1)}% vs a week earlier`;
    }
  }

  const activeX = activePt ? xFor(activePt.ms) : 0;
  const activeY = activePt ? yFor(activePt.value) : 0;

  return (
    <figure
      ref={containerRef}
      className={[styles.root, reduced ? styles.reduced : "", className ?? ""]
        .filter(Boolean)
        .join(" ")}
    >
      {/* Main Plot */}
      <div
        className={styles.plotWrap}
        role="group"
        tabIndex={0}
        aria-label={`${label} plot`}
        onKeyDown={handlePlotKeyDown}
        onBlur={() => setHoverIndex(null)}
      >
        <svg
          className={styles.svg}
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={label}
          onPointerMove={handlePlotPointerMove}
          onPointerLeave={() => setHoverIndex(null)}
        >
          <defs>
            <linearGradient id={`area-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0%"
                stopColor="var(--studio-fill)"
                stopOpacity="0.18"
              />
              <stop
                offset="100%"
                stopColor="var(--studio-fill)"
                stopOpacity="0.01"
              />
            </linearGradient>
          </defs>

          {/* Y-axis gridlines & right-aligned ticks */}
          {yAxis.ticks.map((t) => {
            const y = yFor(t);
            return (
              <g key={t}>
                <line
                  className={styles.gridLine}
                  x1={padLeft}
                  x2={padLeft + plotW}
                  y1={y}
                  y2={y}
                />
                <text
                  className={styles.axisLabel}
                  x={padLeft + plotW + 8}
                  y={y + 3.5}
                  textAnchor="start"
                >
                  {formatTick(t)}
                </text>
              </g>
            );
          })}

          {/* X-axis ticks */}
          {xTicks.map((t) => (
            <text
              key={t.ms}
              className={styles.axisLabel}
              x={xFor(t.ms)}
              y={height - 6}
              textAnchor="middle"
            >
              {t.label}
            </text>
          ))}

          {/* Series: raw area+line OR dense 7-point trend + band */}
          {!isDense ? (
            <g>
              <path d={rawAreaPath} fill={`url(#area-${uid})`} />
              <path d={rawLinePath} className={styles.seriesLine} />
            </g>
          ) : (
            <g>
              <path d={trendBandPath} className={styles.trendBand} />
              <path d={trendLinePath} className={styles.seriesLine} />
            </g>
          )}

          {/* Event annotations */}
          {visibleAnnotations.map((a) => {
            const ax = xFor(a.ms);
            const showText = ax > padLeft + 24 && ax < padLeft + plotW - 24;
            return (
              <g key={`${a.ms}-${a.label}`}>
                <line
                  className={styles.annoLine}
                  x1={ax}
                  x2={ax}
                  y1={padTop}
                  y2={plotBottom}
                />
                <circle
                  className={styles.annoDot}
                  cx={ax}
                  cy={padTop}
                  r={3.5}
                />
                {showText && (
                  <text
                    className={styles.annoLabel}
                    x={ax}
                    y={padTop - 7}
                    textAnchor="middle"
                  >
                    {a.label}
                  </text>
                )}
              </g>
            );
          })}

          {/* Crosshair & active point */}
          {activePt && (
            <g>
              <line
                className={styles.crosshair}
                x1={activeX}
                x2={activeX}
                y1={padTop}
                y2={plotBottom}
              />
              <circle
                className={styles.activeDot}
                cx={activeX}
                cy={activeY}
                r={4.5}
              />
            </g>
          )}
        </svg>

        {activePt && (
          <div
            className={styles.tooltip}
            style={{
              left: `${Math.min(width - 178, Math.max(8, activeX > width * 0.62 ? activeX - 172 : activeX + 12))}px`,
              top: `${Math.max(12, Math.min(plotBottom - 76, activeY - 28))}px`,
            }}
          >
            <div className={styles.tooltipDate}>
              {formatDate(activePt.date)}
            </div>
            <div className={styles.tooltipVal}>
              {formatValue(activePt.value)}
              {unit ? ` ${unit}` : ""}
            </div>
            {wowText && <div className={styles.tooltipDelta}>{wowText}</div>}
          </div>
        )}
      </div>

      {/* Overview Brush Strip */}
      <div
        ref={overviewRef}
        className={styles.overviewWrap}
        style={{ height: `${overviewHeight}px` }}
        onPointerDown={(e) => startDrag("create", e)}
        onPointerMove={handleOverviewPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
        onDoubleClick={() => commitRange([domainStart, domainEnd])}
      >
        <svg
          className={styles.svg}
          width={width}
          height={overviewHeight}
          viewBox={`0 0 ${width} ${overviewHeight}`}
          aria-hidden="true"
        >
          <defs>
            <clipPath id={`sel-${uid}`}>
              <rect
                x={selLeft}
                y={0}
                width={selWidth}
                height={overviewHeight}
              />
            </clipPath>
          </defs>

          <rect
            className={styles.overviewTrack}
            x={padLeft}
            y={2}
            width={ovW}
            height={overviewHeight - 4}
            rx={8}
          />
          <path d={ovPath} className={styles.overviewLineMuted} />

          <rect
            className={styles.selectionFill}
            x={selLeft}
            y={2}
            width={selWidth}
            height={overviewHeight - 4}
            rx={7}
          />
          <path
            d={ovPath}
            className={styles.overviewLineActive}
            clipPath={`url(#sel-${uid})`}
          />

          {normAnnotations.map((a) => (
            <circle
              key={`ov-${a.ms}-${a.label}`}
              className={styles.annoDotSmall}
              cx={ovXFor(a.ms)}
              cy={8}
              r={2.4}
            />
          ))}
        </svg>

        {/* Accessible draggable window slider */}
        <div
          role="slider"
          tabIndex={0}
          aria-label="Selected time window"
          aria-valuemin={domainStart}
          aria-valuemax={domainEnd}
          aria-valuenow={Math.round((activeRange[0] + activeRange[1]) / 2)}
          aria-valuetext={`${formatDate(new Date(activeRange[0]))} to ${formatDate(new Date(activeRange[1]))}`}
          className={styles.windowHit}
          style={{ left: `${selLeft}px`, width: `${selWidth}px` }}
          onPointerDown={(e) => startDrag("move", e)}
          onKeyDown={handleWindowKeyDown}
        />

        {/* Left resize handle */}
        <div
          role="slider"
          tabIndex={0}
          aria-label="Window start handle"
          aria-valuemin={domainStart}
          aria-valuemax={activeRange[1] - minSpan}
          aria-valuenow={activeRange[0]}
          aria-valuetext={formatDate(new Date(activeRange[0]))}
          className={styles.handleHit}
          style={{ left: `${selLeft - 14}px` }}
          onPointerDown={(e) => startDrag("left", e)}
          onKeyDown={(e) => handleEdgeKeyDown("left", e)}
        >
          <span className={styles.handlePill} aria-hidden="true" />
        </div>

        {/* Right resize handle */}
        <div
          role="slider"
          tabIndex={0}
          aria-label="Window end handle"
          aria-valuemin={activeRange[0] + minSpan}
          aria-valuemax={domainEnd}
          aria-valuenow={activeRange[1]}
          aria-valuetext={formatDate(new Date(activeRange[1]))}
          className={styles.handleHit}
          style={{ left: `${selRight - 14}px` }}
          onPointerDown={(e) => startDrag("right", e)}
          onKeyDown={(e) => handleEdgeKeyDown("right", e)}
        >
          <span className={styles.handlePill} aria-hidden="true" />
        </div>
      </div>

      {/* Visually hidden accessible data table */}
      <div className={styles.srOnly}>
        <table>
          <caption>{label}</caption>
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">Value</th>
            </tr>
          </thead>
          <tbody>
            {visiblePoints.map((pt) => (
              <tr key={pt.ms}>
                <td>{formatDate(pt.date)}</td>
                <td>
                  {formatValue(pt.value)}
                  {unit ? ` ${unit}` : ""}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
