"use client";
import { useId, useState, useRef, useLayoutEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { presets, durations, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import s from "./comparison-table.module.css";
function cycle(
  e: React.KeyboardEvent<HTMLButtonElement>,
  i: number,
  count: number,
  go: (n: number) => void,
) {
  if (e.defaultPrevented || e.nativeEvent.isComposing || e.altKey || e.ctrlKey || e.metaKey) return;
  const n = (
    {
      Home: 0,
      End: count - 1,
      ArrowRight: (i + 1) % count,
      ArrowDown: (i + 1) % count,
      ArrowLeft: (i + count - 1) % count,
      ArrowUp: (i + count - 1) % count,
    } as Record<string, number>
  )[e.key];
  if (typeof n === "number") {
    e.preventDefault();
    e.currentTarget.parentElement?.querySelectorAll("button")[n]?.focus();
    go(n);
  }
}
type Cell = boolean | string;
export type ComparisonValue = Cell | { value: Cell; note?: string };
export type ComparisonColumn = {
  id: string;
  name: string;
  caption?: string;
  highlight?: boolean;
};
export type ComparisonRow = {
  id: string;
  feature: string;
  hint?: string;
  values: Record<string, ComparisonValue>;
};
export type ComparisonSection = {
  title: string;
  id: string;
  rows: ComparisonRow[];
};
type Action = {
  label: string;
  doneLabel?: string;
  href?: string;
  onClick?: () => void;
};
export type ComparisonTableProps = {
  columns?: ComparisonColumn[];
  sections?: ComparisonSection[];
  title?: string;
  description?: string;
  differencesOnly?: boolean;
  defaultDifferencesOnly?: boolean;
  onDifferencesOnlyChange?: (v: boolean) => void;
  compareWith?: string;
  onCompareWithChange?: (id: string) => void;
  cta?: Action;
  stickyTop?: number;
  maxHeight?: number | string;
  stackBelow?: number;
  className?: string;
};
const plans: ComparisonColumn[] = [
  "Orbit",
  "Legacy suite",
  "Spreadsheets",
  "Point tools",
].map((name, i) => ({
  name,
  id: String(i),
  caption: ["$10 per seat", "$24 per seat", "Free", "$16 per seat"][i],
  highlight: !i,
}));
function row(
  feature: string,
  values: ComparisonValue[],
  hint?: string,
): ComparisonRow {
  return {
    feature,
    id: feature,
    values: Object.fromEntries(values.map((v, i) => [String(i), v])),
    hint,
  };
}
const groups: ComparisonSection[] = [
  {
    id: "plan",
    title: "Planning",
    rows: [
      row("Projects", ["Unlimited", "Up to 50", "Unlimited", "Up to 10"]),
      row("Timeline", [true, true, "partial", true]),
      row(
        "Task links",
        [true, true, false, false],
        "Update dates when a task moves.",
      ),
      row("Templates", [true, true, true, true]),
    ],
  },
  {
    id: "team",
    title: "Teamwork",
    rows: [
      row("Guest access", [
        true,
        { value: "partial", note: "View only" },
        true,
        false,
      ]),
      row("Comments", [true, true, true, true]),
      row("Shared inbox", [true, false, false, "partial"]),
      row("Version history", ["1 year", "30 days", "90 days", "14 days"]),
    ],
  },
  {
    id: "access",
    title: "Administration",
    rows: [
      row("Single sign-on", [true, "partial", false, false]),
      row("Audit log", [true, true, false, false]),
      row("Priority support", [true, false, false, true]),
    ],
  },
];
function unpack(v?: ComparisonValue) {
  return v != null && typeof v === "object" ? v : { value: v, note: undefined };
}
function Mark({
  data,
  draw,
  index,
}: {
  data?: ComparisonValue;
  draw: boolean;
  index: number;
}) {
  const { value: v, note } = unpack(data);
  const label =
    v === true
      ? "Included"
      : v === false
        ? "Not included"
        : v === "partial"
          ? "Partial"
          : undefined;
  return (
    <>
      {label ? (
        <svg
          role="img"
          aria-label={label}
          width="17"
          height="17"
          viewBox="0 0 20 20"
          stroke="currentColor"
          fill="none"
          strokeWidth="1.6"
        >
          {v === true ? (
            <motion.path
              d="M3 10l5 5 9-10"
              initial={{ pathLength: draw ? 0 : 1 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true }}
              transition={
                draw
                  ? {
                      duration: durations.swap,
                      delay: Math.min(index, 6) * durations.waveStep,
                    }
                  : instant
              }
            />
          ) : v === false ? (
            <path d="M5 10h10" />
          ) : (
            <>
              <circle cx="10" cy="10" r="7" />
              <path fill="currentColor" d="M10 3v14A7 7 0 0 1 10 3" />
            </>
          )}
        </svg>
      ) : (
        (v ?? "Unknown")
      )}
      {note && <div className={s.caption}>{note}</div>}
    </>
  );
}
export function ComparisonTable({
  columns = plans,
  sections = groups,
  title = "How Orbit compares",
  description = "Sample monthly prices per seat.",
  defaultDifferencesOnly = false,
  differencesOnly,
  onDifferencesOnlyChange,
  compareWith,
  onCompareWithChange,
  cta,
  stickyTop = 0,
  maxHeight,
  stackBelow = 640,
  className = "",
}: ComparisonTableProps) {
  const root = useRef<HTMLElement>(null),
    id = useId(),
    reduce = useReducedMotion();
  const [small, resize] = useState(false),
    [selected, pick] = useState(""),
    [filtered, toggle] = useState(defaultDifferencesOnly),
    [done, finish] = useState(false);
  useLayoutEffect(() => {
    resize(root.current!.clientWidth < stackBelow);
    const obs = new ResizeObserver(([e]) =>
      resize(e.contentRect.width < stackBelow),
    );
    obs.observe(root.current!);
    return () => obs.disconnect();
  }, [stackBelow]);
  const own = columns.find((x) => x.highlight) ?? columns[0],
    rest = columns.filter((x) => x !== own),
    other = rest.find((x) => x.id === (compareWith ?? selected)) ?? rest[0];
  const visible = small && other ? [own, other] : columns;
  const only = differencesOnly ?? filtered;
  function go(n: number) {
    const key = rest[n].id;
    if (compareWith === undefined) pick(key);
    onCompareWithChange?.(key);
  }
  const spring = reduce ? instant : presets.smooth;
  const list = sections
    .map((g) => ({
      ...g,
      rows: g.rows.filter(
        (r) =>
          !only ||
          new Set(visible.map((x) => {
            const { value, note } = unpack(r.values[x.id]);
            return JSON.stringify([value, note || ""]);
          })).size > 1,
      ),
    }))
    .filter((g) => g.rows.length);
  const grid = {
    gridTemplateColumns:
      "1.15fr repeat(" + Math.max(1, visible.length) + ",minmax(0,1fr))",
  };
  function cell(x: ComparisonColumn) {
    return x === own ? s.featured : undefined;
  }
  return (
    <section
      className={s.root + " " + className}
      ref={root}
      aria-labelledby={id}
    >
      <h2 id={id} className={s.heading}>
        {title}
      </h2>
      <div className={s.top}>
        <span className={s.caption}>{description}</span>
        <label>
          Only differences
          <input
            type="checkbox"
            role="switch"
            checked={only}
            onChange={(e) => {
              if (differencesOnly === undefined) toggle(e.target.checked);
              onDifferencesOnlyChange?.(e.target.checked);
            }}
          />
          <span aria-hidden>
            <motion.span
              initial={false}
              animate={{ x: only ? 16 : 0 }}
              transition={spring}
            />
          </span>
        </label>
      </div>
      {small && rest.length > 1 && (
        <div
          role="radiogroup"
          aria-label="Compare against"
          className={s.picker + " " + s.caption}
        >
          {rest.map((x, i) => (
            <button
              key={x.id}
              role="radio"
              type="button"
              aria-checked={x === other}
              tabIndex={x === other ? 0 : -1}
              onClick={() => go(i)}
              onKeyDown={(e) => cycle(e, i, rest.length, go)}
            >
              {x.name}
            </button>
          ))}
        </div>
      )}
      <div
        role="region"
        aria-labelledby={id}
        tabIndex={maxHeight ? 0 : undefined}
        className={s.scroll}
        style={{ maxHeight, overflow: maxHeight ? "auto" : "visible" }}
      >
        <div role="table" aria-label={title}>
          <div
            role="row"
            className={s.head}
            style={{ ...grid, top: stickyTop }}
          >
            <div role="columnheader">Feature</div>
            {visible.map((x) => (
              <motion.div
                key={x.id}
                role="columnheader"
                className={cell(x)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={spring}
              >
                {x.name}
                <div className={s.caption}>{x.caption}</div>
              </motion.div>
            ))}
          </div>
          <AnimatePresence initial={false}>
            {list.map((g) => (
              <motion.div
                role="rowgroup"
                key={g.id}
                initial={{ height: 0 }}
                animate={{ height: "auto" }}
                exit={{ height: 0 }}
                transition={spring}
                style={{ overflow: "hidden" }}
              >
                <div role="row">
                  <div
                    role="rowheader"
                    className={s.caption}
                    aria-colspan={visible.length + 1}
                  >
                    {g.title}
                  </div>
                </div>
                <AnimatePresence initial={false}>
                  {g.rows.map((r, j) => (
                    <motion.div
                      key={r.id}
                      role="row"
                      style={{ ...grid, overflow: "hidden" }}
                      initial={{ height: 0 }}
                      animate={{ height: "auto" }}
                      exit={{ height: 0 }}
                      transition={spring}
                    >
                      <div role="rowheader">
                        {r.feature}
                        {r.hint && <div className={s.caption}>{r.hint}</div>}
                      </div>
                      {visible.map((x) => (
                        <motion.div
                          key={x.id}
                          role="cell"
                          className={cell(x)}
                          initial={{ scale: reduce ? 1 : 0.93, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={spring}
                        >
                          <Mark
                            data={r.values[x.id]}
                            draw={!reduce && x === own}
                            index={j}
                          />
                        </motion.div>
                      ))}
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        {!list.length && <p>No matching rows.</p>}
        <div className={s.legend}>
          {[true, "partial", false].map((v, i) => (
            <span className={s.caption} key={i}>
              <Mark data={v} draw={false} index={0} />
              {["Included", "Partial", "Not included"][i]}
            </span>
          ))}
        </div>
        {cta &&
          (cta.href ? (
            <a href={cta.href} onClick={cta.onClick}>
              {cta.label}
            </a>
          ) : (
            <button
              type="button"
              className={s.primary}
              aria-live="polite"
              onClick={() => {
                cta.onClick?.();
                finish(!done);
              }}
            >
              <motion.span
                key={String(done)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={spring}
              >
                {done ? (cta.doneLabel ?? "Done") : cta.label}
              </motion.span>
            </button>
          ))}
      </div>
      <div role="status" className={s.caption}>
        {only ? "Showing differences" : "Showing all features"}
      </div>
    </section>
  );
}
export function ComparisonTablePreview() {
  return (
    <div className={s.frame}>
      <ComparisonTable
        maxHeight="min(396px,72vh)"
        cta={{ label: "Start free trial", doneLabel: "Trial started" }}
      />
    </div>
  );
}
