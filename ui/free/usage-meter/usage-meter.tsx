"use client";
import { useRef, useState } from "react";
import { motion, useInView } from "motion/react";
import { presets, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import { useNavigation } from "../interaction";
import { AnimatedCounter } from "../animated-counter/animated-counter";
import "../foundation.css";
import s from "../controls.module.css";

export type UsageMeterProps = {
  label: string;
  animateOnView?: boolean;
  value?: number;
  limit: number;
  unit: string;
  segments?: { label: string; value: number; color?: string }[];
  warnAt?: number;
  decimals?: number;
};
export function UsageMeter({
  label,
  animateOnView = true,
  value,
  limit: quota,
  unit,
  segments,
  warnAt,
  decimals,
}: UsageMeterProps) {
  const limit = Number.isFinite(quota) ? Math.max(0, quota) : 0,
    items = (segments ?? [{ label, value: value ?? 0 }]).map((item) => ({
      ...item, value: Number.isFinite(item.value) ? Math.max(0, item.value) : 0,
    })),
    sum = items.reduce((a, x) => a + Math.max(0, x.value), 0),
    total = Math.max(limit, sum) || 1,
    [selected, set] = useState<string | null>(null),
    pin = items.findIndex(x => x.label === selected),
    [hover, preview] = useState(-1),
    nav = useNavigation(),
    reduce = useReducedMotion(),
    active = hover >= 0 ? hover : pin,
    digits = Math.min(8, Math.max(0, decimals ?? 0));
  const amount = useRef<HTMLDivElement>(null);
  const visible = useInView(amount, { once: true, amount: 0.6 });
  const ready = reduce || !animateOnView || visible;
  return (
    <div className={s.root}>
      <div className={s.card}>
        <div className={s.split}>
          <strong>{label}</strong>
          <output>
            {limit <= 0
              ? "No allowance"
              : Math.abs(limit - sum).toFixed(digits) +
                " " +
                unit +
                (sum > limit ? " over limit" : " left")}
          </output>
        </div>
        <div ref={amount} className={s.row}>
          <AnimatedCounter
            value={sum}
            decimals={digits}
            size="sm"
            animateOnView={animateOnView}
          />
          <small>
            of {limit} {unit} used
          </small>
        </div>
        <div
          className={s.track}
          aria-hidden
          style={{ position: "relative", gap: 0 }}
        >
          {items.map((x, i) => (
            <motion.span
              key={x.label}
              style={{ background: x.color ?? "var(--ink)" }}
              initial={false}
              animate={{
                width: (ready ? (Math.max(0, x.value) / total) * 100 : 0) + "%",
                opacity:
                  active >= 0
                    ? active === i
                      ? 1
                      : 0.18
                    : 1 - (i / Math.max(items.length, 1)) * 0.82,
              }}
              transition={reduce ? instant : presets.smooth}
            />
          ))}
          {sum > limit && (
            <span
              style={{
                position: "absolute",
                inset: 0,
                left: Math.max(0, (limit / total) * 100) + "%",
                borderLeft: "2px solid var(--paper)",
                background:
                  "repeating-linear-gradient(125deg,transparent 0 3px,var(--paper) 3px 5px)",
              }}
            />
          )}
        </div>
        {segments && (
          <div
            className={s.row}
            onKeyDown={(e) => {
          if (e.defaultPrevented || e.nativeEvent.isComposing || e.altKey || e.metaKey || e.ctrlKey) return;
          if (e.key === "Escape" && pin >= 0) {
            set(null);
            preview(-1);
            e.preventDefault();
          } else nav.move(e);
          if (e.defaultPrevented) e.stopPropagation();
        }}
            onPointerLeave={() => preview(-1)}
          >
            {items.map((x, i) => (
              <button
                data-nav
                key={x.label}
                type="button"
                className={s.small}
                aria-pressed={pin === i}
                tabIndex={Math.min(nav.focus ?? 0, items.length - 1) === i ? 0 : -1}
                onFocus={() => nav.set(i)}
                onPointerEnter={() => preview(i)}
                onClick={() => set(pin === i ? null : x.label)}
              >
                <span
                  className={s.swatch}
                  style={{
                    background: x.color ?? "currentColor",
                    opacity: 1 - (i / items.length) * 0.82,
                  }}
                />
                {x.label} {x.value}
              </button>
            ))}
          </div>
        )}
        {sum > 0 && sum >= limit * (warnAt ?? 0.9) && (
          <small role="status">
            {sum > limit ? "Storage limit exceeded" : "Close to the limit"}
          </small>
        )}
      </div>
    </div>
  );
}
