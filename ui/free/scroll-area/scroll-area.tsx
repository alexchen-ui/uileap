"use client";
import { useEffect, useLayoutEffect, useState, useRef } from "react";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import s from "../controls.module.css";

export type ScrollAreaProps = {
  label: string;
  height: number;
  children: React.ReactNode;
  horizontal?: boolean;
  snap?: boolean;
  wheelToHorizontal?: boolean;
  hideDelay?: number;
  fade?: boolean;
  onEdgeChange?: (start: boolean, end: boolean) => void;
};
export function ScrollArea({
  label,
  height,
  children,
  horizontal,
  snap,
  wheelToHorizontal,
  hideDelay,
  fade,
  onEdgeChange,
}: ScrollAreaProps) {
  const reduce = useReducedMotion(),
    [bar, setBar] = useState({ size: 0, offset: 0, range: 0, reverse: false }),
    drag = useRef<{ point: number; offset: number } | null>(null),
    [active, setActive] = useState(false);
  const ref = useRef<HTMLDivElement>(null),
    [edges, update] = useState([true, true]),
    [quiet, hide] = useState(true),
    timer = useRef<number>(undefined),
    callback = useRef(onEdgeChange);
  useEffect(() => {
    callback.current = onEdgeChange;
  });
  function measure() {
    const el = ref.current;
    if (!el) return;
    const pos = horizontal ? Math.abs(el.scrollLeft) : el.scrollTop,
      max = horizontal
        ? el.scrollWidth - el.clientWidth
        : el.scrollHeight - el.clientHeight;
    const length = horizontal ? el.clientWidth : el.clientHeight;
    const size =
      max > 1
        ? Math.min(length, Math.max(24, (length * length) / (length + max)))
        : 0;
    const reverse = !!horizontal && getComputedStyle(el).direction === "rtl";
    const offset =
      max > 1 ? (reverse ? 1 - pos / max : pos / max) * (length - size) : 0;
    setBar({ size, offset, range: max, reverse });
    update([pos <= 1, max - pos <= 1]);
  }
  useLayoutEffect(() => {
    const el = ref.current!,
      observer = new ResizeObserver(measure);
    observer.observe(el);
    for (const child of el.children) observer.observe(child);
    measure();
    return () => {
      observer.disconnect();
    };
  }, [horizontal, children]);
  useEffect(() => callback.current?.(edges[0], edges[1]), [edges[0], edges[1]]);
  useEffect(() => () => clearTimeout(timer.current), []);
  function reveal() {
    clearTimeout(timer.current);
    hide(false);
    timer.current = window.setTimeout(() => hide(true), hideDelay ?? 800);
  }
  useEffect(() => {
    const el = ref.current!;
    if (!horizontal || !wheelToHorizontal) return;
    function wheel(e: WheelEvent) {
      if (e.defaultPrevented || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const old = el.scrollLeft;
      const scale = e.deltaMode === 1 ? parseFloat(getComputedStyle(el).lineHeight) || 16
        : e.deltaMode === 2 ? el.clientWidth : 1;
      el.scrollLeft += e.deltaY * scale * (getComputedStyle(el).direction === "rtl" ? -1 : 1);
      if (el.scrollLeft !== old) e.preventDefault();
    }
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, [horizontal, wheelToHorizontal]);
  const mask =
    "linear-gradient(to " +
    (horizontal ? (bar.reverse ? "left" : "right") : "bottom") +
    "," +
    (edges[0] ? "black" : "transparent") +
    ",black 20px,black calc(100% - 20px)," +
    (edges[1] ? "black" : "transparent") +
    ")";
  return (
    <section className={s.root}>
      <strong>{label}</strong>
      <div
        style={{ position: "relative", minWidth: 0 }}
        onMouseEnter={reveal}
        onMouseMove={() => {
          if (quiet) reveal();
        }}
      >
        <div
          role="region"
          aria-label={label}
          className={s.card + " " + s.scroll}
          ref={ref}
          tabIndex={0}
          data-hide={quiet}
          onScroll={() => {
            reveal();
            measure();
          }}
          onMouseEnter={reveal}
          onFocus={reveal}
          style={{
            scrollbarWidth: "none",
            maxHeight: height,
            overflowX: horizontal ? "auto" : "hidden",
            overflowY: horizontal ? "hidden" : "auto",
            display: horizontal ? "flex" : "grid",
            maskImage: fade === false ? undefined : mask,
            scrollSnapType: snap
              ? horizontal
                ? "x proximity"
                : "y proximity"
              : undefined,
          }}
        >
          {children}
        </div>
        {bar.size > 0 && (
          <div
            aria-hidden="true"
            className={s.rail}
            data-active={active}
            data-quiet={quiet}
            data-axis={horizontal ? "x" : "y"}
            onPointerDown={(e) => {
              if (e.button !== 0 || !e.isPrimary) return;
              const el = ref.current!,
                r = e.currentTarget.getBoundingClientRect(),
                point = horizontal ? e.clientX - r.left : e.clientY - r.top;
              e.preventDefault();
              reveal();
              if (point >= bar.offset && point <= bar.offset + bar.size) {
                e.currentTarget.setPointerCapture(e.pointerId);
                drag.current = { point, offset: bar.offset };
                setActive(true);
              } else {
                const step = (point < bar.offset ? -1 : 1) * 0.9;
                el.scrollBy({
                  left: horizontal ? step * el.clientWidth : 0,
                  top: horizontal ? 0 : step * el.clientHeight,
                  behavior: reduce ? "instant" : "smooth",
                });
              }
            }}
            onPointerMove={(e) => {
              if (
                !drag.current ||
                !e.currentTarget.hasPointerCapture(e.pointerId)
              )
                return;
              const el = ref.current!,
                r = e.currentTarget.getBoundingClientRect(),
                point = horizontal ? e.clientX - r.left : e.clientY - r.top;
              const pos =
                (drag.current.offset + point - drag.current.point) /
                Math.max(1, (horizontal ? r.width : r.height) - bar.size);
              if (horizontal)
                el.scrollLeft = (bar.reverse ? pos - 1 : pos) * bar.range;
              else el.scrollTop = pos * bar.range;
            }}
            onLostPointerCapture={() => {
              drag.current = null;
              setActive(false);
              reveal();
            }}
          >
            <span
              style={
                horizontal
                  ? { width: bar.size, left: bar.offset }
                  : { height: bar.size, top: bar.offset }
              }
            />
          </div>
        )}
      </div>
    </section>
  );
}
