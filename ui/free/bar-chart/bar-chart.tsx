"use client";

import * as React from "react";
import { motion } from "motion/react";
import { durations, easeOut, instant, presets, timing } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import styles from "./bar-chart.module.css";

export interface BarChartDatum {
  /** Stable key so bars morph smoothly when switching ranges. */
  key: string;
  /** Full human-readable label (e.g. "Sat, Sep 19"). */
  label: string;
  /** Short X-axis label (e.g. "S" or "Sep 14"). Omit to hide tick text on dense ranges. */
  axisLabel?: string;
  /** Non-negative numeric value for this bar. */
  value: number;
}

export interface BarChartProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "children"
> {
  /** Ordered array of bars to render. */
  data: BarChartDatum[];
  /** Metric title displayed in the header (e.g. "Active minutes"). */
  label: string;
  /** Date range subtitle shown beneath the headline value at rest. */
  period: string;
  /** Optional unit appended to values (e.g. "min", "req", "h"). */
  unit?: string;
  /** Headline caption at rest. Defaults to "Daily average". */
  averageLabel?: string;
  /** Headline caption while scrubbing a bar. Defaults to "Total". */
  valueLabel?: string;
  /** First column header in the screen-reader data table. Defaults to "Day". */
  categoryLabel?: string;
  /** Draws a horizontal dashed average reference line. Defaults to true. */
  showAverage?: boolean;
  /** Optional target/goal reference value drawn as a subtle secondary dashed line. */
  goal?: number;
  /** Label for the optional goal line. Defaults to "Goal". */
  goalLabel?: string;
  /** Highlights the highest bar with a subtle top marker at rest. */
  highlightPeak?: boolean;
  /** Plot area height in pixels. Defaults to 176. */
  height?: number;
  /** Optional custom value formatter. Defaults to Intl.NumberFormat. */
  formatValue?: (value: number) => string;
  /** Optional slot rendered on the right side of the header (e.g. Week / Month toggle). */
  headerAction?: React.ReactNode;
}

const DEFAULT_FORMATTER = new Intl.NumberFormat("en-US");

function defaultFormat(value: number): string {
  return DEFAULT_FORMATTER.format(Math.round(value));
}

function computeNiceScale(maxValue: number): { max: number; ticks: number[] } {
  const safeMax = Math.max(1, maxValue);
  const rawStep = safeMax / 3;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const residual = rawStep / magnitude;
  let niceStep: number;
  if (residual <= 1) niceStep = 1 * magnitude;
  else if (residual <= 1.5) niceStep = 1.5 * magnitude;
  else if (residual <= 2) niceStep = 2 * magnitude;
  else if (residual <= 3) niceStep = 3 * magnitude;
  else if (residual <= 5) niceStep = 5 * magnitude;
  else niceStep = 10 * magnitude;

  const top = Math.max(niceStep * 3, Math.ceil(safeMax / niceStep) * niceStep);
  const ticks: number[] = [];
  for (let v = 0; v <= top + 1e-9; v += niceStep) {
    ticks.push(Math.round(v * 100) / 100);
  }
  return { max: top, ticks };
}

function roundedTopBarPath(
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): string {
  if (height <= 0 || width <= 0) {
    return `M ${x} ${y} H ${x + width} V ${y} H ${x} Z`;
  }
  const r = Math.min(radius, width / 2, height);
  const bottom = y + height;
  return [
    `M ${x} ${bottom}`,
    `V ${y + r}`,
    `Q ${x} ${y} ${x + r} ${y}`,
    `H ${x + width - r}`,
    `Q ${x + width} ${y} ${x + width} ${y + r}`,
    `V ${bottom}`,
    "Z",
  ].join(" ");
}

