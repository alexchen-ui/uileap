"use client";

import * as React from "react";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import styles from "./donut-chart.module.css";

export interface DonutChartDatum {
  key: string;
  label: string;
  value: number;
  color?: string;
}

export interface DonutChartProps {
  /** Data slices. Values <= 0 are filtered out. */
  data: DonutChartDatum[];
  /** Accessible chart name (e.g. "Visits by source"). */
  label: string;
  /** Optional unit shown in active percentage summary (e.g. "visits"). */
  unit?: string;
  /** Value formatter for center readout and legend. */
  formatValue?: (value: number) => string;
  /** Center label shown above total at rest. */
  totalLabel?: string;
  /** Outer SVG diameter in pixels (scales down in narrow containers). */
  size?: number;
  /** Ring thickness in pixels. */
  thickness?: number;
  /** Auto-group >= 2 slices below this share into Other. */
  groupBelow?: number;
  /** Maximum rendered slices including Other. */
  maxSegments?: number;
  /** Label for auto-grouped Other slice. */
  otherLabel?: string;
  /** Controlled pinned segment key. */
  activeKey?: string | null;
  /** Uncontrolled initial pinned segment key. */
  defaultActiveKey?: string | null;
  /** Fired when a segment is pinned or unpinned. */
  onActiveChange?: (key: string | null) => void;
  /** Controlled list of hidden segment keys. */
  hiddenKeys?: string[];
  /** Uncontrolled initial hidden segment keys. */
  defaultHiddenKeys?: string[];
  /** Fired when legend toggles a segment visibility. */
  onHiddenKeysChange?: (keys: string[]) => void;
  /** Behavior when clicking a legend row: hide/show or pin/unpin. */
  legendAction?: "toggle" | "select";
  /** Whether to render the synced legend. */
  legend?: boolean;
  /** Center message when total is zero. */
  emptyLabel?: string;
  /** Extra class on the root figure element. */
  className?: string;
}

const DEFAULT_PALETTE = [
  "oklch(0.54 0.2 259)",
  "oklch(0.45 0.19 316)",
  "oklch(0.68 0.18 83)",
  "oklch(0.54 0.21 191)",
  "oklab(0.5548 0 0)",
  "oklab(0.7933 0 0)",
];

const defaultFormat = (n: number) => {
  const v = Math.max(0, n);
  if (v >= 100000) {
    const k = Math.round((v / 1000) * 10) / 10;
    return `${Number.isInteger(k) ? k.toFixed(0) : k.toFixed(1)}K`;
  }
  return Math.round(v).toLocaleString("en-US");
};

function polarToCartesian(cx: number, cy: number, r: number, angleRad: number) {
  return {
    x: cx + r * Math.cos(angleRad),
    y: cy + r * Math.sin(angleRad),
  };
}

