"use client";
import { useState, useRef, useEffect, type ReactNode } from "react";
import { motion } from "motion/react";
import { presets, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import s from "./sortable-data-table.module.css";
export type SortOrder = { key: string; direction: "asc" | "desc" };
export type SortColumn<T> = {
  key: string;
  label: string;
  value: (row: T) => string | number;
  render?: (row: T) => ReactNode;
  compare?: (a: T, b: T) => number;
  sortable?: boolean;
};
export type SortableDataTableProps<T> = {
  rows: T[];
  columns: SortColumn<T>[];
  rowKey: (row: T) => string;
  caption: string;
  defaultSort?: SortOrder;
  onSortChange?: (v: SortOrder) => void;
  onSelectionChange?: (keys: string[]) => void;
};
export function SortableDataTable<T>({
  rows,
  columns,
  rowKey,
  caption,
  defaultSort,
  onSortChange,
  onSelectionChange,
}: SortableDataTableProps<T>) {
  const [sort, order] = useState(defaultSort),
    [keys, pick] = useState<string[]>([]),
    reduce = useReducedMotion(),
    all = useRef<HTMLInputElement>(null);
  const col = columns.find((c) => c.key === sort?.key),
    ids = rows.map(rowKey),
    selected = ids.filter((x) => keys.includes(x)),
    sorted = col
      ? [...rows].sort((a, b) => {
          const x = col.value(a),
            y = col.value(b);
          return (
            (sort?.direction === "desc" ? -1 : 1) *
            (col.compare?.(a, b) ??
              (typeof x === "number" && typeof y === "number"
                ? x - y
                : String(x).localeCompare(String(y), undefined, {
                    numeric: true,
                  })))
          );
        })
      : rows;
  useEffect(() => {
    if (all.current)
      all.current.indeterminate =
        selected.length > 0 && selected.length < rows.length;
  }, [selected.length, rows.length]);
  function choose(v: string[]) {
    pick(v);
    onSelectionChange?.(v);
  }
  return (
    <div
      className={s.root}
      onKeyDown={(e) => {
        if (e.defaultPrevented || e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
        if (e.key === "Escape" && selected.length) {
          e.preventDefault();
          e.stopPropagation();
          choose([]);
          if ((e.target as HTMLElement).closest("footer")) all.current?.focus();
          return;
        }
        if (
          !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)
        )
          return;
        const list = Array.from(
            e.currentTarget.querySelectorAll<HTMLElement>(
              e.key === "ArrowLeft" || e.key === "ArrowRight"
                ? "thead input,thead button"
                : "input[type=checkbox]:enabled",
            ),
          ),
          i = list.indexOf(e.target as HTMLElement);
        if (i >= 0) {
          e.stopPropagation();
          e.preventDefault();
          list[
            i + (["ArrowLeft", "ArrowUp"].includes(e.key) ? -1 : 1)
          ]?.focus();
        }
      }}
    >
      <div className={s.scroll}>
        <table aria-label={caption}>
          <thead>
            <tr>
              <th scope="col">
                <input
                  type="checkbox"
                  aria-label="Select all"
                  ref={all}
                  checked={!!ids.length && selected.length === ids.length}
                  disabled={!ids.length}
                  onChange={(e) => choose(e.target.checked ? ids : [])}
                />
              </th>
              {columns.map((c) => {
                const dir = c === col ? sort?.direction : undefined;
                return (
                  <th
                    scope="col"
                    key={c.key}
                    aria-sort={
                      dir
                        ? dir === "asc"
                          ? "ascending"
                          : "descending"
                        : undefined
                    }
                  >
                    {c.sortable === false ? (
                      c.label
                    ) : (
                      <button
                        type="button"
                        aria-label={"Sort by " + c.label}
                        onClick={() => {
                          const v: SortOrder = {
                            key: c.key,
                            direction: dir === "asc" ? "desc" : "asc",
                          };
                          order(v);
                          onSortChange?.(v);
                        }}
                      >
                        {c.label}
                        {dir && (
                          <motion.span
                            animate={{ rotate: dir === "asc" ? 0 : 180 }}
                            transition={reduce ? instant : presets.snappy}
                          >
                            ↑
                          </motion.span>
                        )}
                      </button>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {sorted.map((row) => {
              const id = rowKey(row),
                checked = selected.includes(id),
                flip = () =>
                  choose(
                    checked
                      ? selected.filter((x) => x !== id)
                      : [...selected, id],
                  );
              return (
                <motion.tr
                  key={id}
                  layout={reduce ? false : "position"}
                  transition={reduce ? instant : presets.smooth}
                  data-picked={checked}
                  onClick={(e) => {
                    if (
                      !(e.target as HTMLElement).closest(
                        "a,input,button,label,select,textarea,[contenteditable],[role=button],[role=link]",
                      )
                    )
                      flip();
                  }}
                >
                  <td>
                    <input
                      type="checkbox"
                      aria-label={"Select " + (columns[0]?.value(row) ?? id)}
                      checked={checked}
                      onChange={flip}
                    />
                  </td>
                  {columns.map((c) => (
                    <td key={c.key} data-label={c.label}>
                      {c.render ? c.render(row) : c.value(row)}
                    </td>
                  ))}
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <footer className={s.caption}>
        <span role="status">
          {selected.length
            ? selected.length + " selected"
            : rows.length + " rows"}
          {col
            ? " · " +
              col.label +
              " " +
              (sort?.direction === "asc" ? "ascending" : "descending")
            : ""}
        </span>
        {!!selected.length && (
          <button
            type="button"
            onClick={() => {
              choose([]);
              all.current?.focus();
            }}
          >
            Clear
          </button>
        )}
      </footer>
    </div>
  );
}
const projects = [
  { name: "Docs refresh", owner: "Maya Li", status: "Done", score: 97 },
  { name: "App redesign", owner: "Arun Shah", status: "Review", score: 92 },
  {
    name: "Billing migration",
    owner: "Eli Nash",
    status: "On track",
    score: 86,
  },
  { name: "Mobile setup", owner: "Anna Kim", status: "On track", score: 86 },
  { name: "Analytics", owner: "Jon Park", status: "At risk", score: 64 },
];
export function SortableDataTablePreview() {
  return (
    <div className={s.frame}>
      <SortableDataTable
        caption="Project health"
        rows={projects}
        rowKey={(r) => r.name}
        columns={[
          { key: "name", label: "Project", value: (r) => r.name },
          { key: "owner", label: "Owner", value: (r) => r.owner },
          {
            key: "status",
            label: "Status",
            value: (r) => r.status,
            render: (r) => <span className={s.pill}>{r.status}</span>,
          },
          { key: "score", label: "Score", value: (r) => r.score },
        ]}
        defaultSort={{ key: "score", direction: "desc" }}
      />
    </div>
  );
}
