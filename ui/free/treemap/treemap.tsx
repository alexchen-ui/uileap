"use client";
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
import s from "./treemap.module.css";
const tone = (i: number) =>
  i === 0
    ? "var(--studio-fill)"
    : "color-mix(in srgb,var(--ms-free-foreground) " +
      [76, 49, 62, 36, 23, 84][(i - 1) % 6] +
      "%,var(--ms-free-surface))";
export type TreemapNode = {
  id: string;
  label: string;
  value?: number;
  color?: number;
  children?: TreemapNode[];
};
export type TreemapProps = {
  data: TreemapNode;
  label: string;
  formatValue?: (v: number) => string;
  colorLabel?: string;
  formatColor?: (v: number) => string;
  colorDomain?: [number, number];
  focus?: string;
  defaultFocus?: string;
  onFocusChange?: (id: string) => void;
  height?: number;
  emptyLabel?: string;
  className?: string;
};
type Branch = {
  id: string;
  name: string;
  path: string[];
  value: number;
  measure?: number;
  group: number;
  kids: Branch[];
};
type Box = { x: number; y: number; w: number; h: number };
function tree(root: TreemapNode) {
  const nodes = new Map<string, Branch>();
  function visit(n: TreemapNode, path: string[], group: number): Branch {
    const kids = (n.children ?? [])
      .map((child, i) => visit(child, [...path, n.id], path.length ? group : i))
      .sort((a, b) => b.value - a.value);
    const value = kids.length
      ? kids.reduce((z, k) => z + k.value, 0)
      : Math.max(0, Number.isFinite(n.value) ? n.value! : 0);
    const measured = kids.filter((v) => v.measure != null),
      weight = measured.reduce((v, k) => v + k.value, 0);
    const measure = Number.isFinite(n.color)
      ? n.color
      : weight
        ? measured.reduce((v, k) => v + k.value * k.measure!, 0) / weight
        : undefined;
    const item = { id: n.id, name: n.label, value, measure, path, kids, group };
    nodes.set(n.id, item);
    return item;
  }
  const top = visit(root, [], 0);
  return { top, nodes };
}
// Bisect along the longest edge at the nearest cumulative half.
function divide(items: Branch[], rect: Box, out: Map<string, Box>) {
  const list = items.filter((v) => v.value > 0);
  if (!list.length) return;
  if (list.length === 1) {
    out.set(list[0].id, rect);
    return;
  }
  const sum = list.reduce((a, v) => a + v.value, 0);
  let i = 1,
    left = list[0].value;
  while (
    i < list.length - 1 &&
    Math.abs(sum / 2 - left - list[i].value) < Math.abs(sum / 2 - left)
  )
    left += list[i++].value;
  const wide = rect.w > rect.h,
    span = wide ? "w" : "h",
    axis = wide ? "x" : "y",
    cut = (rect[span] * left) / sum;
  divide(list.slice(0, i), { ...rect, [span]: cut }, out);
  divide(
    list.slice(i),
    { ...rect, [axis]: rect[axis] + cut, [span]: rect[span] - cut },
    out,
  );
}
export function Treemap({
  data,
  label,
  formatValue = (n) => n.toLocaleString("en-US"),
  formatColor = String,
  colorLabel,
  colorDomain,
  focus,
  defaultFocus,
  onFocusChange,
  height = 420,
  emptyLabel = "No data yet",
  className = "",
}: TreemapProps) {
  const { nodes, top } = useMemo(() => tree(data), [data]),
    [own, set] = useState(defaultFocus),
    [active, read] = useState<string | null>(null),
    reduce = useReducedMotion(),
    stage = useRef<HTMLDivElement>(null),
    [width, resize] = useState(400);
  useEffect(() => {
    const e = stage.current!;
    const update = () => resize(e.clientWidth);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(e);
    return () => ro.disconnect();
  }, []);
  const target = nodes.get(focus ?? own ?? top.id),
    root = target?.value ? target : top,
    trail = [...root.path, root.id].map((k) => nodes.get(k)!),
    current = nodes.get(active ?? "");
  const values = Array.from(nodes.values()).flatMap((n) =>
    n.measure != null && !n.kids.length ? [n.measure] : [],
  );
  const [lo, hi] =
    colorDomain ??
    (values.length ? [Math.min(...values), Math.max(...values)] : [0, 1]);
  const rects = new Map<string, Box>(),
    area = { x: 0, y: 0, w: width, h: height };
  const tiles = (root.kids.length ? root.kids : [root]).filter(
    (d) => d.value > 0,
  );
  divide(tiles, area, rects);
  for (const n of tiles) {
    const b = rects.get(n.id)!,
      header = b.w > 82 && b.h > 69 ? 23 : 0;
    if (b.h > header + 8 && b.w > 12)
      divide(
        n.kids,
        { x: b.x + 2, y: b.y + header + 1, w: b.w - 4, h: b.h - header - 3 },
        rects,
      );
  }
  const visible = Array.from(rects.keys()).map((k) => nodes.get(k)!);
  const transition = reduce ? instant : presets.morph;
  const path = (item: Branch) =>
    [...item.path.slice(1).map((v) => nodes.get(v)!.name), item.name].join(
      " / ",
    );
  const share = (v: Branch) =>
    (
      (v.value / (nodes.get(v.path.at(-1) ?? "")?.value || top.value || 1)) *
      100
    ).toFixed(1) + "%";
  const groupOf = (item: Branch) =>
    tiles.find((v) => item === v || item.path.includes(v.id))!;
  const [last, track] = useState({ id: root.id, rects, area });
  if (
    last.id !== root.id ||
    last.area.w !== width ||
    last.area.h !== height ||
    last.rects.size !== rects.size ||
    Array.from(rects).some(
      ([key, v]) =>
        last.rects.get(key)?.w !== v.w ||
        last.rects.get(key)?.h !== v.h ||
        last.rects.get(key)?.x !== v.x ||
        last.rects.get(key)?.y !== v.y,
    )
  )
    track({ id: root.id, rects, area });
  const [zoom, setZoom] = useState({ start: area, finish: area });
  if (last.id !== root.id)
    setZoom({
      start: last.rects.get(root.id) ?? last.area,
      finish: rects.get(last.id) ?? area,
    });
  function project(tile: Box, from: Box, to: Box) {
    return {
      left: to.x + ((tile.x - from.x) * to.w) / Math.max(1, from.w),
      top: to.y + ((tile.y - from.y) * to.h) / Math.max(1, from.h),
      width: (tile.w * to.w) / Math.max(1, from.w),
      height: (tile.h * to.h) / Math.max(1, from.h),
    };
  }
  function go(v: Branch) {
    set(v.id);
    read(null);
    onFocusChange?.(v.id);
    stage.current?.focus({ preventScroll: true });
  }
  function shade(v: Branch) {
    const t =
      v.measure == null
        ? 0.42
        : Math.max(0, Math.min(1, (v.measure - lo) / (hi - lo || 1)));
    const hue = [
      "var(--ms-chart-primary,var(--studio-fill))",
      "var(--ms-chart-secondary,#7968c6)",
      "var(--ms-chart-tertiary,#cf892a)",
      "var(--ms-chart-fourth,#15958e)",
    ][v.group % 4];
    return (
      "color-mix(in srgb," +
      hue +
      " " +
      (14 + 28 * t) +
      "%,var(--ms-free-surface))"
    );
  }
  const focusTile = current && rects.has(current.id) ? current : null;
  return (
    <figure aria-label={label} className={s.chart + " " + className}>
      <div className={s.row}>
        <nav aria-label="Chart path">
          {trail.map((v, i) => (
            <motion.span
              initial={reduce ? false : { x: -6, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={transition}
              key={v.id}
            >
              {i > 0 && " / "}
              {v === root ? (
                <span aria-current="page">{v.name}</span>
              ) : (
                <button type="button" onClick={() => go(v)}>
                  {v.name}
                </button>
              )}
            </motion.span>
          ))}
        </nav>
        <motion.strong
          key={root.id + root.value}
          initial={reduce ? false : { y: 5, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={transition}
        >
          {formatValue(root.value)}
        </motion.strong>
      </div>
      <div
        ref={stage}
        role="group"
        aria-label={
          label +
          ", " +
          root.name +
          ". Arrow keys move between tiles. Enter zooms in. Escape zooms out."
        }
        tabIndex={tiles.length ? 0 : -1}
        className={s.map}
        style={{ height }}
        onBlur={() => read(null)}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") read(null);
        }}
        onKeyDown={(e) => {
          if (e.defaultPrevented || e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
          if (!tiles.length) return;
          const from = focusTile ? groupOf(focusTile) : tiles[0];
          if (["Backspace", "Escape"].includes(e.key)) {
            if (trail.length === 1 && !focusTile) return;
            e.preventDefault();
            e.stopPropagation();
            if (trail.length > 1) go(trail[trail.length - 2]);
            else read(null);
            return;
          }
          if (["Enter", " "].includes(e.key)) {
            e.preventDefault();
            e.stopPropagation();
            if (from.kids.length) go(from);
            else read(from.id);
            return;
          }
          if (e.key === "Home" || e.key === "End") {
            e.preventDefault();
            e.stopPropagation();
            read(tiles[e.key === "Home" ? 0 : tiles.length - 1].id);
            return;
          }
          if (!e.key.startsWith("Arrow")) return;
          e.preventDefault();
          e.stopPropagation();
          const b = rects.get(from.id)!,
            vertical = ["ArrowUp", "ArrowDown"].includes(e.key),
            sign = ["ArrowLeft", "ArrowUp"].includes(e.key) ? -1 : 1;
          let score = Infinity,
            choice = from;
          for (const v of tiles) {
            const a = rects.get(v.id)!,
              dx = a.x + a.w / 2 - b.x - b.w / 2,
              dy = a.y + a.h / 2 - b.y - b.h / 2,
              front = sign * (vertical ? dy : dx),
              dist = front + Math.abs(vertical ? dx : dy) * 2;
            if (front > 0 && dist < score) {
              choice = v;
              score = dist;
            }
          }
          read(choice.id);
        }}
      >
        {!tiles.length && emptyLabel}
        <AnimatePresence initial={false} custom={zoom}>
          {visible.map((v) => {
            const b = rects.get(v.id)!,
              parent = groupOf(v),
              head = v === parent && v.kids.length > 0,
              hot = focusTile && groupOf(focusTile) !== parent;
            const box = {
              left: b.x + 1,
              top: b.y + 1,
              width: Math.max(0, b.w - 2),
              height: Math.max(0, b.h - 2),
            };
            return (
              <motion.div
                key={v.id}
                aria-hidden
                data-node={v.id}
                className={s.tile}
                style={{
                  background: shade(v),
                  cursor: parent.kids.length ? "zoom-in" : "pointer",
                  zIndex: head ? 0 : 1,
                }}
                initial={
                  reduce
                    ? false
                    : { ...project(b, zoom.finish, zoom.start), opacity: 0 }
                }
                animate={{ ...box, opacity: hot ? 0.5 : 1 }}
                variants={{
                  depart: (z: typeof zoom) => ({
                    ...project(b, z.start, z.finish),
                    opacity: 0,
                    pointerEvents: "none" as const,
                  }),
                }}
                exit="depart"
                transition={transition}
                onPointerMove={(e) => {
                  if (e.isPrimary && e.pointerType === "mouse" && !e.buttons) read(v.id);
                }}
                onClick={() => {
                  stage.current?.focus({ preventScroll: true });
                  if (parent.kids.length) go(parent);
                  else read(v.id === active ? null : v.id);
                }}
              >
                {b.w > (head ? 82 : 45) && b.h > (head ? 69 : 21) && (
                  <div className={head ? s.branch : s.name}>
                    <span>{v.name}</span>
                    {(head ? b.w > 150 : b.h > 42 && b.w > 56) && (
                      <span>{formatValue(v.value)}</span>
                    )}
                  </div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
        {focusTile && (
          <div
            className={s.tip}
            role="tooltip"
            style={{
              top: rects.get(focusTile.id)!.y > height / 2 ? 6 : "auto",
              bottom: rects.get(focusTile.id)!.y > height / 2 ? "auto" : 6,
              left: 6,
              maxWidth: "95%",
            }}
          >
            {path(focusTile)} · {formatValue(focusTile.value)} ·{" "}
            {share(focusTile)}
            {colorLabel && focusTile.measure != null && (
              <div>
                {colorLabel} {formatColor(focusTile.measure)}
              </div>
            )}
          </div>
        )}
      </div>
      {colorLabel && values.length > 0 && (
        <div className={s.key}>
          {colorLabel} <span>{formatColor(lo)}</span>
          {Array.from({ length: 6 }, (_, i) => (
            <i
              key={i}
              className={s.dot}
              style={{ background: tone(0), opacity: (i + 1) / 7 }}
            />
          ))}
          {formatColor(hi)}
        </div>
      )}
      <div className={s.sr}>
        <span role="status">
          {focusTile
            ? [
                path(focusTile),
                formatValue(focusTile.value),
                share(focusTile),
                focusTile.measure != null ? formatColor(focusTile.measure) : "",
              ].join(", ")
            : root.name}
        </span>
        <table>
          <caption>{label}</caption>
          <thead>
            <tr>
              <th>Path</th>
              <th>Value</th>
              <th>Share of parent</th>
              <th>{colorLabel}</th>
            </tr>
          </thead>
          <tbody>
            {Array.from(nodes.values())
              .filter((v) => v !== top)
              .map((v) => (
                <tr key={v.id}>
                  <th>{path(v)}</th>
                  <td>{formatValue(v.value)}</td>
                  <td>{share(v)}</td>
                  <td>{v.measure != null && formatColor(v.measure)}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
const regions = [
  ["North America", ["United States", "Canada", "Mexico"], [18.4, 2.1, 0.9]],
  [
    "Europe",
    ["Germany", "UK", "France", "Nordics", "Netherlands", "Spain"],
    [4.1, 3.9, 2.2, 1.6, 1.3, 1],
  ],
  [
    "APAC",
    ["Japan", "Australia", "India", "South Korea"],
    [2.8, 1.7, 1.4, 1.1],
  ],
  ["LATAM", ["Brazil", "Chile"], [1.8, 0.2]],
] as const;
export function TreemapPreview() {
  const [size, pick] = useState(0),
    [metric, change] = useState(0);
  const data = useMemo(
    () => ({
      id: "all",
      label: "All regions",
      children: regions.map(([label, names, amounts], r) => ({
        label,
        id: label,
        children: names.map((name, i) => ({
          id: name,
          label: name,
          children: ["Team", "Business", "Enterprise"].map((plan, p) => ({
            id: name + plan,
            label: plan,
            value: size
              ? Math.round(amounts[i] * (145 - 38 * p + i * 3))
              : amounts[i] * [0.22, 0.38, 0.4][p],
            color: metric
              ? 80 + ((r * 4 + i * 5 + p * 2) % 20)
              : 8 + ((r * 17 + i * 7 + p * 11) % 57),
          })),
        })),
      })),
    }),
    [size, metric],
  );
  function tabs(
    options: string[],
    chosen: number,
    select: (n: number) => void,
  ) {
    return (
      <div className={s.tab}>
        {options.map((v, i) => (
          <button
            type="button"
            key={v}
            aria-pressed={chosen === i}
            onClick={() => select(i)}
          >
            {v}
          </button>
        ))}
      </div>
    );
  }
  return (
    <div className={s.frame}>
      <div className={s.header}>
        <strong>{size ? "Customers" : "Revenue"} by region</strong>
        {tabs(["ARR", "Customers"], size, pick)}
        {tabs(["Growth", "Retention"], metric, change)}
      </div>
      <Treemap
        label={size ? "Customers" : "Annual recurring revenue"}
        data={data}
        formatValue={(n) =>
          size ? n.toLocaleString("en-US") : "$" + n.toFixed(1) + "M"
        }
        colorLabel={metric ? "Retention" : "Growth"}
        formatColor={(v) => (metric ? "" : "+") + Math.round(v) + "%"}
      />
    </div>
  );
}