function roundedAnnularArc(
  cx: number,
  cy: number,
  rIn: number,
  rOut: number,
  startA: number,
  endA: number,
  cr: number,
): string {
  const sweep = endA - startA;
  if (sweep <= 0.002) return "";
  const fullCircle = sweep >= Math.PI * 2 - 0.002;
  if (fullCircle) {
    const mid = startA + Math.PI;
    return [
      `M ${cx + rOut * Math.cos(startA)} ${cy + rOut * Math.sin(startA)}`,
      `A ${rOut} ${rOut} 0 1 1 ${cx + rOut * Math.cos(mid)} ${cy + rOut * Math.sin(mid)}`,
      `A ${rOut} ${rOut} 0 1 1 ${cx + rOut * Math.cos(startA)} ${cy + rOut * Math.sin(startA)}`,
      `M ${cx + rIn * Math.cos(startA)} ${cy + rIn * Math.sin(startA)}`,
      `A ${rIn} ${rIn} 0 1 0 ${cx + rIn * Math.cos(mid)} ${cy + rIn * Math.sin(mid)}`,
      `A ${rIn} ${rIn} 0 1 0 ${cx + rIn * Math.cos(startA)} ${cy + rIn * Math.sin(startA)}`,
      "Z",
    ].join(" ");
  }

  const maxCr = Math.min(cr, (rOut - rIn) / 2, (sweep * rIn) / 2.2);
  const c = Math.max(0, maxCr);
  const aoOut = c / rOut;
  const aoIn = c / rIn;
  const largeArc = sweep - 2 * aoOut > Math.PI ? 1 : 0;

  const p1 = polarToCartesian(cx, cy, rOut - c, startA);
  const p2 = polarToCartesian(cx, cy, rOut, startA + aoOut);
  const p3 = polarToCartesian(cx, cy, rOut, endA - aoOut);
  const p4 = polarToCartesian(cx, cy, rOut - c, endA);
  const p5 = polarToCartesian(cx, cy, rIn + c, endA);
  const p6 = polarToCartesian(cx, cy, rIn, endA - aoIn);
  const p7 = polarToCartesian(cx, cy, rIn, startA + aoIn);
  const p8 = polarToCartesian(cx, cy, rIn + c, startA);

  return [
    `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
    `Q ${polarToCartesian(cx, cy, rOut, startA).x.toFixed(2)} ${polarToCartesian(cx, cy, rOut, startA).y.toFixed(2)} ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    `A ${rOut} ${rOut} 0 ${largeArc} 1 ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
    `Q ${polarToCartesian(cx, cy, rOut, endA).x.toFixed(2)} ${polarToCartesian(cx, cy, rOut, endA).y.toFixed(2)} ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
    `L ${p5.x.toFixed(2)} ${p5.y.toFixed(2)}`,
    `Q ${polarToCartesian(cx, cy, rIn, endA).x.toFixed(2)} ${polarToCartesian(cx, cy, rIn, endA).y.toFixed(2)} ${p6.x.toFixed(2)} ${p6.y.toFixed(2)}`,
    `A ${rIn} ${rIn} 0 ${largeArc} 0 ${p7.x.toFixed(2)} ${p7.y.toFixed(2)}`,
    `Q ${polarToCartesian(cx, cy, rIn, startA).x.toFixed(2)} ${polarToCartesian(cx, cy, rIn, startA).y.toFixed(2)} ${p8.x.toFixed(2)} ${p8.y.toFixed(2)}`,
    "Z",
  ].join(" ");
}

function normalizeSegments(
  raw: DonutChartDatum[],
  groupBelow: number,
  maxSegments: number,
  otherLabel: string,
): DonutChartDatum[] {
  const positive = raw.filter((d) => Number.isFinite(d.value) && d.value > 0);
  const total = positive.reduce((s, d) => s + d.value, 0);
  if (total <= 0) return [];

  const main: DonutChartDatum[] = [];
  const small: DonutChartDatum[] = [];
  for (const item of positive) {
    if (item.value / total < groupBelow) small.push(item);
    else main.push(item);
  }

  let grouped = small.length >= 2 ? [...main] : [...positive];
  let otherVal = small.length >= 2 ? small.reduce((s, d) => s + d.value, 0) : 0;

  if (grouped.length + (otherVal > 0 ? 1 : 0) > maxSegments) {
    const sorted = [...grouped].sort((a, b) => b.value - a.value);
    const keepCount = Math.max(1, maxSegments - 1);
    const kept = sorted.slice(0, keepCount);
    const overflow = sorted.slice(keepCount);
    otherVal += overflow.reduce((s, d) => s + d.value, 0);
    grouped = kept;
  }

  if (otherVal > 0) {
    grouped.push({
      key: "__other__",
      label: otherLabel,
      value: otherVal,
      color: DEFAULT_PALETTE[DEFAULT_PALETTE.length - 1],
    });
  }

  return grouped.map((seg, idx) => ({
    ...seg,
    color: seg.color ?? DEFAULT_PALETTE[idx % DEFAULT_PALETTE.length],
  }));
}

