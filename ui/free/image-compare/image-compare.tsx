"use client";
import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { presets, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import { useBound, limit } from "../interaction";
import { MoveHorizontal, MoveVertical } from "lucide-react";
import "../foundation.css";
import s from "../controls.module.css";

export type ImageCompareProps = {
  label: string;
  value?: number;
  defaultValue?: number;
  onChange?: (next: number) => void;
  disabled?: boolean;
  before: string;
  after: string;
  vertical?: boolean;
  labels?: [string, string];
  aspectRatio?: string;
  beforeFilter?: string;
};
export function ImageCompare({
  label,
  value,
  defaultValue,
  onChange,
  disabled,
  before,
  after,
  vertical,
  labels,
  aspectRatio,
  beforeFilter,
}: ImageCompareProps) {
  const [v, set] = useBound(value, defaultValue ?? 50, onChange),
    pct = Number.isFinite(v) ? limit(v) : 50,
    reduce = useReducedMotion(),
    [drag, hold] = useState(false),
    [failed, error] = useState(false);
  const track = vertical ? "top" : "left",
    span = pct + "%",
    captions = labels ?? ["Before", "After"];
  useEffect(() => error(false), [before, after]);
  const sample = useRef({ t: 0, pos: 0, speed: 0 }),
    [bump, kick] = useState(0);
  function move(e: React.PointerEvent<HTMLInputElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const pos = limit(
      100 *
        (vertical
          ? (e.clientY - r.top) / r.height
          : (e.clientX - r.left) / r.width),
    );
    const prev = sample.current,
      dt = e.timeStamp - prev.t;
    sample.current = {
      pos,
      t: e.timeStamp,
      speed:
        e.type === "pointermove" && dt > 0 && dt < 100
          ? (pos - prev.pos) / dt
          : 0,
    };
    set(Math.round(pos));
  }
  return (
    <div className={s.root}>
      <div className={s.split}>
        <strong style={{ opacity: pct < 8 ? 0.45 : 1 }}>{captions[0]}</strong>
        <output>{span}</output>
        <strong style={{ opacity: pct > 92 ? 0.45 : 1 }}>{captions[1]}</strong>
      </div>
      <div
        className={s.cover}
        data-settle={!reduce && !drag}
        style={{ aspectRatio: aspectRatio ?? "16/10" }}
      >
        {[after, before].map((url, i) => (
          <img
            key={i}
            src={url}
            alt={captions[1 - i]}
            onError={() => error(true)}
            draggable={false}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              filter: i ? beforeFilter : undefined,
              clipPath: i
                ? "inset(" +
                  (vertical
                    ? "0 0 " + (100 - pct) + "% 0"
                    : "0 " + (100 - pct) + "% 0 0") +
                  ")"
                : undefined,
            }}
          />
        ))}
        <span
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            background: "white",
            width: vertical ? "100%" : 2,
            height: vertical ? 2 : "100%",
            [track]: span,
          }}
        />
        <motion.span
          style={{
            position: "absolute",
            left: vertical ? "50%" : span,
            top: vertical ? span : "50%",
            x: "-50%",
            y: "-50%",
            display: "grid",
            placeItems: "center",
            background: "var(--paper)",
            borderRadius: 25,
          }}
          key={bump}
          initial={bump && !reduce ? { scale: 0.85 } : false}
          animate={{
            scale: 1,
            width: drag && !vertical ? 52 : 36,
            height: drag && vertical ? 52 : 36,
          }}
          transition={reduce ? instant : presets.responsive}
        >
          {vertical ? <MoveVertical size={18} /> : <MoveHorizontal size={18} />}
        </motion.span>
        <input
          type="range"
          aria-orientation={vertical ? "vertical" : "horizontal"}
          disabled={disabled}
          className={s.compare}
          style={{ touchAction: "none" }}
          aria-label={label}
          value={pct}
          onChange={(e) => {
            if (!drag) set(+e.target.value);
          }}
          onDoubleClick={() => set(50)}
          onPointerDown={(e) => {
            if (disabled || !e.isPrimary || e.button !== 0) return;
            e.preventDefault();
            e.currentTarget.focus({ preventScroll: true });
            e.currentTarget.setPointerCapture(e.pointerId);
            hold(true);
            move(e);
          }}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e);
          }}
          onPointerUp={(e) => {
            const { pos, t, speed } = sample.current;
            if (
              !reduce &&
              e.currentTarget.hasPointerCapture(e.pointerId) &&
              e.timeStamp - t < 65 &&
              Math.abs(speed) > 0.025
            ) {
              set(
                Math.round(limit(pos + Math.max(-8, Math.min(8, speed * 24)))),
              );
            }
          }}
          onLostPointerCapture={() => hold(false)}
          onPointerCancel={() => hold(false)}
          onKeyDown={(e) => {
            const by = e.shiftKey ? 10 : 1;
            const delta: Record<string, number> = {
              ArrowRight: by,
              ArrowLeft: -by,
              ArrowUp: vertical ? -by : by,
              ArrowDown: vertical ? by : -by,
              PageUp: 10,
              PageDown: -10,
              Home: -100,
              End: 100,
            };
            if (!e.nativeEvent.isComposing && Object.hasOwn(delta, e.key)) {
              e.preventDefault();
              const next = limit(pct + delta[e.key]);
              if (next === pct && !reduce) kick((v) => v + 1);
              set(next);
            }
          }}
        />
      </div>
      {failed && <small role="alert">Image unavailable</small>}
    </div>
  );
}
