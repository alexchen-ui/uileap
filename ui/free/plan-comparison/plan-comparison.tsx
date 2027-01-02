"use client";
import { useId, useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { presets, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import s from "./plan-comparison.module.css";
import { animate } from "motion/react";
const defaults = [
  ["Projects", "Unlimited", "Unlimited"],
  ["Workspaces", "1", "Unlimited"],
  ["Guest seats", "5", "Unlimited"],
  ["History", "30 days", "Forever"],
  ["Approvals", "No", "Yes"],
  ["Custom roles", "No", "Yes"],
  ["Export", "Yes", "Yes"],
  ["Support", "Email", "Priority"],
];
type Plan = { name: string; monthly: number; yearly: number };
export type PlanComparisonProps = {
  plans?: [Plan, Plan];
  features?: string[][];
  onSelect?: (name: string, annual: boolean) => void;
};
const formatPrice = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
function Price({ value }: { value: number }) {
  const reduce = useReducedMotion(),
    node = useRef<HTMLSpanElement>(null),
    last = useRef(value);
  useEffect(() => {
    const el = node.current!;
    if (reduce) {
      last.current = value;
      el.textContent = formatPrice.format(value);
      return;
    }
    const player = animate(last.current, value, {
      ...presets.smooth,
      onUpdate: (v) => {
        last.current = v;
        el.textContent = Number.isInteger(value) ? String(Math.round(v)) : formatPrice.format(v);
      },
    });
    return () => player.stop();
  }, [value, reduce]);
  return (
    <span aria-live="polite" aria-atomic="true">
      <span className={s.heading} aria-hidden>
        $<span ref={node}>{formatPrice.format(last.current)}</span>
      </span>
      <span className={s.caption}>
        <span className={s.hidden}>USD {formatPrice.format(value)}</span> per seat / mo
      </span>
    </span>
  );
}
export function PlanComparison({
  plans = [
    { name: "Team", monthly: 13, yearly: 10 },
    { name: "Studio", monthly: 27, yearly: 22 },
  ],
  features = defaults,
  onSelect,
}: PlanComparisonProps) {
  const [annual, set] = useState(false),
    [only, filter] = useState(false),
    [all, expand] = useState(false),
    [selected, pick] = useState(-1);
  const reduce = useReducedMotion(),
    id = useId(),
    spring = reduce ? instant : presets.smooth;
  const list = features.filter((x) => !only || x[1] !== x[2]);
  return (
    <section className={s.root} aria-labelledby={id}>
      <h2 className={s.heading} id={id}>
        Compare plans
      </h2>
      <div className={s.line}>
        <div>
          {["Monthly", "Yearly"].map((x, i) => (
            <button
              type="button"
              key={x}
              aria-pressed={annual === !!i}
              onClick={() => {
                if (annual !== !!i) pick(-1);
                set(!!i);
              }}
            >
              {x}
            </button>
          ))}
        </div>
        <span className={s.caption}>
          {annual ? "Billed annually" : "Billed month to month"}
        </span>
      </div>
      <div className={s.line}>
        {list.length} features
        <button
          type="button"
          role="switch"
          aria-checked={only}
          onClick={() => filter(!only)}
        >
          Differences only{" "}
          <span className={s.track}>
            <motion.span
              initial={false}
              animate={{ x: only ? 14 : 0 }}
              transition={spring}
            />
          </span>
        </button>
      </div>
      <div role="table" aria-label="Plan features">
        <div className={s.grid} role="row">
          <div role="columnheader">Features</div>
          {plans.map((p, i) => (
            <div
              key={i}
              role="columnheader"
              className={selected === i ? s.picked : undefined}
            >
              <strong>{p.name}</strong>
              <Price value={annual ? p.yearly : p.monthly} />
              <button
                type="button"
                className={
                  (selected < 0 ? 1 : selected) === i ? s.primary : undefined
                }
                aria-pressed={selected === i}
                onClick={() => {
                  pick(i);
                  onSelect?.(p.name, annual);
                }}
              >
                Select {p.name}
              </button>
              {selected === i && (
                <motion.div
                  className={s.rail}
                  layoutId={id + "rail"}
                  transition={spring}
                />
              )}
            </div>
          ))}
        </div>
        <div id={id + "rows"} role="rowgroup">
          <AnimatePresence initial={false}>
            {list.slice(0, all ? undefined : 5).map(([label, ...values]) => (
              <motion.div
                key={label}
                className={s.grid}
                role="row"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={spring}
              >
                <div role="rowheader" className={s.title}>
                  {label}
                </div>
                {plans.map((p, i) => (
                  <div
                    role="cell"
                    key={p.name}
                    className={selected === i ? s.picked : undefined}
                  >
                    <span className={s.caption}>{p.name}</span>
                    {values[i]}
                  </div>
                ))}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
      <div className={s.line}>
        <span role="status">
          {plans[selected]
            ? plans[selected].name + " selected"
            : "USD per seat"}
        </span>
        {list.length > 5 && (
          <button
            type="button"
            aria-controls={id + "rows"}
            aria-expanded={all}
            onClick={() => expand(!all)}
          >
            {all ? "Show less" : "Show all " + list.length}
          </button>
        )}
      </div>
    </section>
  );
}
export function PlanComparisonPreview() {
  return (
    <div className={s.frame}>
      <PlanComparison />
    </div>
  );
}
