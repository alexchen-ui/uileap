"use client";

import * as React from "react";
import { motion } from "motion/react";
import { useReducedMotion } from "../../use-reduced-motion";
import { easeOut, instant, presets } from "../../motion";
import "../foundation.css";
import styles from "./carousel.module.css";

export interface CarouselProps {
  /** Accessible name for the carousel region. */
  label: string;
  /** Slides rendered in order; each direct child becomes one slide. */
  children: React.ReactNode;
  /** Controlled active slide index. Pair with `onIndexChange`. */
  index?: number;
  /** Initial uncontrolled active slide index. Defaults to `0`. */
  defaultIndex?: number;
  /** Called whenever the active slide index changes. */
  onIndexChange?: (index: number) => void;
  /** CSS length for each slide width (container-query aware). Defaults to `"min(80cqw, 340px)"`. */
  slideSize?: string;
  /** Accessible label generator for each slide and its indicator tab. */
  slideLabel?: (index: number, count: number) => string;
  /** Auto-rotation dwell duration in milliseconds. Enables the play/pause control when provided. */
  interval?: number;
  /** Whether auto-rotation begins playing on mount (requires `interval`). Defaults to `false`. */
  autoplay?: boolean;
  /** Optional UILeap loop wrap-around for Prev/Next buttons and keyboard arrows. Defaults to `false`. */
  loop?: boolean;
  /** Optional root class name. */
  className?: string;
}

const DEFAULT_SLIDE_LABEL = (index: number, count: number) =>
  `${index + 1} of ${count}`;