export const BarChart = React.forwardRef<HTMLDivElement, BarChartProps>(
  function BarChart(
    {
      data: input,
      label,
      period,
      unit = "",
      averageLabel = "Daily average",
      valueLabel = "Total",
      categoryLabel = "Day",
      showAverage = true,
      goal: requestedGoal,
      goalLabel = "Goal",
      highlightPeak = false,
      height = 176,
      formatValue = defaultFormat,
      headerAction,
      className,
      ...rest
    },
    ref,
  ) {
    const reduced = useReducedMotion();
    const data = React.useMemo(() => input.filter((d) => Number.isFinite(d.value)), [input]);
    const goal = Number.isFinite(requestedGoal) ? requestedGoal : undefined;
    const plotRef = React.useRef<HTMLDivElement | null>(null);
    const [plotWidth, setPlotWidth] = React.useState<number>(220);
    const [activeIndex, setActiveIndex] = React.useState<number | null>(null);
    const pointer = React.useRef<number | null>(null);

    React.useLayoutEffect(() => {
      const node = plotRef.current;
      if (!node || typeof ResizeObserver === "undefined") return;
      const measure = () => {
        const w = node.getBoundingClientRect().width;
        if (w > 0) setPlotWidth(w);
      };
      measure();
      const observer = new ResizeObserver(measure);
      observer.observe(node);
      return () => observer.disconnect();
    }, []);

    React.useEffect(() => {
      setActiveIndex(null);
    }, [data.length, period]);

    const stats = React.useMemo(() => {
      if (data.length === 0) {
        return {
          avg: 0,
          maxItem: null as BarChartDatum | null,
          minItem: null as BarChartDatum | null,
          peakIndex: -1,
        };
      }
      let sum = 0;
      let maxItem = data[0];
      let minItem = data[0];
      let peakIndex = 0;
      data.forEach((d, idx) => {
        sum += d.value;
        if (d.value > maxItem.value) {
          maxItem = d;
          peakIndex = idx;
        }
        if (d.value < minItem.value) minItem = d;
      });
      return { avg: sum / data.length, maxItem, minItem, peakIndex };
    }, [data]);

    const maxDataVal = Math.max(
      stats.maxItem ? stats.maxItem.value : 0,
      goal !== undefined ? goal : 0,
    );
    const scale = React.useMemo(
      () => computeNiceScale(maxDataVal),
      [maxDataVal],
    );

    const yAxisWidth = 44;
    const padTop = 14;
    const padBottom = 24;
    const innerHeight = Math.max(80, height - padTop - padBottom);
    const innerWidth = Math.max(120, plotWidth - yAxisWidth);

    const n = data.length;
    const step = n > 0 ? innerWidth / n : innerWidth;
    const barWidth = Math.max(4, Math.min(28, step * 0.62));
    const barRadius = Math.min(6, barWidth / 2);

    const valueToY = (v: number) => {
      const ratio = Math.max(0, Math.min(1, v / scale.max));
      return padTop + innerHeight * (1 - ratio);
    };

    const scrubAtClientX = React.useCallback(
      (clientX: number) => {
        if (!plotRef.current || n === 0) return;
        const rect = plotRef.current.getBoundingClientRect();
        const relX = clientX - rect.left;
        if (relX < 0 || relX > innerWidth) return;
        const idx = Math.max(
          0,
          Math.min(n - 1, Math.floor((relX / innerWidth) * n)),
        );
        setActiveIndex(idx);
      },
      [innerWidth, n],
    );

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.defaultPrevented || e.nativeEvent.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
      if (n === 0) return;
      const curr = activeIndex ?? n - 1;
      if (e.key === "ArrowRight" || e.key === "ArrowUp") {
        e.preventDefault();
        e.stopPropagation();
        setActiveIndex(activeIndex === null ? 0 : Math.min(n - 1, curr + 1));
      } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
        e.preventDefault();
        e.stopPropagation();
        setActiveIndex(activeIndex === null ? n - 1 : Math.max(0, curr - 1));
      } else if (e.key === "PageUp") {
        e.preventDefault();
        e.stopPropagation();
        setActiveIndex(Math.min(n - 1, curr + 7));
      } else if (e.key === "PageDown") {
        e.preventDefault();
        e.stopPropagation();
        setActiveIndex(Math.max(0, curr - 7));
      } else if (e.key === "Home") {
        e.preventDefault();
        e.stopPropagation();
        setActiveIndex(0);
      } else if (e.key === "End") {
        e.preventDefault();
        e.stopPropagation();
        setActiveIndex(n - 1);
      } else if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        setActiveIndex(null);
      }
    };

    const activeDatum = activeIndex !== null ? data[activeIndex] : null;
    const headlineCaption = activeDatum ? valueLabel : averageLabel;
    const headlineValue = activeDatum ? activeDatum.value : stats.avg;
    const headlineSub = activeDatum ? activeDatum.label : period;

    const unitSuffix = unit ? ` ${unit}` : "";
    const svgAriaLabel =
      stats.maxItem && stats.minItem
        ? `${label}, ${period}. ${averageLabel} ${formatValue(stats.avg)}${unitSuffix}. Highest ${stats.maxItem.label}, ${formatValue(stats.maxItem.value)}${unitSuffix}. Lowest ${stats.minItem.label}, ${formatValue(stats.minItem.value)}${unitSuffix}.`
        : `${label}, ${period}.`;

    const avgY = valueToY(stats.avg);
    const goalY = goal !== undefined ? valueToY(goal) : null;

    return (
      <div
        ref={ref}
        className={[styles.root, className].filter(Boolean).join(" ")}
        {...rest}
      >
        <div className={styles.header}>
          <span className={styles.title}>{label}</span>
          {headerAction ? (
            <div className={styles.headerAction}>{headerAction}</div>
          ) : null}
        </div>

        <div className={styles.headline}>
          <span className={styles.caption}>{headlineCaption}</span>
          <div className={styles.valueLine}>
            <span className={styles.valueText}>
              {formatValue(headlineValue)}
            </span>
            {unit ? <span className={styles.unitText}>{unit}</span> : null}
          </div>
          <span className={styles.period}>{headlineSub}</span>
        </div>

        <div
          ref={plotRef}
          className={styles.plotWrap}
          style={{ height }}
          role={n ? "slider" : "img"}
          tabIndex={n ? 0 : -1}
          aria-label={`Scrub ${label} by ${categoryLabel.toLowerCase()}`}
          aria-valuemin={n ? 0 : undefined}
          aria-valuemax={n || undefined}
          aria-valuenow={n ? (activeDatum ? activeIndex! + 1 : 0) : undefined}
          aria-valuetext={
            activeDatum
              ? `${activeDatum.label}, ${formatValue(activeDatum.value)}${unitSuffix}`
              : `${averageLabel}, ${formatValue(stats.avg)}${unitSuffix}`
          }
          onKeyDown={handleKeyDown}
          onBlur={() => setActiveIndex(null)}
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0 || pointer.current !== null) return;
            pointer.current = e.pointerId;
            e.currentTarget.setPointerCapture(e.pointerId);
            scrubAtClientX(e.clientX);
          }}
          onPointerMove={(e) => {
            if (e.buttons > 1 || !e.isPrimary) return;
            if (pointer.current === e.pointerId || (pointer.current === null && e.pointerType === "mouse"))
              scrubAtClientX(e.clientX);
          }}
          onPointerUp={(e) => {
            if (pointer.current !== e.pointerId) return;
            pointer.current = null;
            if (e.pointerType !== "mouse") setActiveIndex(null);
          }}
          onLostPointerCapture={(e) => {
            if (pointer.current !== e.pointerId) return;
            pointer.current = null;
            setActiveIndex(null);
          }}
          onPointerLeave={() => {
            if (pointer.current === null) setActiveIndex(null);
          }}
        >
          <svg
            width={plotWidth}
            height={height}
            viewBox={`0 0 ${plotWidth} ${height}`}
            role="img"
            aria-label={svgAriaLabel}
            className={styles.svg}
          >
            {/* Horizontal grid lines & right-aligned Y-axis ticks */}
            {scale.ticks.map((tick) => {
              const y = valueToY(tick);
              const isBaseline = tick === 0;
              return (
                <g key={tick}>
                  <line
                    x1={0}
                    x2={innerWidth}
                    y1={y}
                    y2={y}
                    className={isBaseline ? styles.baseline : styles.gridline}
                  />
                  <text x={innerWidth + 8} y={y + 3.5} className={styles.yTick}>
                    {formatValue(tick)}
                  </text>
                </g>
              );
            })}

            {/* Bars */}
            {data.map((item, idx) => {
              const cx = idx * step + step / 2;
              const x = cx - barWidth / 2;
              const y = valueToY(item.value);
              const barH = Math.max(0, padTop + innerHeight - y);
              const isDimmed = activeIndex !== null && activeIndex !== idx;
              const isPeak =
                highlightPeak &&
                idx === stats.peakIndex &&
                activeIndex === null;
              const d = roundedTopBarPath(x, y, barWidth, barH, barRadius);
              const baselineY = padTop + innerHeight;
              const zeroPath = roundedTopBarPath(x, baselineY, barWidth, 0, 0);

              return (
                <g key={item.key}>
                  <motion.path
                    d={d}
                    initial={reduced ? { d } : { d: zeroPath }}
                    animate={{
                      d,
                      opacity: isDimmed ? 0.26 : 1,
                    }}
                    transition={
                      reduced
                        ? instant
                        : {
                            d: {
                              ...presets.smooth,
                              delay: Math.min(idx * 0.014, 0.14),
                            },
                            opacity: {
                              duration: durations.fast,
                              ease: easeOut,
                            },
                          }
                    }
                    className={styles.bar}
                  />
                  {isPeak ? (
                    <circle
                      cx={cx}
                      cy={y - 6}
                      r={2.5}
                      className={styles.peakDot}
                    />
                  ) : null}
                  {item.axisLabel ? (
                    <text
                      x={cx}
                      y={height - 5}
                      textAnchor="middle"
                      className={
                        activeIndex === idx ? styles.xTickActive : styles.xTick
                      }
                    >
                      {item.axisLabel}
                    </text>
                  ) : null}
                </g>
              );
            })}

            {/* Optional Goal Reference Line */}
            {goalY !== null && goal !== undefined ? (
              <g className={styles.goalGroup}>
                <line
                  x1={0}
                  x2={innerWidth}
                  y1={goalY}
                  y2={goalY}
                  className={styles.goalLine}
                />
                <text x={4} y={goalY - 4} className={styles.goalText}>
                  {goalLabel} {formatValue(goal)}
                </text>
              </g>
            ) : null}

            {/* Average Reference Line */}
            {showAverage && n > 0 ? (
              <motion.g
                initial={false}
                animate={{ y: avgY }}
                transition={reduced ? instant : presets.smooth}
              >
                <line
                  x1={0}
                  x2={innerWidth}
                  y1={0}
                  y2={0}
                  className={styles.avgLine}
                />
                <text x={innerWidth + 8} y={3.5} className={styles.avgLabel}>
                  Avg {formatValue(stats.avg)}
                </text>
              </motion.g>
            ) : null}
          </svg>
        </div>

        {/* Polite announcement for range updates */}
        <div className={styles.srOnly} aria-live="polite">
          {period}: {averageLabel} {formatValue(stats.avg)}
          {unitSuffix}
        </div>

        {/* Visually hidden accessible data table */}
        <table className={styles.srOnly}>
          <caption>
            {label} ({period})
          </caption>
          <thead>
            <tr>
              <th scope="col">{categoryLabel}</th>
              <th scope="col">{label}</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row) => (
              <tr key={row.key}>
                <td>{row.label}</td>
                <td>
                  {formatValue(row.value)}
                  {unitSuffix}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  },
);
