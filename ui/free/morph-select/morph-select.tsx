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
import s from "./morph-select.module.css";
import { Field } from "../field";
export type MorphSelectOption = {
  value: string;
  label: string;
  icon?: ReactNode;
  meta?: string;
  keywords?: string;
  disabled?: boolean;
};
export type MorphSelectGroup = { label: string; options: MorphSelectOption[] };
export type MorphSelectItem = MorphSelectGroup | MorphSelectOption;
export type MorphSelectProps = {
  label: string;
  hideLabel?: boolean;
  items: MorphSelectItem[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string, option: MorphSelectOption) => void;
  placeholder?: string;
  searchable?: boolean | "auto";
  searchPlaceholder?: string;
  panelWidth?: number;
  maxListHeight?: number;
  align?: "start" | "end";
  name?: string;
  disabled?: boolean;
  className?: string;
};
export function MorphSelect({
  label,
  hideLabel,
  items,
  value,
  defaultValue = null,
  onValueChange,
  placeholder = "Select",
  searchable = "auto",
  searchPlaceholder,
  panelWidth = 272,
  maxListHeight = 296,
  align = "start",
  name,
  disabled,
  className = "",
}: MorphSelectProps) {
  const id = useId(),
    reduce = useReducedMotion(),
    box = useRef<HTMLDivElement>(null),
    trigger = useRef<HTMLButtonElement>(null),
    input = useRef<HTMLInputElement>(null),
    measure = useRef<HTMLDivElement>(null),
    typed = useRef({ last: 0, buffer: "" });
  const [local, set] = useState(defaultValue),
    [open, show] = useState(false),
    [q, filter] = useState(""),
    [point, move] = useState<string | null>(null),
    [mouse, hover] = useState(false),
    [size, resize] = useState({
      width: 120,
      panel: panelWidth,
      room: maxListHeight,
    });
  const groups = items.map((x) =>
      "options" in x ? x : { label: "", options: [x] },
    ),
    options = groups.flatMap((g) => g.options),
    search = searchable === "auto" ? options.length > 8 : searchable,
    selected = options.find(
      (o) => o.value === (value === undefined ? local : value),
    );
  const filtered = groups
      .map((g) => ({
        ...g,
        options: g.options.filter((o) =>
          [o.label, o.keywords, o.meta].some((t) =>
            t?.toLowerCase().includes(q.trim().toLowerCase()),
          ),
        ),
      }))
      .filter((g) => g.options.length),
    enabled = filtered.flatMap((g) => g.options).filter((o) => !o.disabled),
    active = enabled.find((o) => o.value === point) ?? enabled[0];
  const optionId = (o: MorphSelectOption) => id + "-" + options.indexOf(o);
  function close(restore = true) {
    filter("");
    show(false);
    typed.current.buffer = "";
    if (restore)
      requestAnimationFrame(() =>
        trigger.current?.focus({ preventScroll: true }),
      );
  }
  function pick(o?: MorphSelectOption) {
    if (!o || o.disabled) return;
    set(o.value);
    close();
    if (o.value !== selected?.value) onValueChange?.(o.value, o);
  }
  function reveal() {
    hover(false);
    move(selected?.value ?? null);
    show(true);
  }
  useEffect(() => {
    const el = box.current!,
      m = measure.current!;
    function fit() {
      const r = el.getBoundingClientRect(),
        space = align === "end" ? r.right - 16 : innerWidth - r.left - 16,
        width = Math.min(
          320,
          innerWidth - 32,
          Math.ceil(m.getBoundingClientRect().width),
        );
      resize({
        width,
        panel: Math.max(width, Math.min(panelWidth, space)),
        room: Math.max(85, Math.min(maxListHeight, innerHeight - r.top - 64)),
      });
    }
    const obs = new ResizeObserver(fit);
    obs.observe(m);
    obs.observe(el);
    fit();
    window.addEventListener("resize", fit);
    return () => {
      window.removeEventListener("resize", fit);
      obs.disconnect();
    };
  }, [align, panelWidth, maxListHeight, open]);
  useEffect(() => {
    if (!open) return;
    if (disabled) {
      close(false);
      return;
    }
    if (search) input.current?.focus({ preventScroll: true });
    const outside = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) close(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open, search, disabled]);
  useEffect(() => {
    if (open && active && !mouse)
      document
        .getElementById(optionId(active))
        ?.scrollIntoView({ block: "nearest" });
  }, [open, active?.value, mouse, q]);
  const displayed = (
    <>
      {selected?.icon}
      <span>{selected?.label ?? placeholder}</span>
      <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden>
        <path
          d={open ? "m4 10 4-4 4 4" : "m4 6 4 4 4-4"}
          stroke="currentColor"
          fill="none"
          strokeWidth="1.5"
        />
      </svg>
    </>
  );
  const combo = {
    role: "combobox",
    "aria-expanded": open,
    "aria-controls": open ? id : undefined,
    "aria-haspopup": "listbox" as const,
    "aria-activedescendant": open && active ? optionId(active) : undefined,
  };
  return (
    <div className={s.root + " " + className}>
      <label
        className={hideLabel ? s.sr : s.title}
        id={id + "label"}
        htmlFor={id + "button"}
      >
        {label}
      </label>
      <div
        ref={box}
        className={s.box}
        style={{ width: size.width }}
        onKeyDown={(e) => {
          if (disabled || e.defaultPrevented || e.nativeEvent.isComposing || e.ctrlKey || e.metaKey) return;
          const writing = e.target === input.current,
            k = e.key,
            idx = enabled.findIndex((o) => o.value === active?.value);
          if (k === "Escape" && open) {
            e.preventDefault();
            e.stopPropagation();
            close();
            return;
          }
          if (k === "Tab") {
            if (open) {
              trigger.current?.removeAttribute("inert");
              trigger.current?.focus({ preventScroll: true });
              close(false);
            }
            return;
          }
          if (e.altKey && k === "ArrowUp") {
            if (open) {
              e.preventDefault();
              e.stopPropagation();
              close();
            }
            return;
          }
          if (
            k === "Enter" ||
            (k === " " && !writing)
          ) {
            e.preventDefault();
            e.stopPropagation();
            if (open) pick(active);
            else reveal();
            return;
          }
          const moves: Record<string, number> = {
            ArrowUp: -1,
            ArrowDown: 1,
            PageUp: -8,
            PageDown: 8,
            Home: -Infinity,
            End: Infinity,
          };
          if (Object.hasOwn(moves, k)) {
            e.stopPropagation();
            e.preventDefault();
            hover(false);
            if (!open) {
              reveal();
              if (k.startsWith("Arrow")) return;
            }
            const n =
              enabled[
                Math.max(0, Math.min(enabled.length - 1, idx + moves[k]))
              ];
            if (n) move(n.value);
            return;
          }
          if (
            !writing &&
            k.length === 1 &&
            !e.metaKey &&
            !e.ctrlKey &&
            !e.altKey
          ) {
            e.preventDefault();
            if (!open) reveal();
            hover(false);
            if (search) {
              filter(k);
              move(null);
              return;
            }
            const now = Date.now(),
              key = k.toLowerCase(),
              prev = typed.current;
            const match =
              now - prev.last < 650 && prev.buffer !== key
                ? prev.buffer + key
                : key;
            typed.current = { buffer: match, last: now };
            const next = enabled
              .slice(idx + 1)
              .concat(enabled.slice(0, idx + 1))
              .find((o) => o.label.toLowerCase().startsWith(match));
            if (next) move(next.value);
          }
        }}
      >
        <div className={s.measure} ref={measure} aria-hidden>
          {displayed}
        </div>
        <motion.div
          initial={false}
          className={s.surface}
          style={{
            [align === "start" ? "left" : "right"]: 0,
            zIndex: open ? 12 : 1,
          }}
          animate={{
            width: open
              ? size.panel
              : Math.min(box.current?.clientWidth || size.width, size.width),
            borderRadius: open ? 16 : 20,
          }}
          transition={reduce ? instant : open ? presets.smooth : presets.snappy}
        >
          <button
            type="button"
            id={id + "button"}
            ref={trigger}
            className={s.trigger}
            {...combo}
            aria-labelledby={id + "label"}
            disabled={disabled}
            inert={search && open}
            style={{ visibility: search && open ? "hidden" : "visible" }}
            onClick={() => (open ? close() : reveal())}
          >
            <motion.span
              key={selected?.value ?? "empty"}
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={reduce ? instant : presets.snappy}
            >
              {displayed}
            </motion.span>
          </button>
          {open && search && (
            <div className={s.search}>
              <Field
                inline
                label={"Search " + label.toLowerCase()}
                id={id + "query"}
              >
                <input
                  ref={input}
                  id={id + "query"}
                  {...combo}
                  aria-autocomplete="list"
                  placeholder={searchPlaceholder ?? selected?.label ?? "Search"}
                  value={q}
                  onChange={(e) => {
                    filter(e.target.value);
                    move(null);
                    hover(false);
                  }}
                />
              </Field>
              <button
                type="button"
                tabIndex={-1}
                aria-label={q ? "Clear search" : "Close " + label.toLowerCase()}
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => (q ? filter("") : close())}
              >
                ×
              </button>
            </div>
          )}
          <AnimatePresence>
            {open && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{
                  height: 0,
                  opacity: 0,
                  transition: reduce ? instant : presets.snappy,
                }}
                transition={reduce ? instant : presets.smooth}
                className={s.clip}
              >
                <div
                  id={id}
                  role="listbox"
                  aria-labelledby={id + "label"}
                  className={s.list}
                  style={{ maxHeight: size.room }}
                >
                  {filtered.map((g, i) => (
                    <div
                      key={i}
                      role={g.label ? "group" : "presentation"}
                      aria-label={g.label || undefined}
                    >
                      {g.label && <div className={s.caption}>{g.label}</div>}
                      {g.options.map((o) => (
                        <div
                          key={o.value}
                          id={optionId(o)}
                          className={s.option}
                          role="option"
                          aria-selected={selected === o}
                          aria-disabled={!!o.disabled}
                          onPointerMove={(e) => {
                            if (e.pointerType === "mouse" && !o.disabled) {
                              hover(true);
                              move(o.value);
                            }
                          }}
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => pick(o)}
                        >
                          {active === o && (
                            <motion.i
                              layoutId={mouse && !reduce ? id : undefined}
                              transition={presets.snappy}
                            />
                          )}
                          {o.icon}
                          <span>{o.label}</span>
                          {o.meta && (
                            <span className={s.caption}>{o.meta}</span>
                          )}
                          {selected === o && <span aria-hidden>✓</span>}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
                {search && (
                  <span
                    role="status"
                    className={filtered.length ? s.sr : s.caption}
                  >
                    {filtered.length
                      ? filtered.reduce((a, g) => a + g.options.length, 0) +
                        " results"
                      : "No matches"}
                  </span>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
      {name && (
        <input
          type="hidden"
          name={name}
          disabled={disabled}
          value={selected?.value ?? ""}
        />
      )}
    </div>
  );
}
function options(labels: string[], person = false) {
  return labels.map((label, i) => ({
    label,
    value: label,
    icon: person ? (
      <span className={s.avatar}>
        {label
          .split(" ")
          .map((a) => a[0])
          .join("")}
      </span>
    ) : (
      <svg
        width="15"
        height="15"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        aria-hidden
      >
        <circle
          cx="8"
          cy="8"
          r="6"
          strokeDasharray={i === 0 ? "2 2" : undefined}
        />
        {i > 0 && (
          <path
            d={i === 2 ? "M8 3a5 5 0 0 1 0 10Z" : "m5 8 2 2 4-4"}
            fill={i === 2 ? "currentColor" : "none"}
          />
        )}
      </svg>
    ),
  }));
}
const state = [
    {
      label: "Open",
      options: options(["Backlog", "Todo", "In progress", "In review"]),
    },
    { label: "Closed", options: options(["Done", "Canceled"]) },
  ],
  people = [
    { value: "none", label: "Unassigned" },
    {
      label: "Design",
      options: options(["Emma Collins", "Jasmine Brooks"], true),
    },
    {
      label: "Engineering",
      options: options(
        [
          "Marcus Johnson",
          "Olivia Bennett",
          "Daniel Kim",
          "Mateo Alvarez",
          "Nathan Cole",
        ],
        true,
      ).map((o, i) => ({
        ...o,
        disabled: i === 4,
        meta: ["3 open", "5 open", "1 open", "4 open", "Away"][i],
      })),
    },
    {
      label: "Support",
      options: options(["Hannah Walsh", "Jordan Reyes"], true),
    },
  ];
const priority = ["No priority", "Urgent", "High", "Medium", "Low"].map(
  (label, i) => ({
    label,
    value: label,
    icon: (
      <svg
        viewBox="0 0 16 16"
        width="16"
        height="16"
        fill="currentColor"
        aria-hidden
      >
        {[0, 1, 2, 3].map((n) => (
          <rect
            key={n}
            x={n * 4}
            y={12 - n * 3}
            width="2.6"
            height={4 + n * 3}
            opacity={i && n < 5 - i ? 1 : 0.2}
          />
        ))}
      </svg>
    ),
  }),
);
export function MorphSelectPreview() {
  const [msg, set] = useState("Emma Collins opened this issue");
  return (
    <div className={s.frame}>
      <div className={s.title}>Checkout stalls in Safari</div>
      {(
        [
          ["Status", state, "In progress"],
          ["Assignee", people, "Marcus Johnson"],
          ["Priority", priority, "High"],
        ] as [string, MorphSelectItem[], string][]
      ).map(([label, items, v]) => (
        <div className={s.line} key={label}>
          <span>{label}</span>
          <MorphSelect
            label={label}
            hideLabel
            align="end"
            panelWidth={240}
            maxListHeight={label === "Priority" ? 120 : label === "Assignee" ? 176 : 224}
            items={items}
            defaultValue={v}
            onValueChange={(_, o) => set(label + " changed to " + o.label)}
          />
        </div>
      ))}
      <span className={s.caption} role="status">
        {msg}
      </span>
    </div>
  );
}
