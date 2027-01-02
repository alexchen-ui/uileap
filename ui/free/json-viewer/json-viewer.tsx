"use client";
import { Field } from "../field";
import {
  useId,
  useMemo,
  useState,
  useRef,
  useEffect,
  type Ref,
  type ReactNode,
} from "react";
import {
  motion,
  AnimatePresence,
  animate,
  useMotionValue,
  useTransform,
} from "motion/react";
import { presets, durations, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import s from "./json-viewer.module.css";
export type JsonValueType =
  "string" | "object" | "number" | "boolean" | "array" | "null" | "other";
export type JsonViewerCopyDetail = {
  kind: "path" | "value";
  path: string;
  text: string;
};
type Item = { value: unknown; path: string; type: JsonValueType };
export type JsonViewerProps = {
  data: unknown;
  rootName?: string;
  defaultExpandDepth?: number;
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (paths: string[]) => void;
  searchable?: boolean;
  query?: string;
  defaultQuery?: string;
  onQueryChange?: (q: string) => void;
  pageSize?: number;
  copyable?: boolean;
  onCopy?: (d: JsonViewerCopyDetail) => void;
  onSelect?: (item: Item) => void;
  showPath?: boolean;
  maxHeight?: number | string;
  label?: string;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};
type NodeInfo = Item & {
  key: string;
  level: number;
  parent?: NodeInfo;
  pos: number;
  count: number;
  text: string;
  keys: string[];
  more?: boolean;
};
function node(
  value: unknown,
  key: string,
  pos = 1,
  parent?: NodeInfo,
): NodeInfo {
  const type: JsonValueType =
    value === null
      ? "null"
      : Array.isArray(value)
        ? "array"
        : typeof value === "object"
          ? "object"
          : typeof value === "number"
            ? "number"
            : typeof value === "boolean"
              ? "boolean"
              : typeof value === "string"
                ? "string"
                : "other";
  const path = !parent
    ? key
    : parent.path +
      (parent.type === "array"
        ? "[" + key + "]"
        : /^[a-zA-Z_$][\w$]*$/.test(key)
          ? "." + key
          : "[" + JSON.stringify(key) + "]");
  let cycle = false;
  for (let p = parent; p; p = p.parent) if (p.value === value) cycle = true;
  const keys =
      type === "object" || type === "array" ? Object.keys(value as object) : [],
    n = keys.length;
  return {
    type,
    value,
    key,
    path,
    keys: cycle ? [] : keys,
    level: parent ? parent.level + 1 : 1,
    parent,
    pos,
    count: parent?.keys.length ?? 1,
    text: cycle
      ? "[Circular]"
      : type === "array" || type === "object"
        ? n + (type === "array" ? " item" : " key") + (n === 1 ? "" : "s")
        : type === "string"
          ? JSON.stringify(value)
          : String(value),
  };
}
function child(p: NodeInfo, k: string, i: number) {
  return node((p.value as Record<string, unknown>)[k], k, i + 1, p);
}
function branches(n: NodeInfo, depth: number, list: string[] = []) {
  if (n.level <= depth && n.keys.length) {
    list.push(n.path);
    if (n.level < depth)
      n.keys.forEach((k, i) => branches(child(n, k, i), depth, list));
  }
  return list;
}
function Icon({ name }: { name: string }) {
  const paths: Record<string, string> = {
    value: "M9 9h11v11H9z M5 15H3V3h12v2",
    path: "M9 15l6-6M7 11l-2 2a4 4 0 0 0 6 6l2-2M17 13l2-2a4 4 0 0 0-6-6l-2 2",
    next: "m6 9 6 6 6-6",
    prev: "m6 15 6-6 6 6",
    expand: "M4 10V4h6m4 16h6v-6M4 4l6 6m4 4 6 6",
    collapse: "M4 10h6V4m4 16v-6h6M4 4l6 6m4 4 6 6",
    ok: "m4 12 5 5L20 6",
    fail: "M5 5l14 14M5 19 19 5",
    right: "m9 6 6 6-6 6",
  };
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      aria-hidden
    >
      <path d={paths[name]} />
    </svg>
  );
}
export function JsonViewer({
  data,
  rootName = "root",
  defaultExpandDepth = 1,
  expanded,
  defaultExpanded,
  onExpandedChange,
  searchable = true,
  query,
  defaultQuery = "",
  onQueryChange,
  pageSize = 50,
  copyable = true,
  onCopy,
  onSelect,
  showPath = true,
  maxHeight = 420,
  label = "JSON",
  className = "",
  ref,
}: JsonViewerProps) {
  const id = useId(),
    reduce = useReducedMotion(),
    root = useMemo(() => node(data, rootName), [data, rootName]),
    [own, set] = useState(
      () => defaultExpanded ?? branches(root, defaultExpandDepth),
    ),
    open = expanded ?? own;
  const [filter, change] = useState(defaultQuery),
    q = query ?? filter,
    term = q.trim().toLowerCase(),
    [pages, page] = useState<Record<string, number>>({}),
    limit = Number.isFinite(pageSize) ? Math.max(1, Math.floor(pageSize)) : 50;
  const [selected, choose] = useState(rootName),
    tree = useRef<HTMLDivElement>(null),
    [feedback, notify] = useState<{ key: string; ok: boolean } | null>(null),
    timer = useRef<number | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const [closed, hide] = useState<{ term: string; paths: string[] }>({
    term: "",
    paths: [],
  });
  const { rows, matches, visible } = useMemo(() => {
    const visible = new Set(open),
      rows: NodeInfo[] = [],
      matches: string[] = [],
      limits = { ...pages };
    function search(n: NodeInfo) {
      if (matches.length >= 2000) return;
      if (
        n.key.toLowerCase().includes(term) ||
        (!n.keys.length && n.text.toLowerCase().includes(term))
      ) {
        matches.push(n.path);
        for (let a = n; a.parent; a = a.parent) {
          const key = a.parent.path;
          visible.add(key);
          limits[key] = Math.max(limits[key] ?? limit, a.pos);
        }
      }
      for (let j = 0; j < n.keys.length && matches.length < 2000; j++)
        search(child(n, n.keys[j], j));
    }
    if (term) search(root);
    function visit(n: NodeInfo) {
      rows.push(n);
      if (!visible.has(n.path)) return;
      const cap = limits[n.path] ?? limit;
      n.keys.slice(0, cap).forEach((k, i) => visit(child(n, k, i)));
      if (cap < n.keys.length)
        rows.push({
          ...n,
          parent: n,
          path: n.path + "#more",
          level: n.level + 1,
          key: "Show more",
          more: true,
          keys: [],
          text: String(n.keys.length - cap) + " more",
          pos: cap + 1,
          count: n.keys.length,
        });
    }
    if (term && closed.term === term)
      for (const path of closed.paths) visible.delete(path);
    visit(root);
    return { rows, matches, visible };
  }, [root, open, term, pages, limit, closed]);
  const current = rows.find((n) => n.path === selected) ?? root,
    match = matches.indexOf(current.path),
    quick = reduce || rows.length > 400;
  function focus(n: NodeInfo, move = true) {
    if (!n) return;
    choose(n.path);
    if (!move && !n.more)
      onSelect?.({ path: n.path, type: n.type, value: n.value });
    const el = tree.current?.children[rows.indexOf(n)] as
      HTMLElement | undefined;
    if (move) el?.focus({ preventScroll: true });
    const viewport = tree.current;
    if (viewport && el) {
      const row = el.getBoundingClientRect();
      const box = viewport.getBoundingClientRect();
      if (row.top < box.top) viewport.scrollTop += row.top - box.top;
      else if (row.bottom > box.bottom) viewport.scrollTop += row.bottom - box.bottom;
    }
  }
  function update(v: string[]) {
    if (!expanded) set(v);
    onExpandedChange?.(v);
  }
  function toggle(n: NodeInfo) {
    if (n.more && n.parent) {
      const key = n.parent.path;
      page({ ...pages, [key]: n.pos - 1 + limit });
      requestAnimationFrame(() => {
        (tree.current?.children[rows.indexOf(n)] as HTMLElement)?.focus();
      });
      return;
    }
    if (n.keys.length) {
      const isOpen = visible.has(n.path);
      if (term)
        hide({
          term,
          paths: isOpen
            ? [...closed.paths, n.path]
            : closed.paths.filter((x) => x !== n.path),
        });
      update(
        isOpen
          ? open.filter((x) => x !== n.path)
          : [...new Set([...open, n.path])],
      );
    }
  }
  const pendingMatch = useRef<string | null>(null);
  useEffect(() => {
    const path = pendingMatch.current;
    if (path === null) return;
    pendingMatch.current = null;
    const target = rows.find(row => row.path === path);
    if (target) focus(target, false);
  }, [rows]);
  function jump(step: number) {
    const target =
      matches[
        match < 0
          ? step > 0
            ? 0
            : matches.length - 1
          : (match + step + matches.length) % matches.length
      ];
    const n = rows.find((r) => r.path === target);
    if (n) focus(n, false);
    else if (target !== undefined) {
      // A user may have collapsed a matching branch since the last search.
      pendingMatch.current = target;
      hide({ term, paths: [] });
    }
  }
  function input(v: string) {
    hide({ term: v.trim().toLowerCase(), paths: [] });
    if (query === undefined) change(v);
    onQueryChange?.(v);
  }
  async function copy(n: NodeInfo, kind: "path" | "value") {
    let ok = false;
    try {
      const text =
        kind === "path"
          ? n.path
          : typeof n.value === "string"
            ? n.value
            : (JSON.stringify(n.value, null, 2) ?? String(n.value));
      await navigator.clipboard.writeText(text);
      ok = true;
      onCopy?.({ kind, text, path: n.path });
    } catch {}
    notify({ key: n.path + kind, ok });
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => notify(null), 1600);
  }
  function action(n: NodeInfo, kind: "path" | "value", footer = false) {
    const result = feedback?.key === n.path + kind ? feedback : null;
    return (
      <button
        type="button"
        aria-label={"Copy " + kind}
        tabIndex={footer ? 0 : -1}
        onMouseDown={(e) => e.preventDefault()}
        onClick={(e) => {
          e.stopPropagation();
          void copy(n, kind);
        }}
      >
        <motion.span
          key={String(result?.ok)}
          initial={quick ? false : { scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={presets.snappy}
        >
          <Icon name={result ? (result.ok ? "ok" : "fail") : kind} />
        </motion.span>
      </button>
    );
  }
  function mark(v: string) {
    const start = term ? v.toLowerCase().indexOf(term) : -1;
    return start < 0 ? (
      v
    ) : (
      <>
        {v.slice(0, start)}
        <mark>{v.slice(start, start + term.length)}</mark>
        {v.slice(start + term.length)}
      </>
    );
  }
  return (
    <div ref={ref} className={s.root + " " + className}>
      <div className={s.tools}>
        {searchable && (
          <>
            <Field inline id={id} label="Search JSON">
              <input
                id={id}
                placeholder="Search JSON"
                value={q}
                onChange={(e) => input(e.target.value)}
                onKeyDown={(e) => {
                  if (e.defaultPrevented || e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
                  if (e.key === "Escape" && q) {
                    e.preventDefault();
                    e.stopPropagation();
                    input("");
                  }
                  if (e.key === "Enter") {
                    e.preventDefault();
                    e.stopPropagation();
                    jump(e.shiftKey ? -1 : 1);
                  }
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    e.stopPropagation();
                    focus(current);
                  }
                }}
              />
            </Field>
            {term && (
              <>
                <span aria-live="polite" className={s.caption}>
                  {match < 0 ? String(matches.length) : (match + 1) + "/" + matches.length}
                </span>
                <button
                  type="button"
                  aria-label="Previous match"
                  onClick={() => jump(-1)}
                >
                  <Icon name="prev" />
                </button>
                <button
                  type="button"
                  aria-label="Next match"
                  onClick={() => jump(1)}
                >
                  <Icon name="next" />
                </button>
              </>
            )}
          </>
        )}
        <button
          type="button"
          aria-label="Expand all"
          onClick={() => {
            hide({ term, paths: [] });
            update(branches(root, Infinity));
          }}
        >
          <Icon name="expand" />
        </button>
        <button
          type="button"
          aria-label="Collapse all"
          onClick={() => {
            hide({ term, paths: [...visible].filter((x) => x !== root.path) });
            page({});
            update([root.path]);
            choose(root.path);
          }}
        >
          <Icon name="collapse" />
        </button>
      </div>
      <div
        ref={tree}
        className={s.tree}
        style={{ maxHeight }}
        role="tree"
        aria-label={label}
      >
        {rows.map((n, i) => {
          const active = n === current,
            isOpen = visible.has(n.path),
            branch = n.keys.length > 0;
          return (
            <motion.div
              key={n.path}
              className={s.line}
              initial={quick ? false : { height: 0, opacity: 0 }}
              animate={{ height: 30, opacity: 1 }}
              transition={quick ? instant : presets.snappy}
              style={{
                paddingLeft:
                  "min(45%, calc(4px + " + (n.level - 1) + " * var(--indent)))",
              }}
              role="treeitem"
              aria-label={n.key + ", " + n.type + ", " + n.text}
              aria-level={n.level}
              aria-posinset={n.pos}
              aria-setsize={n.count}
              aria-expanded={branch ? isOpen : undefined}
              aria-selected={active}
              tabIndex={active ? 0 : -1}
              onFocus={(e) => {
                if (e.target === e.currentTarget && !active) {
                  choose(n.path);
                  if (!n.more)
                    onSelect?.({ path: n.path, type: n.type, value: n.value });
                }
              }}
              onClick={() => {
                focus(n);
                toggle(n);
              }}
              onKeyDown={(e) => {
                if (e.target !== e.currentTarget) return;
                if (e.defaultPrevented || e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229 || e.altKey) return;
                if ((e.ctrlKey || e.metaKey || e.shiftKey) && e.key.toLowerCase() !== "c") return;
                let dest = i;
                switch (e.key) {
                  case "Home":
                    dest = 0;
                    break;
                  case "End":
                    dest = rows.length - 1;
                    break;
                  case "ArrowUp":
                    dest--;
                    break;
                  case "ArrowDown":
                    dest++;
                    break;
                  case "ArrowRight":
                    if (branch && !isOpen) toggle(n);
                    else if (isOpen) dest++;
                    break;
                  case "ArrowLeft":
                    if (branch && isOpen) toggle(n);
                    else if (n.parent) focus(n.parent);
                    break;
                  case "Enter":
                  case " ":
                    toggle(n);
                    break;
                  default:
                    if (
                      copyable &&
                      !n.more &&
                      (e.ctrlKey || e.metaKey) &&
                      e.key.toLowerCase() === "c" &&
                      !window.getSelection()?.toString()
                    )
                      void copy(n, e.shiftKey ? "path" : "value");
                    else return;
                }
                e.preventDefault();
                e.stopPropagation();
                if (dest !== i && rows[dest]) focus(rows[dest]);
              }}
            >
              {active && (
                <motion.div
                  className={s.bg}
                  layoutId={quick ? undefined : id}
                  transition={presets.snappy}
                />
              )}
              <span className={s.arrow}>
                {branch && <Icon name={isOpen ? "next" : "right"} />}
              </span>
              <span className={s.key} title={n.key}>
                {mark(n.key)}
              </span>
              {!branch && !n.more && ":"}
              <span className={s.val} data-type={n.type} title={n.text}>
                {mark(n.text)}
              </span>
              {copyable && !n.more && (
                <span className={s.actions}>
                  {action(n, "value")}
                  {action(n, "path")}
                </span>
              )}
            </motion.div>
          );
        })}
      </div>
      {showPath && (
        <div className={s.tools}>
          <span className={s.val} title={current.path}>
            {current.path}
          </span>
          <span className={s.type}>{current.type}</span>
          {copyable && action(current, "path", true)}
        </div>
      )}
      <span className={s.sr} role="status">
        {feedback ? (feedback.ok ? "Copied" : "Copy failed") : ""}
      </span>
    </div>
  );
}
const order = {
  id: "ord_K92",
  object: "order",
  status: "fulfilled",
  livemode: false,
  created: 1757851200,
  currency: "usd",
  amount_total: 48600,
  customer: { name: "Maya Park", address: { city: "Lisbon" } },
  items: [
    { name: "Lamp", price: 21600 },
    { name: "Rug", price: 27000 },
  ],
  shipping: { service: "Express" },
  discount: null,
  metadata: { "gift wrap": true },
  events: Array.from({ length: 180 }, (_, i) => ({
    id: i,
    type: i === 65 ? "refund" : "update",
  })),
};
export function JsonViewerPreview() {
  return (
    <div className={s.frame}>
      <div className={s.head}>
        <span className={s.title}>GET</span> /orders/ord_K92{" "}
        <span className={s.caption}>200 OK · 84 ms</span>
      </div>
      <JsonViewer data={order} rootName="order" maxHeight={340} />
      <div className={s.caption}>Search for refund</div>
    </div>
  );
}
