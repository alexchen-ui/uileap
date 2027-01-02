"use client";
import { timing } from "../../motion";
import "../foundation.css";
import {
  forwardRef,
  useEffect,
  useRef,
  useImperativeHandle,
  type CSSProperties,
} from "react";
import { useReducedMotion } from "../../use-reduced-motion";
export type WaveTextProps = {
  text: string;
  variant?: "wave" | "bounce" | "scatter";
  as?: "h1" | "h2" | "h3" | "h4" | "p" | "span" | "div";
  trigger?: "hover" | "in-view" | "both" | "manual";
  amplitude?: number;
  stagger?: number;
  color?: string;
  className?: string;
  style?: CSSProperties;
};
export type WaveTextHandle = { play: (from?: number) => void };
export const WaveText = forwardRef<WaveTextHandle, WaveTextProps>(
  function WaveText(
    {
      text,
      variant = "wave",
      as: Tag = "span",
      trigger = "both",
      amplitude = 0.4,
      stagger = 0.032,
      color = "var(--ms-free-text-secondary,currentColor)",
      className,
      style,
    },
    ref,
  ) {
    const reduced = useReducedMotion(),
      line = useRef<HTMLSpanElement>(null),
      last = useRef(-1),
      run = useRef<(i: number, near?: boolean) => void>(() => {});
    useImperativeHandle(
      ref,
      () => ({ play: (from = 0) => run.current(from) }),
      [],
    );
    useEffect(() => {
      const el = line.current!;
      if (reduced || typeof el.animate !== "function") {
        run.current = () => {};
        return;
      }
      const nodes = Array.from(
        el.querySelectorAll<HTMLElement>("[data-letter]"),
      );
      const anims = new Map<number, Animation>();
      run.current = (i, near = false) => {
        const origin = Number.isFinite(i) ? Math.max(0, Math.min(nodes.length - 1, Math.trunc(i))) : 0;
        nodes.forEach((node, j) => {
          const d = j - origin;
          if (near && Math.abs(d) > 2) return;
          const h = (Number.isFinite(amplitude) ? amplitude : 0.4) * (near ? 0.72 : 1),
            side = Math.sign(d) || 1,
            home = "translate(0em,0em) rotate(0deg) scale(1,1)";
          const arc =
            variant === "bounce"
              ? [
                  "translateY(0em) scale(1,1)",
                  `translateY(-${h}em) scale(.94,1.1)`,
                  "translateY(0em) scale(1.14,.84)",
                  `translateY(-${h * 0.19}em) scale(.98,1.03)`,
                  "translateY(0em) scale(1,1)",
                ]
              : [
                  home,
                  variant === "wave"
                    ? `translate(0em,-${h}em) rotate(${side * 9}deg) scale(1,1)`
                    : `translate(${Math.sin(j * 13) * h}em,${Math.cos(j * 23) * h * 1.35}em) rotate(${Math.sin(j + 1) * 40}deg) scale(1,1)`,
                  `translate(0em,${h * 0.1}em) rotate(${-side * 2}deg) scale(1,1)`,
                  home,
                ];
          const old = anims.get(j),
            base = "inherit";
          if (old && old.playState === "running")
            arc[0] = getComputedStyle(node).transform;
          old?.cancel();
          const frames = arc.map((transform, index) => ({
            transform,
            color: index === 1 ? color : base,
            easing: variant === "bounce" && index % 2 ? "ease-in" : "ease-out",
          }));
          anims.set(
            j,
            node.animate(frames, {
              duration:
                (variant === "bounce"
                  ? timing.count
                  : timing.count - timing.fade) * 1000,
              delay: Math.abs(d) * (Number.isFinite(stagger) ? Math.max(0, stagger) : 0.032) * 1000,
              fill: "backwards",
            }),
          );
        });
      };
      let observer: IntersectionObserver | undefined;
      if ((trigger === "both" || trigger === "in-view") && typeof IntersectionObserver !== "undefined") {
        observer = new IntersectionObserver(
          (entries) => {
            if (entries[0].intersectionRatio >= 0.6) {
              observer?.disconnect();
              run.current(0);
            }
          },
          { threshold: 0.6 },
        );
        observer.observe(el);
      }
      return () => {
        observer?.disconnect();
        anims.forEach((a) => a.cancel());
        last.current = -1;
      };
    }, [text, variant, trigger, amplitude, stagger, color, reduced, Tag]);
    const segmenter = typeof Intl.Segmenter === "function" ? new Intl.Segmenter() : null;
    let id = 0;
    return (
      <Tag className={className} style={style}>
        <span
          style={{
            position: "absolute",
            width: 1,
            height: 1,
            overflow: "hidden",
            clipPath: "inset(50%)",
          }}
        >
          {text}
        </span>
        <span
          ref={line}
          aria-hidden
          style={{
            display: "inline-block",
            touchAction: "pan-y",
            maxWidth: "100%",
            whiteSpace: "pre-wrap",
          }}
          onPointerCancel={() => (last.current = -1)}
          onPointerLeave={() => (last.current = -1)}
          onPointerUp={(e) => {
            if (e.pointerType === "touch") last.current = -1;
          }}
          onPointerDown={(e) => {
            if (
              e.pointerType === "touch" &&
              (trigger === "both" || trigger === "hover")
            ) {
              const node = (e.target as HTMLElement).closest<HTMLElement>(
                "[data-letter]",
              );
              if (node) {
                last.current = Number(node.dataset.letter);
                run.current(last.current);
              }
            }
          }}
          onPointerMove={(e) => {
            if (trigger !== "hover" && trigger !== "both") return;
            const hit = document
              .elementFromPoint(e.clientX, e.clientY)
              ?.closest<HTMLElement>("[data-letter]");
            if (!hit || !line.current?.contains(hit)) return;
            const i = Number(hit.dataset.letter);
            if (i !== last.current) {
              run.current(i, last.current !== -1);
              last.current = i;
            }
          }}
        >
          {text.split(/(\s+)/).map((part, w) =>
            /^\s+$/.test(part) ? (
              part
            ) : (
              <span
                key={w}
                style={{ display: "inline-block", maxWidth: "100%", overflowWrap: "anywhere" }}
              >
                {Array.from(
                  segmenter?.segment(part) ?? [{ segment: part, index: 0, input: part }],
                  ({ segment }) => (
                    <span
                      key={id}
                      data-letter={id++}
                      style={{ display: "inline-block" }}
                    >
                      {segment}
                    </span>
                  ),
                )}
              </span>
            ),
          )}
        </span>
      </Tag>
    );
  },
);
