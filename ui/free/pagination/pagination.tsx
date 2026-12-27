"use client";
import { useEffect, useId } from "react";
import { motion } from "motion/react";
import { presets, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import { limit, Flip } from "../interaction";
import { ChevronLeft, ChevronRight } from "lucide-react";
import "../foundation.css";
import s from "../controls.module.css";

export type PaginationProps = {
  label: string;
  value: number;
  onChange: (page: number) => void;
  pages: number;
  windowSize?: number;
};
export function Pagination({
  label,
  value,
  onChange,
  pages,
  windowSize,
}: PaginationProps) {
  const id = useId(),
    reduce = useReducedMotion(),
    last = Math.max(0, Math.floor(pages)),
    page = last ? limit(Math.floor(value), 1, last) : 0,
    count = Math.min(last, Math.max(1, windowSize ?? 5)),
    start = limit(
      page - Math.floor(count / 2),
      1,
      Math.max(1, last - count + 1),
    );
  useEffect(() => {
    if (page !== value) onChange(page);
  }, [page, value, onChange]);
  return (
    <nav aria-label={label} className={s.root}>
      <output>
        Page {page} of {last}
      </output>
      <div className={s.split} style={{ gap: 2 }}>
        <button
          className={s.flat}
          type="button"
          disabled={page <= 1}
          aria-label="Previous page"
          onClick={() => onChange(page - 1)}
        >
          <ChevronLeft size={15} />
        </button>
        {Array.from({ length: count }, (_, i) => i + start).map((n) => (
          <motion.button
            layout={!reduce}
            transition={presets.morph}
            key={n}
            className={s.flat}
            type="button"
            style={{
              position: "relative",
              isolation: "isolate",
              flex: 1,
              background: "transparent",
              boxShadow: "none",
              paddingInline: 2,
            }}
            aria-current={page === n ? "page" : undefined}
            onClick={() => onChange(n)}
          >
            {page === n && (
              <motion.span
                className={s.indicator}
                layoutId={id}
                transition={reduce ? instant : presets.morph}
              />
            )}
            <Flip>{n}</Flip>
          </motion.button>
        ))}
        <button
          type="button"
          className={s.flat}
          disabled={page >= last}
          aria-label="Next page"
          onClick={() => onChange(page + 1)}
        >
          <ChevronRight size={15} />
        </button>
      </div>
    </nav>
  );
}