function useAnimatedNumbers(targets: Record<string, number>, reduced: boolean) {
  const [display, setDisplay] = React.useState<Record<string, number>>(targets);
  const curRef = React.useRef<Record<string, number>>({ ...targets });
  const targetRef = React.useRef<Record<string, number>>(targets);
  targetRef.current = targets;

  React.useEffect(() => {
    if (reduced) {
      curRef.current = { ...targetRef.current };
      setDisplay({ ...targetRef.current });
      return;
    }

    let raf = 0;
    let last = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
      last = now;
      const alpha = Math.min(1, dt * 14);
      const next: Record<string, number> = {};
      let moving = false;

      for (const key of Object.keys(targetRef.current)) {
        const tgt = targetRef.current[key];
        const cur = curRef.current[key] ?? tgt;
        const diff = tgt - cur;
        if (Math.abs(diff) > 0.08) {
          next[key] = cur + diff * alpha;
          moving = true;
        } else {
          next[key] = tgt;
        }
      }

      curRef.current = next;
      setDisplay(next);
      if (moving) raf = window.requestAnimationFrame(step);
    };

    raf = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(raf);
  }, [targets, reduced]);

  return display;
}

export const DonutChart = React.forwardRef<HTMLElement, DonutChartProps>(
  function DonutChart(
    {
      data,
      label,
      unit = "",
      formatValue = defaultFormat,
      totalLabel = "Total",
      size = 208,
      thickness = 24,
      groupBelow = 0.04,
      maxSegments = 6,
      otherLabel = "Other",
      activeKey: controlledActive,
      defaultActiveKey = null,
      onActiveChange,
      hiddenKeys: controlledHidden,
      defaultHiddenKeys = [],
      onHiddenKeysChange,
      legendAction = "toggle",
      legend = true,
      emptyLabel = "No data yet",
      className,
    },
    ref,
  ) {
    const reduced = useReducedMotion();
    const [uncontrolledActive, setUncontrolledActive] = React.useState<
      string | null
    >(defaultActiveKey);
    const [uncontrolledHidden, setUncontrolledHidden] =
      React.useState<string[]>(defaultHiddenKeys);
    const [hoveredKey, setHoveredKey] = React.useState<string | null>(null);

    const activeKey =
      controlledActive !== undefined ? controlledActive : uncontrolledActive;
    const hiddenKeys =
      controlledHidden !== undefined ? controlledHidden : uncontrolledHidden;

    const setActive = React.useCallback(
      (next: string | null) => {
        if (controlledActive === undefined) setUncontrolledActive(next);
        onActiveChange?.(next);
      },
      [controlledActive, onActiveChange],
    );

    const toggleHidden = React.useCallback(
      (key: string) => {
        const next = hiddenKeys.includes(key)
          ? hiddenKeys.filter((k) => k !== key)
          : [...hiddenKeys, key];
        if (controlledHidden === undefined) setUncontrolledHidden(next);
        onHiddenKeysChange?.(next);
        if (activeKey === key && next.includes(key)) {
          setActive(null);
        }
      },
      [hiddenKeys, controlledHidden, onHiddenKeysChange, activeKey, setActive],
    );

    const segments = React.useMemo(
      () => normalizeSegments(data, groupBelow, maxSegments, otherLabel),
      [data, groupBelow, maxSegments, otherLabel],
    );

    const visibleSegments = React.useMemo(
      () => segments.filter((s) => !hiddenKeys.includes(s.key)),
      [segments, hiddenKeys],
    );

    const visibleTotal = React.useMemo(
      () => visibleSegments.reduce((s, d) => s + d.value, 0),
      [visibleSegments],
    );

    const numericTargets = React.useMemo(() => {
      const map: Record<string, number> = { __total__: visibleTotal };
      for (const seg of segments) {
        const isHidden = hiddenKeys.includes(seg.key);
        map[`val:${seg.key}`] = seg.value;
        map[`pct:${seg.key}`] =
          !isHidden && visibleTotal > 0 ? (seg.value / visibleTotal) * 100 : 0;
      }
      return map;
    }, [segments, hiddenKeys, visibleTotal]);

    const animatedNumbers = useAnimatedNumbers(numericTargets, reduced);

    const cx = size / 2;
    const cy = size / 2;
    const rOut = Math.max(24, size / 2 - 7);
    const rIn = Math.max(12, rOut - thickness);
    const gapPx = 3;

    const computedArcs = React.useMemo(() => {
      if (visibleTotal <= 0) return [];
      const gapAngle = visibleSegments.length > 1 ? gapPx / rOut : 0;
      let cursor = -Math.PI / 2;
      return visibleSegments.map((seg) => {
        const share = seg.value / visibleTotal;
        const span = share * Math.PI * 2;
        const startA = cursor + gapAngle / 2;
        const endA = cursor + Math.max(gapAngle + 0.01, span) - gapAngle / 2;
        cursor += span;
        return {
          ...seg,
          share,
          startA,
          endA,
          midA: (startA + endA) / 2,
        };
      });
    }, [visibleSegments, visibleTotal, rOut]);

    const focusKey = visibleSegments.find((s) => s.key === (hoveredKey ?? activeKey))?.key ?? null;
    const activeReadoutId =
      visibleTotal <= 0
        ? "__empty__"
        : focusKey && !hiddenKeys.includes(focusKey)
          ? focusKey
          : "__total__";

    const segmentAt = (e: React.MouseEvent<SVGSVGElement>) => {
      if (computedArcs.length === 0) return null;
      const rect = e.currentTarget.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * size;
      const py = ((e.clientY - rect.top) / rect.height) * size;
      const dx = px - cx;
      const dy = py - cy;
      const dist = Math.hypot(dx, dy);
      if (dist < rIn - 6 || dist > rOut + 10) {
        return null;
      }
      let angle = Math.atan2(dy, dx);
      if (angle < -Math.PI / 2) angle += Math.PI * 2;
      let match = computedArcs[0];
      let bestDist = Infinity;
      for (const arc of computedArcs) {
        if (angle >= arc.startA && angle <= arc.endA) {
          match = arc;
          bestDist = 0;
          break;
        }
        const d = Math.min(
          Math.abs(angle - arc.startA),
          Math.abs(angle - arc.endA),
        );
        if (d < bestDist) {
          bestDist = d;
          match = arc;
        }
      }
      return match.key;
    };

    return (
      <figure
        ref={ref}
        tabIndex={-1}
        onKeyDown={(e) => {
          if (e.key !== "Escape" || (!activeKey && !hoveredKey) || e.defaultPrevented) return;
          e.stopPropagation();
          e.preventDefault();
          setHoveredKey(null);
          if (activeKey) setActive(null);
        }}
        aria-label={label}
        className={[styles.root, className ?? ""].filter(Boolean).join(" ")}
      >
        <div className={styles.layout}>
          <div
            className={styles.ringWrap}
            style={{ width: size, height: size }}
          >
            <svg
              viewBox={`0 0 ${size} ${size}`}
              width={size}
              height={size}
              className={styles.svg}
              role="img"
              aria-label={`${label}: ${formatValue(visibleTotal)} ${unit}`.trim()}
              onPointerMove={(e) => setHoveredKey(segmentAt(e))}
              onPointerLeave={() => setHoveredKey(null)}
              onClick={(e) => {
                const key = segmentAt(e);
                if (!key) return;
                e.currentTarget.closest("figure")?.focus({ preventScroll: true });
                setActive(activeKey === key ? null : key);
              }}
            >
              {visibleTotal <= 0 ? (
                <circle
                  cx={cx}
                  cy={cy}
                  r={(rIn + rOut) / 2}
                  fill="none"
                  stroke="var(--dc-border)"
                  strokeWidth={thickness}
                />
              ) : (
                computedArcs.map((arc) => {
                  const isFocused = focusKey === arc.key;
                  const isDimmed = focusKey !== null && !isFocused;
                  const push = isFocused && !reduced ? 4 : 0;
                  const tx = Math.cos(arc.midA) * push;
                  const ty = Math.sin(arc.midA) * push;
                  const d = roundedAnnularArc(
                    cx,
                    cy,
                    rIn,
                    rOut + (isFocused ? 1.5 : 0),
                    arc.startA,
                    arc.endA,
                    4,
                  );
                  return (
                    <path
                      key={arc.key}
                      d={d}
                      fill={arc.color}
                      className={styles.slice}
                      style={{
                        opacity: isDimmed ? 0.45 : 1,
                        transform: `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px)`,
                      }}
                    />
                  );
                })
              )}
            </svg>

            <div className={styles.center} aria-live="polite">
              <div
                className={styles.readout}
                data-visible={
                  activeReadoutId === "__empty__" ? "true" : "false"
                }
              >
                <span className={styles.emptyText}>{emptyLabel}</span>
              </div>

              <div
                className={styles.readout}
                data-visible={
                  activeReadoutId === "__total__" ? "true" : "false"
                }
              >
                <span className={styles.centerLabel}>{totalLabel}</span>
                <span className={styles.centerValue}>
                  {formatValue(animatedNumbers.__total__ ?? visibleTotal)}
                </span>
              </div>

              {segments.map((seg) => {
                const val = animatedNumbers[`val:${seg.key}`] ?? seg.value;
                const pct = Math.round(animatedNumbers[`pct:${seg.key}`] ?? 0);
                return (
                  <div
                    key={seg.key}
                    className={styles.readout}
                    data-visible={
                      activeReadoutId === seg.key ? "true" : "false"
                    }
                  >
                    <span className={styles.centerLabel}>{seg.label}</span>
                    <span className={styles.centerValue}>
                      {formatValue(val)}
                    </span>
                    <span className={styles.centerSub}>
                      {pct}%{unit ? ` of ${unit}` : ""}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {legend && (
            <ul className={styles.legend} aria-label={`${label} legend`}>
              {segments.map((seg) => {
                const isHidden = hiddenKeys.includes(seg.key);
                const isPinned = activeKey === seg.key;
                const isActive = focusKey === seg.key && !isHidden;
                const val = animatedNumbers[`val:${seg.key}`] ?? seg.value;
                const pct = Math.round(animatedNumbers[`pct:${seg.key}`] ?? 0);

                return (
                  <li key={seg.key}>
                    <button
                      type="button"
                      className={styles.legendBtn}
                      style={{ "--slice": seg.color } as React.CSSProperties}
                      data-active={isActive ? "true" : "false"}
                      data-pinned={isPinned ? "true" : "false"}
                      data-hidden={isHidden ? "true" : "false"}
                      aria-pressed={
                        legendAction === "toggle" ? !isHidden : isPinned
                      }
                      onMouseEnter={() => {
                        if (!isHidden) setHoveredKey(seg.key);
                      }}
                      onMouseLeave={() => setHoveredKey(null)}
                      onClick={() => {
                        if (legendAction === "select") {
                          setActive(activeKey === seg.key ? null : seg.key);
                        } else {
                          toggleHidden(seg.key);
                        }
                      }}
                    >
                      <span className={styles.legendLeft}>
                        <span className={styles.dot} aria-hidden="true" />
                        <span className={styles.legendLabel}>{seg.label}</span>
                      </span>
                      <span className={styles.legendRight}>
                        <span className={styles.legendVal}>
                          {formatValue(val)}
                        </span>
                        <span className={styles.legendPct}>{pct}%</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </figure>
    );
  },
);
