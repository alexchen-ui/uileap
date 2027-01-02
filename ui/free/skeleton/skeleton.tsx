"use client";
import { motion, AnimatePresence } from "motion/react";
import { presets, instant, durations } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import s from "../controls.module.css";

export type SkeletonProps = {
  loading: boolean;
  children: React.ReactNode;
  height?: number;
  avatar?: boolean;
  lines?: number;
  label?: string;
};
export function Skeleton({
  loading,
  children,
  height,
  avatar,
  lines,
  label,
}: SkeletonProps) {
  const reduce = useReducedMotion();
  return (
    <div className={s.root}>
      <motion.div
        layout={reduce ? false : "size"}
        transition={presets.smooth}
        className={s.card}
        aria-busy={loading}
        style={{
          minHeight: height && Number.isFinite(height) && height > 0 ? height : undefined,
          overflow: "hidden",
          alignContent: "center",
        }}
      >
        <AnimatePresence initial={false} mode="popLayout">
          {loading ? (
            <motion.div
              key="pending"
              role="status"
              aria-label={label ?? "Loading"}
              className={s.row}
              exit={{ opacity: 0 }}
              transition={reduce ? instant : presets.snappy}
            >
              {avatar && (
                <span
                  className={s.skeleton}
                  style={{ flex: "none", width: 40, height: 40, borderRadius: 40 }}
                />
              )}
              <div className={s.stack} style={{ minWidth: 0, flex: 1 }}>
                {Array.from({ length: lines !== undefined && Number.isFinite(lines) ? Math.min(100, Math.max(1, Math.trunc(lines))) : 3 }, (_, i) => (
                  <span
                    key={i}
                    className={s.skeleton}
                    style={{
                      height: 12,
                      width: [68, 100, 82][i % 3] + "%",
                      animationDelay: i * durations.fast + "s",
                    }}
                  />
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="content"
              className={s.stack}
              initial={{ opacity: 0, y: reduce ? 0 : 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={reduce ? instant : presets.smooth}
            >
              {children}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
