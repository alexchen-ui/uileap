"use client";
import { useState, useRef } from "react";
import { motion } from "motion/react";
import { presets, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import s from "./tree-table.module.css";
export type ResourceRow = {
  id: string;
  name: string;
  resources: number;
  monthly: number;
  children?: ResourceRow[];
};
export type TreeTableProps = {
  rows: ResourceRow[];
  defaultExpanded?: string[];
  onSelectionChange?: (ids: string[]) => void;
  formatMoney?: (n: number) => string;
};
const currency = (n: number) => "$" + n.toLocaleString("en-US");
const leaves = (r: ResourceRow): ResourceRow[] =>
  r.children?.length ? r.children.flatMap(leaves) : [r];
type Key = "name" | "monthly" | "resources";
export function TreeTable({
  rows,
  defaultExpanded = [],
  onSelectionChange,
  formatMoney = currency,
}: TreeTableProps) {
  const [expanded, open] = useState(defaultExpanded),
    [picked, set] = useState<string[]>([]),
    [focus, mark] = useState(""),
    [sort, order] = useState<{ key: Key; asc: boolean }>(),
    refs = useRef(new Map<string, HTMLDivElement>()),
    reduce = useReducedMotion();
  const lines: {
      r: ResourceRow;
      level: number;
      parent: string;
      pos: number;
      size: number;
    }[] = [],
    parents: string[] = [];
  function visit(
    nodes: ResourceRow[],
    level: number,
    parent: string,
    show: boolean,
  ) {
    const sorted = sort
      ? [...nodes].sort(
          (a, b) =>
            (sort.asc ? 1 : -1) *
            (sort.key === "name"
              ? a.name.localeCompare(b.name)
              : a[sort.key] - b[sort.key]),
        )
      : nodes;
    sorted.forEach((r, i) => {
      if (show)
        lines.push({ r, level, parent, pos: i + 1, size: nodes.length });
      if (r.children?.length) {
        parents.push(r.id);
        visit(r.children, level + 1, r.id, show && expanded.includes(r.id));
      }
    });
  }
  visit(rows, 1, "", true);
  const all = rows.flatMap(leaves),
    chosen = all.filter((r) => picked.includes(r.id)),
    full = parents.length > 0 && parents.every((id) => expanded.includes(id)),
    current = lines.find((l) => l.r.id === focus)?.r.id ?? lines[0]?.r.id;
  function choose(next: string[]) {
    set(next);
    onSelectionChange?.(next);
  }
  function flip(items: ResourceRow[]) {
    const ids = items.map((r) => r.id);
    choose(
      ids.every((x) => picked.includes(x))
        ? picked.filter((x) => !ids.includes(x))
        : [...new Set([...picked, ...ids])],
    );
  }
  function check(items: ResourceRow[], label: string) {
    const n = items.filter((r) => picked.includes(r.id)).length;
    return (
      <button
        type="button"
        role="checkbox"
        disabled={!items.length}
        aria-label={"Select " + label}
        aria-checked={!n ? false : n === items.length ? true : "mixed"}
        tabIndex={items === all ? 0 : -1}
        onClick={(e) => {
          e.stopPropagation();
          flip(items);
        }}
      >
        <span>{!n ? "" : n === items.length ? "✓" : "−"}</span>
      </button>
    );
  }
  function move(id: string) {
    refs.current.get(id)?.focus();
  }
  return (
    <div className={s.root}>
      <div
        role="treegrid"
        aria-label="Resource spend"
        aria-multiselectable="true"
      >
        <div role="row">
          <div role="columnheader">
            {check(all, "all rows")}
            <button
              type="button"
              disabled={!parents.length}
              aria-label={full ? "Collapse all" : "Expand all"}
              onClick={() => {
                open(full ? [] : parents);
                mark("");
              }}
            >
              {full ? "−" : "+"}
            </button>
          </div>
          {(["name", "resources", "monthly"] as const).map((key) => (
            <div
              role="columnheader"
              key={key}
              aria-sort={
                sort?.key === key
                  ? sort.asc
                    ? "ascending"
                    : "descending"
                  : undefined
              }
            >
              <button
                type="button"
                onClick={() =>
                  order({ key, asc: sort?.key !== key || !sort.asc })
                }
              >
                {key[0].toUpperCase() + key.slice(1)}
                {sort?.key === key ? (sort.asc ? " ↑" : " ↓") : ""}
              </button>
            </div>
          ))}
        </div>
        {lines.map(({ r, level, parent, pos, size }, i) => {
          const list = leaves(r),
            folder = !!r.children?.length,
            shown = expanded.includes(r.id),
            toggle = () => {
              move(r.id);
              if (folder)
                open(
                  shown
                    ? expanded.filter((x) => x !== r.id)
                    : [...expanded, r.id],
                );
              else flip(list);
            };
          return (
            <motion.div
              layout={reduce ? false : "position"}
              initial={reduce ? false : { height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              transition={reduce ? instant : presets.snappy}
              role="row"
              aria-level={level}
              aria-posinset={pos}
              aria-setsize={size}
              aria-expanded={folder ? shown : undefined}
              aria-selected={list.every((x) => picked.includes(x.id))}
              key={r.id}
              tabIndex={current === r.id ? 0 : -1}
              ref={(el) => {
                if (el) refs.current.set(r.id, el);
                else refs.current.delete(r.id);
              }}
              onFocus={() => mark(r.id)}
              onClick={toggle}
              onKeyDown={(e) => {
                if (e.target !== e.currentTarget) return;
                if (e.defaultPrevented || e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
                switch (e.key) {
                  case "ArrowLeft":
                    if (folder && shown) toggle();
                    else move(parent);
                    break;
                  case "ArrowRight":
                    if (folder) {
                      if (shown) move(lines[i + 1].r.id);
                      else toggle();
                    }
                    break;
                  case "ArrowUp":
                    move(lines[i - 1]?.r.id);
                    break;
                  case "ArrowDown":
                    move(lines[i + 1]?.r.id);
                    break;
                  case "Home":
                    move(lines[0].r.id);
                    break;
                  case "End":
                    move(lines.at(-1)!.r.id);
                    break;
                  case "Enter":
                    toggle();
                    break;
                  case " ":
                    flip(list);
                    break;
                  default:
                    return;
                }
                e.preventDefault();
                e.stopPropagation();
              }}
            >
              <div role="gridcell">{check(list, r.name)}</div>
              <div
                role="gridcell"
                style={{ paddingInlineStart: Math.min(4, level - 1) * 10 }}
              >
                {folder && (
                  <motion.span
                    className={s.arrow}
                    animate={{ rotate: shown ? 90 : 0 }}
                    transition={reduce ? instant : presets.snappy}
                  >
                    ›
                  </motion.span>
                )}
                {r.name}
              </div>
              <div role="gridcell">{r.resources}</div>
              <div role="gridcell">{formatMoney(r.monthly)}</div>
            </motion.div>
          );
        })}
      </div>
      <footer>
        <span role="status" className={s.caption}>
          {!rows.length
            ? "No resources"
            : chosen.length
              ? chosen.length +
                " selected · " +
                formatMoney(chosen.reduce((a, r) => a + r.monthly, 0))
              : "Select rows to total spend"}
        </span>
        <button type="button" onClick={() => choose([])}>
          Clear
        </button>
        <button
          type="button"
          onClick={() => {
            choose([]);
            order(undefined);
            open(defaultExpanded);
            mark("");
          }}
        >
          Reset
        </button>
      </footer>
    </div>
  );
}
const row = (
  name: string,
  resources: number,
  monthly: number,
  children?: ResourceRow[],
) => ({ name, id: name, resources, monthly, children });
const example = [
  row("Platform", 48, 4450, [
    row("API gateway", 16, 2150, [
      row("api-prod", 12, 1840),
      row("api-staging", 4, 310),
    ]),
    row("Auth service", 8, 1180),
    row("Build runners", 24, 1120),
  ]),
  row("Data", 21, 4150, [row("Warehouse", 21, 4150)]),
  row("Growth", 7, 600, [row("Site", 7, 600)]),
  row("Legacy services", 4, 635),
];
export function TreeTablePreview() {
  return (
    <div className={s.frame}>
      <TreeTable rows={example} defaultExpanded={["Platform", "API gateway"]} />
    </div>
  );
}
