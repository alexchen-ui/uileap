"use client";
import { motion } from "motion/react";
import { presets, instant, durations } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import { Flip } from "../interaction";
import "../foundation.css";
import s from "../controls.module.css";

export type StatusDotProps = {
  status: string;
  label?: string;
  showLabel?: boolean;
  pulse?: boolean;
  announce?: boolean;
  size?: number;
  color?: string;
};
export function StatusDot({
  status,
  label,
  showLabel,
  pulse,
  announce,
  size,
  color,
}: StatusDotProps) {
  const x = status.trim().toLowerCase(),
    reduce = useReducedMotion(),
    live = x === "online" || x === "busy",
    d = size !== undefined && Number.isFinite(size) && size > 0 ? size : 10;
  return (
    <div className={s.root} style={{ width: "fit-content" }}>
      <motion.span
        layout={!reduce}
        transition={presets.morph}
        className={s.row}
        role={announce === false ? "img" : "status"}
        aria-label={label ?? status}
      >
        <span
          style={{
            display: "grid",
            position: "relative",
            color: color ?? "currentColor",
            flex: "none",
            width: d,
            height: d,
          }}
        >
          {live && pulse !== false && !reduce && (
            <motion.span
              aria-hidden
              style={{
                position: "absolute",
                inset: 0,
                background: "currentColor",
                borderRadius: "50%",
              }}
              animate={{ scale: [1, 2.6, 2.6], opacity: [0.25, 0, 0] }}
              transition={{ duration: durations.spin * 3.5, repeat: Infinity }}
            />
          )}
          <motion.span
            aria-hidden
            style={{
              border: "2px solid currentColor",
              background:
                x === "away"
                  ? "linear-gradient(90deg,currentColor 50%,transparent 50%)"
                  : undefined,
            }}
            animate={{
              rotate: x === "degraded" ? 45 : 0,
              borderRadius: x === "busy" || x === "degraded" ? "22%" : "50%",
              backgroundColor: live ? "currentColor" : "transparent",
            }}
            transition={reduce ? instant : presets.morph}
          />
        </span>
        {showLabel !== false && <Flip>{label ?? status}</Flip>}
      </motion.span>
    </div>
  );
}