export function Carousel({
  label,
  children,
  index: controlledIndex,
  defaultIndex = 0,
  onIndexChange,
  slideSize = "min(80cqw, 340px)",
  slideLabel = DEFAULT_SLIDE_LABEL,
  interval,
  autoplay = false,
  loop = false,
  className,
}: CarouselProps) {
  const reduced = useReducedMotion();
  const instanceId = React.useId();
  const slides = React.useMemo(
    () => React.Children.toArray(children),
    [children],
  );
  const count = slides.length;

  const clampIndex = React.useCallback(
    (value: number) => {
      if (count <= 0) return 0;
      return Math.max(0, Math.min(count - 1, value));
    },
    [count],
  );

  const isControlled = controlledIndex !== undefined;
  const [uncontrolledIndex, setUncontrolledIndex] = React.useState(() =>
    clampIndex(defaultIndex),
  );
  const activeIndex = clampIndex(
    isControlled ? controlledIndex : uncontrolledIndex,
  );

  const [isPlaying, setIsPlaying] = React.useState(() =>
    Boolean(interval && autoplay),
  );
  const [isHovered, setIsHovered] = React.useState(false);
  const [isFocused, setIsFocused] = React.useState(false);
  const [isDragging, setIsDragging] = React.useState(false);
  const [isVisible, setIsVisible] = React.useState(true);
  const [isTabVisible, setIsTabVisible] = React.useState(true);
  const [dragOffsetPx, setDragOffsetPx] = React.useState(0);
  const [slideWidthPx, setSlideWidthPx] = React.useState(256);
  const [announcement, setAnnouncement] = React.useState("");

  const rootRef = React.useRef<HTMLElement | null>(null);
  const viewportRef = React.useRef<HTMLDivElement | null>(null);
  const firstSlideRef = React.useRef<HTMLDivElement | null>(null);
  const dragRef = React.useRef<{
    pointerId: number;
    startX: number;
    lastX: number;
    lastTime: number;
    vx: number;
  } | null>(null);

  const setIndex = React.useCallback(
    (next: number) => {
      if (count <= 0) return;
      const clamped = clampIndex(next);
      if (!isControlled) {
        setUncontrolledIndex(clamped);
      }
      if (clamped !== activeIndex) {
        onIndexChange?.(clamped);
        setAnnouncement(`Slide ${slideLabel(clamped, count)}`);
      }
    },
    [count, clampIndex, isControlled, activeIndex, onIndexChange, slideLabel],
  );

  const goPrev = React.useCallback(() => {
    if (count <= 1) return;
    if (activeIndex === 0) {
      if (loop) setIndex(count - 1);
      return;
    }
    setIndex(activeIndex - 1);
  }, [count, activeIndex, loop, setIndex]);

  const goNext = React.useCallback(() => {
    if (count <= 1) return;
    if (activeIndex === count - 1) {
      if (loop) setIndex(0);
      return;
    }
    setIndex(activeIndex + 1);
  }, [count, activeIndex, loop, setIndex]);

  // Measure actual rendered slide width for accurate drag & centering
  React.useEffect(() => {
    const el = firstSlideRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    // Neighbouring slides are scaled. Measure layout width, not the transformed rectangle.
    const update = () => {
      if (el.offsetWidth > 0) setSlideWidthPx(el.offsetWidth);
    };
    update();
    const observer = new ResizeObserver(([entry]) => {
      const width = entry.borderBoxSize?.[0]?.inlineSize;
      if (width) setSlideWidthPx(width);
      else update();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [slideSize, count]);

  // Pause when scrolled out of viewport
  React.useEffect(() => {
    const node = rootRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        setIsVisible(entries.some((entry) => entry.isIntersecting));
      },
      { threshold: 0.2 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Pause when browser tab is hidden
  React.useEffect(() => {
    const onVisibility = () =>
      setIsTabVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const canAutoRotate =
    Boolean(interval && interval > 0) &&
    isPlaying &&
    !reduced &&
    !isHovered &&
    !isFocused &&
    !isDragging &&
    isVisible &&
    isTabVisible &&
    count > 1;

  React.useEffect(() => {
    if (!canAutoRotate || !interval) return;
    const timer = window.setTimeout(() => {
      const next = activeIndex + 1 >= count ? 0 : activeIndex + 1;
      setIndex(next);
    }, interval);
    return () => window.clearTimeout(timer);
  }, [canAutoRotate, interval, activeIndex, count, setIndex]);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (count <= 1 || !event.isPrimary || event.button !== 0 ||
        (event.target as Element).closest("input,textarea,select,button,a,[contenteditable]")) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      lastX: event.clientX,
      lastTime: performance.now(),
      vx: 0,
    };
    setIsDragging(true);
    setDragOffsetPx(0);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const now = performance.now();
    const dt = Math.max(1, now - drag.lastTime);
    drag.vx = (event.clientX - drag.lastX) / dt;
    drag.lastX = event.clientX;
    drag.lastTime = now;

    let dx = event.clientX - drag.startX;
    if (
      (activeIndex === 0 && dx > 0) ||
      (activeIndex === count - 1 && dx < 0)
    ) {
      dx *= 0.35;
    }
    setDragOffsetPx(dx);
  };

  const finishDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    setIsDragging(false);
    setDragOffsetPx(0);
    if (event.type !== "pointerup") return;
    if (performance.now() - drag.lastTime > 100) drag.vx = 0;

    const dx = event.clientX - drag.startX;
    const threshold = Math.max(44, slideWidthPx * 0.22);
    if (dx < -threshold || drag.vx < -0.45) {
      goNext();
    } else if (dx > threshold || drag.vx > 0.45) {
      goPrev();
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.defaultPrevented || event.nativeEvent.isComposing ||
        (event.target as Element).closest("input,textarea,select,[contenteditable]")) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goPrev();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goNext();
    } else if (event.key === "Home") {
      event.preventDefault();
      setIndex(0);
    } else if (event.key === "End") {
      event.preventDefault();
      setIndex(count - 1);
    }
  };

  const gapPx = 16;
  const stepPx = slideWidthPx + gapPx;
  const livePosition = activeIndex - dragOffsetPx / Math.max(stepPx, 1);

  return (
    <section
      ref={rootRef}
      className={[styles.root, className ?? ""].filter(Boolean).join(" ")}
      aria-roledescription="carousel"
      aria-label={label}
      style={{ "--carousel-slide-size": slideSize } as React.CSSProperties}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setIsFocused(false);
        }
      }}
      onKeyDown={handleKeyDown}
    >
      <div
        ref={viewportRef}
        className={styles.viewport}
        tabIndex={0}
        aria-label={`${label}, slide ${slideLabel(activeIndex, count)}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onLostPointerCapture={finishDrag}
      >
        <motion.div
          className={styles.track}
          animate={{
            x: `calc(50% - var(--carousel-slide-size) / 2 - ${activeIndex * stepPx - dragOffsetPx}px)`,
          }}
          transition={isDragging || reduced ? instant : presets.smooth}
        >
          {slides.map((child, idx) => {
            const distance = Math.min(1, Math.abs(idx - livePosition));
            const scale = 1 - distance * 0.1;
            const opacity = 1 - distance * 0.5;
            const isActive = idx === activeIndex;

            return (
              <motion.div
                key={idx}
                ref={idx === 0 ? firstSlideRef : undefined}
                id={`${instanceId}-slide-${idx}`}
                role="tabpanel"
                aria-roledescription="slide"
                aria-label={slideLabel(idx, count)}
                className={styles.slide}
                animate={{ scale, opacity }}
                transition={isDragging || reduced ? instant : presets.smooth}
                {...(!isActive ? { inert: true } : {})}
              >
                {child}
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      <div className={styles.controls}>
        <div className={styles.leftControls}>
          {interval && interval > 0 ? (
            <button
              type="button"
              className={styles.iconButton}
              aria-label={
                isPlaying ? "Stop slide rotation" : "Start slide rotation"
              }
              aria-pressed={isPlaying}
              disabled={reduced}
              onClick={() => setIsPlaying((prev) => !prev)}
            >
              {isPlaying && !reduced ? (
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <rect
                    x="4"
                    y="3"
                    width="2.75"
                    height="10"
                    rx="1"
                    fill="currentColor"
                  />
                  <rect
                    x="9.25"
                    y="3"
                    width="2.75"
                    height="10"
                    rx="1"
                    fill="currentColor"
                  />
                </svg>
              ) : (
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <path d="M5 3.4l7.5 4.6L5 12.6V3.4Z" fill="currentColor" />
                </svg>
              )}
            </button>
          ) : null}

          <div
            className={styles.tablist}
            role="tablist"
            aria-label="Choose a slide to display"
          >
            {slides.map((_, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`${instanceId}-slide-${idx}`}
                  aria-label={slideLabel(idx, count)}
                  tabIndex={isActive ? 0 : -1}
                  className={styles.dotButton}
                  onClick={() => setIndex(idx)}
                >
                  <span
                    className={styles.dotTrack}
                    data-active={isActive ? "true" : "false"}
                  >
                    <span className={styles.dotFill} />
                    {isActive && canAutoRotate && interval ? (
                      <motion.span
                        key={`${activeIndex}-${interval}`}
                        className={styles.dotDrain}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{
                          duration: interval / 1000,
                          ease: "linear",
                        }}
                      />
                    ) : null}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className={styles.navButtons}>
          <button
            type="button"
            className={styles.iconButton}
            aria-label="Previous slide"
            disabled={!loop && activeIndex === 0}
            onClick={goPrev}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M10 3.5L5.5 8l4.5 4.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <button
            type="button"
            className={styles.iconButton}
            aria-label="Next slide"
            disabled={!loop && activeIndex === count - 1}
            onClick={goNext}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M6 3.5L10.5 8 6 12.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>

      <div
        className={styles.srOnly}
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {announcement}
      </div>
    </section>
  );
}
