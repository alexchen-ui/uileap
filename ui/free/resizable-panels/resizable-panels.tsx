"use client";
import {
  useId,
  useMemo,
  useState,
  useRef,
  useEffect,
  type Ref,
  type ReactNode,
} from "react";
import {
  motion,
  AnimatePresence,
  animate,
  useMotionValue,
  useTransform,
} from "motion/react";
import { presets, durations, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import s from "./resizable-panels.module.css";
import { Children, Fragment, isValidElement } from "react";
export type ResizablePanelProps = {
  id: string;
  label: string;
  defaultSize: number;
  minSize?: number;
  maxSize?: number;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  className?: string;
  children?: ReactNode;
};
export type ResizablePanelsProps = {
  children: ReactNode;
  label?: string;
  onLayoutChange?: (sizes: number[]) => void;
  className?: string;
};
export function ResizablePanel({ children }: ResizablePanelProps) {
  return <>{children}</>;
}
function total(v: number[]) {
  return v.reduce((a, b) => a + b, 0);
}
function fit(items: ResizablePanelProps[], size: number, weights: number[]) {
  const open = weights.map((w, i) => w > 0 || !items[i].collapsible);
  if (!open.some(Boolean)) open[0] = true;
  const mins = items.map((p, i) => (open[i] ? (p.minSize ?? 80) : 0)),
    factor = Math.min(1, size / (total(mins) || 1));
  const widths = mins.map((n, i) =>
    Math.max(
      n * factor,
      Math.min(
        items[i].maxSize ?? Infinity,
        (size * weights[i]) / (total(weights) || 1),
      ),
    ),
  );
  let excess = total(widths) - size;
  if (excess > 0) {
    const slack = total(widths) - total(mins) * factor;
    widths.forEach(
      (v, i) => (widths[i] -= (excess * (v - mins[i] * factor)) / (slack || 1)),
    );
  }
  let space = size - total(widths);
  for (let round = 0; round < items.length + 1 && space > 0.001; round++) {
    const active = weights.map((w, i) =>
      open[i] && widths[i] < (items[i].maxSize ?? Infinity)
        ? Math.max(1, w)
        : 0,
    );
    if (!total(active)) break;
    const amount = space / total(active);
    widths.forEach((v, i) => {
      if (active[i])
        widths[i] = Math.min(
          items[i].maxSize ?? Infinity,
          v + active[i] * amount,
        );
    });
    space = size - total(widths);
  }
  return widths;
}
export function ResizablePanels({
  children,
  label,
  onLayoutChange,
  className = "",
}: ResizablePanelsProps) {
  const group = useRef<HTMLDivElement>(null),
    reduced = useReducedMotion(),
    items = useMemo(
      () =>
        Children.toArray(children).flatMap((c) =>
          isValidElement<ResizablePanelProps>(c) ? [c.props] : [],
        ),
      [children],
    );
  const [widths, set] = useState<number[]>([]),
    [active, select] = useState(-1),
    previous = useRef<number[]>([]),
    saved = useRef<number[]>([]),
    drag = useRef<{
      i: number;
      x: number;
      start: number[];
      time: number;
      last: number;
      speed: number;
    } | null>(null);
  useEffect(() => {
    const element = group.current!;
    let observer = new ResizeObserver(() => {
      const size = element.clientWidth;
      if (!size) return;
      // A pending drag still uses the previous panel widths.
      if (drag.current) cancel();
      const weights =
        previous.current.length === items.length
          ? previous.current
          : items.map((p) =>
              p.collapsible && p.defaultCollapsed ? 0 : p.defaultSize,
            );
      const next = fit(items, size, weights);
      previous.current = next;
      set(next);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [
    items
      .map((p) => [p.id, p.minSize, p.maxSize, p.collapsible].join("-"))
      .join(","),
  ]);
  function limits(i: number, w: number[]) {
    const a = items[i],
      b = items[i + 1] ?? a,
      sum = w[i] + w[i + 1],
      amin = a.minSize ?? 80,
      bmin = b.minSize ?? 80,
      ratio = Math.min(1, sum / (amin + bmin || 1));
    const low = Math.max(amin * ratio, sum - (b.maxSize ?? Infinity)),
      high = Math.min(sum - bmin * ratio, a.maxSize ?? Infinity);
    return {
      sum,
      low,
      high: Math.max(low, high),
      left: a.collapsible && sum <= (b.maxSize ?? Infinity),
      right: b.collapsible && sum <= (a.maxSize ?? Infinity),
    };
  }
  function apply(i: number, v: number, base: number[], commit = true) {
    const next = base.slice();
    next[i] = v;
    next[i + 1] = base[i] + base[i + 1] - v;
    set(next);
    if (commit) {
      for (const j of [i, i + 1])
        if (base[j] && !next[j]) saved.current[j] = base[j];
      previous.current = next;
      onLayoutChange?.(next.map((n) => (100 * n) / total(next)));
    }
  }
  function cancel() {
    if (drag.current) set(drag.current.start);
    drag.current = null;
    select(-1);
  }
  return (
    <div
      ref={group}
      role="group"
      aria-label={label}
      className={s.root + " " + className}
    >
      {widths.length === items.length &&
        items.map((p, i) => {
          const w = widths[i],
            { low, high, sum, left, right } = limits(
              i < items.length - 1 ? i : Math.max(0, i - 1),
              items.length === 1 ? [w, 0] : widths,
            ),
            hidden = w === 0 ? i : widths[i + 1] === 0 ? i + 1 : -1;
          const clamp = (n: number) => Math.min(high, Math.max(low, n)),
            pct = (n: number) => Math.round((n * 100) / total(widths));
          function toggle() {
            if (hidden >= 0) {
              const old =
                saved.current[hidden] ??
                (total(widths) * items[hidden].defaultSize) / 100;
              apply(i, clamp(hidden === i ? old : sum - old), widths);
            } else if (left || right) apply(i, left ? 0 : sum, widths);
          }
          return (
            <Fragment key={p.id}>
              <motion.div
                id={p.id}
                inert={w === 0}
                className={s.panel + " " + (p.className ?? "")}
                initial={false}
                animate={{
                  width: w,
                  opacity: Math.min(1, w / (p.minSize || 80)),
                }}
                transition={active >= 0 || reduced ? instant : presets.smooth}
              >
                {p.children}
              </motion.div>
              {i < items.length - 1 && (
                <div
                  role="separator"
                  tabIndex={0}
                  aria-label={p.label}
                  aria-orientation="vertical"
                  aria-controls={p.id}
                  aria-valuemin={pct(Math.min(low, w))}
                  aria-valuemax={pct(Math.max(high, w))}
                  aria-valuenow={pct(w)}
                  aria-valuetext={
                    hidden >= 0
                      ? items[hidden].label + " hidden, press Enter to show"
                      : pct(w) + "%"
                  }
                  className={s.handle}
                  onKeyDown={(e) => {
                    if (e.defaultPrevented || e.nativeEvent.isComposing || e.ctrlKey || e.altKey || e.metaKey) return;
                    if (e.key === "Escape" && drag.current) {
                      e.preventDefault();
                      e.stopPropagation();
                      cancel();
                      return;
                    }
                    if (drag.current) return;
                    const step = e.shiftKey ? 64 : 16;
                    const moves: Record<string, number> = {
                      Home: low,
                      End: high,
                      ArrowRight:
                        w === 0
                          ? low
                          : w >= high - 0.01 && right
                            ? sum
                            : clamp(w + step),
                      ArrowLeft:
                        w === sum
                          ? high
                          : w <= low + 0.01 && left
                            ? 0
                            : clamp(w - step),
                    };
                    if (e.key === "Enter") {
                      e.preventDefault();
                      e.stopPropagation();
                      toggle();
                    } else if (Object.hasOwn(moves, e.key)) {
                      e.preventDefault();
                      e.stopPropagation();
                      apply(i, moves[e.key], widths);
                    }
                  }}
                  onPointerDown={(e) => {
                    if (e.button || !e.isPrimary) return;
                    e.currentTarget.focus({ preventScroll: true });
                    e.currentTarget.setPointerCapture(e.pointerId);
                    drag.current = {
                      i,
                      x: e.clientX,
                      start: widths,
                      time: e.timeStamp,
                      last: e.clientX,
                      speed: 0,
                    };
                    select(i);
                  }}
                  onPointerMove={(e) => {
                    const g = drag.current;
                    if (!g || g.i !== i) return;
                    g.speed =
                      (e.clientX - g.last) / Math.max(8, e.timeStamp - g.time);
                    g.time = e.timeStamp;
                    g.last = e.clientX;
                    const raw = g.start[i] + e.clientX - g.x,
                      bound = clamp(raw);
                    const extent = raw < low ? low : sum - high;
                    apply(
                      i,
                      bound +
                        (reduced
                          ? 0
                          : extent *
                            0.72 *
                            Math.tanh((raw - bound) / (extent || 1))),
                      g.start,
                      false,
                    );
                  }}
                  onPointerUp={(e) => {
                    const g = drag.current;
                    if (!g || g.i !== i) return;
                    drag.current = null;
                    select(-1);
                    if (Math.abs(e.clientX - g.x) < 3) {
                      set(g.start);
                      if (g.start[i] === 0 || g.start[i + 1] === 0) toggle();
                      return;
                    }
                    const raw =
                      g.start[i] +
                      e.clientX -
                      g.x +
                      (reduced || e.timeStamp - g.time > 70 ? 0 : g.speed * 55);
                    apply(
                      i,
                      left && raw < low * 0.55
                        ? 0
                        : right && raw > sum - (sum - high) * 0.55
                          ? sum
                          : clamp(raw),
                      g.start,
                    );
                  }}
                  onLostPointerCapture={() => {
                    if (drag.current?.i === i) cancel();
                  }}
                >
                  {hidden >= 0 && (
                    <motion.span
                      aria-hidden
                      className={s.tab}
                      style={{ left: hidden === i ? 12 : -12 }}
                      initial={{ scale: reduced ? 1 : 0.75 }}
                      animate={{ scale: 1 }}
                      transition={reduced ? instant : presets.snappy}
                    >
                      {hidden === i ? "›" : "‹"}
                    </motion.span>
                  )}
                </div>
              )}
            </Fragment>
          );
        })}
    </div>
  );
}
function Sample({ label }: { label: string }) {
  const el = useRef<HTMLDivElement>(null),
    [w, set] = useState(0);
  useEffect(() => {
    const observer = new ResizeObserver(([e]) =>
      set(Math.round(e.contentRect.width)),
    );
    observer.observe(el.current!.parentElement!);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={el} className={s.sample}>
      <div className={s.title}>{label}</div>
      <div className={s.caption}>{w} px</div>
      {[100, 76, 89, 62].map((n) => (
        <div key={n} style={{ width: n + "%" }} />
      ))}
    </div>
  );
}
export function ResizablePanelsPreview() {
  const id = useId();
  return (
    <div className={s.frame}>
      <ResizablePanels label="Workspace">
        {["Sidebar", "Content", "Details"].map((label, i) => (
          <ResizablePanel
            key={label}
            id={id + i}
            label={label}
            defaultSize={[24, 46, 30][i]}
            minSize={[80, 100, 80][i]}
            collapsible={i !== 1}
          >
            <Sample label={label} />
          </ResizablePanel>
        ))}
      </ResizablePanels>
    </div>
  );
}
