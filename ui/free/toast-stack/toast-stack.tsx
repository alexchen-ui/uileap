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
import s from "./toast-stack.module.css";
import { createContext, useContext, useCallback } from "react";
import { useIsPresent } from "motion/react";
export type ToastType = "success" | "info" | "warning" | "error" | "loading";
export type ToastAction = { label: string; onClick: (id: string) => void };
export type ToastOptions = {
  title: string;
  id?: string;
  type?: ToastType;
  description?: string;
  duration?: number;
  action?: ToastAction;
};
type Patch = Partial<Omit<ToastOptions, "id">>;
export type ToastStackApi = {
  toast: (o: ToastOptions) => string;
  update: (id: string, p: Patch) => void;
  dismiss: (id?: string) => void;
};
export type ToastStackProviderProps = {
  children: ReactNode;
  duration?: number;
  limit?: number;
};
export type ToastStackProps = {
  label?: string;
  position?: "bottom-left" | "bottom-right" | "bottom-center";
  contained?: boolean;
  visibleToasts?: number;
  hotkey?: boolean;
  className?: string;
};
type Notice = ToastOptions & {
  id: string;
  type: ToastType;
  revision: number;
  duration: number;
};
const Context = createContext<
  (ToastStackApi & { entries: Notice[]; run: (v: Notice) => void }) | null
>(null);
export function ToastStackProvider({
  children,
  duration = 5000,
  limit = 12,
}: ToastStackProviderProps) {
  const [entries, set] = useState<Notice[]>([]),
    seq = useRef(0),
    prefix = useId();
  const api = useMemo(() => {
    function make(o: ToastOptions, id: string, revision: number): Notice {
      const type = o.type ?? "info";
      return {
        ...o,
        type,
        id,
        revision,
        duration:
          o.duration ??
          (type === "loading"
            ? Infinity
            : ["warning", "error"].includes(type)
              ? duration * 1.6
              : duration),
      };
    }
    function toast(o: ToastOptions) {
      const rev = ++seq.current,
        id = o.id ?? prefix + rev,
        item = make(o, id, rev);
      set((xs) =>
        [item, ...xs.filter((x) => x.id !== id)].slice(0, Math.max(1, limit)),
      );
      return id;
    }
    function update(id: string, p: Patch) {
      const rev = ++seq.current;
      set((xs) =>
        xs.map((x) =>
          x.id === id ? make({ ...x, ...p, duration: p.duration }, id, rev) : x,
        ),
      );
    }
    function dismiss(id?: string) {
      set((xs) => (id === undefined ? [] : xs.filter((x) => x.id !== id)));
    }
    function run(v: Notice) {
      v.action?.onClick(v.id);
      set((xs) => xs.filter((x) => x.revision !== v.revision));
    }
    return { toast, update, dismiss, run };
  }, [prefix, duration, limit]);
  return (
    <Context.Provider value={{ ...api, entries }}>{children}</Context.Provider>
  );
}
function useQueue() {
  const q = useContext(Context);
  if (!q) throw Error("Mount ToastStackProvider above this component.");
  return q;
}
export function useToastStack(): ToastStackApi & { count: number } {
  const { toast, update, dismiss, entries } = useQueue();
  return { toast, update, dismiss, count: entries.length };
}
function SymbolIcon({ type }: { type: string }) {
  const paths: Record<string, string> = {
    success: "m4 12 5 5L20 6",
    info: "M12 11v6m0-10v.1M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0",
    warning: "M12 4 2 21h20ZM12 10v4m0 3v.1",
    error: "m8 8 8 8m0-8-8 8M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0",
    loading: "M21 12a9 9 0 1 0-9 9",
    Publish: "M21 3 3 10l7 4 4 7ZM10 14 21 3",
    Upload: "M4 15v5h16v-5M12 16V3m-5 5 5-5 5 5",
    Invite:
      "M12 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M2 20a6 6 0 0 1 12 0m4-13v7m-3-3h6",
    Storage: "M3 12h18v7H3zM3 12l3-7h12l3 7M7 16h1",
    Payment: "M3 5h18v14H3zM3 10h18M6 15h4",
    close: "M6 6l12 12M18 6 6 18",
  };
  return (
    <svg
      width="16"
      height="16"
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[type] ?? paths.close} />
    </svg>
  );
}
function Card({
  v,
  y,
  scale,
  hidden,
  paused,
  measure,
  dragging,
}: {
  v: Notice;
  y: number;
  scale: number;
  hidden: boolean;
  paused: boolean;
  measure: (id: string, n: number) => void;
  dragging: (v: boolean) => void;
}) {
  const { dismiss, run } = useQueue(),
    reduce = useReducedMotion(),
    present = useIsPresent(),
    box = useRef<HTMLLIElement>(null),
    remaining = useRef(v.duration),
    swiped = useRef(false);
  useEffect(() => {
    const el = box.current!;
    const watcher = new ResizeObserver(() => measure(v.id, el.offsetHeight));
    watcher.observe(el);
    return () => watcher.disconnect();
  }, [measure, v.id]);
  useEffect(() => {
    remaining.current = v.duration;
  }, [v.revision, v.duration]);
  useEffect(() => {
    if (!present || paused || !Number.isFinite(v.duration)) return;
    const start = performance.now(),
      timer = setTimeout(() => dismiss(v.id), remaining.current);
    return () => {
      clearTimeout(timer);
      remaining.current -= performance.now() - start;
    };
  }, [paused, v, present, dismiss]);
  return (
    <motion.li
      ref={box}
      inert={hidden || !present}
      aria-hidden={hidden || !present}
      tabIndex={-1}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: "100%" }}
      animate={{ y, scale, opacity: 1 }}
      variants={{
        depart: () => ({
          opacity: 0,
          x: !reduce && swiped.current ? 400 : 0,
          transition: { duration: durations.fast },
        }),
      }}
      exit="depart"
      transition={reduce ? instant : presets.morph}
      onKeyDown={(e) => {
        if (e.key === "Escape" && !e.defaultPrevented && !e.nativeEvent.isComposing) {
          e.preventDefault();
          e.stopPropagation();
          dismiss(v.id);
        }
      }}
    >
      <motion.div
        className={s.surface}
        layout={!reduce}
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={{ left: 0.08, right: 0.92 }}
        dragMomentum={false}
        onDragStart={() => dragging(true)}
        onDragEnd={(event, d) => {
          dragging(false);
          if (event.type.endsWith("cancel")) return;
          if ((d.offset.x > 90 && d.velocity.x >= 0) || (d.offset.x > 15 && d.velocity.x > 550)) {
            swiped.current = true;
            dismiss(v.id);
          }
        }}
        transition={reduce ? instant : presets.snappy}
      >
        <motion.div
          key={v.revision}
          className={s.copy}
          initial={{ opacity: 0, y: reduce ? 0 : 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={reduce ? instant : presets.snappy}
        >
          <motion.span
            className={s.icon}
            animate={{ rotate: v.type === "loading" && !reduce ? 360 : 0 }}
            transition={
              v.type === "loading" && !reduce
                ? { repeat: Infinity, ease: "linear", duration: durations.spin }
                : instant
            }
          >
            <SymbolIcon type={v.type} />
          </motion.span>
          <div>
            <span className={s.sr}>{v.type}: </span>
            <div className={s.title}>{v.title}</div>
            {v.description && <div className={s.caption}>{v.description}</div>}
          </div>
          {v.action && (
            <button type="button" className={s.soft} onClick={() => run(v)}>
              {v.action.label}
            </button>
          )}
        </motion.div>
        <button
          type="button"
          className={s.close}
          aria-label="Dismiss notification"
          onClick={() => dismiss(v.id)}
        >
          ×
        </button>
      </motion.div>
    </motion.li>
  );
}
export function ToastStack({
  label = "Notifications",
  position = "bottom-right",
  contained = false,
  visibleToasts = 3,
  hotkey = true,
  className = "",
}: ToastStackProps) {
  const { entries } = useQueue(),
    region = useRef<HTMLElement>(null),
    previous = useRef<HTMLElement | null>(null),
    [hover, h] = useState(false),
    [focus, f] = useState(false),
    [touch, t] = useState(false),
    [drag, d] = useState(false),
    [away, a] = useState(false),
    [sizes, size] = useState<Record<string, number>>({});
  const shown = entries.slice(0, Math.max(1, visibleToasts)),
    expanded = focus || hover || touch || drag;
  const measure = useCallback(
    (id: string, n: number) =>
      size((old) => (old[id] === n ? old : { ...old, [id]: n })),
    [],
  );
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        hotkey && !e.defaultPrevented && !e.isComposing &&
        !e.ctrlKey && !e.metaKey && !e.shiftKey &&
        e.altKey &&
        e.key.toLowerCase() === "t" &&
        region.current?.querySelector("li")
      ) {
        e.preventDefault();
        if (!region.current.contains(document.activeElement))
          previous.current = document.activeElement as HTMLElement;
        f(true);
        region.current.querySelector("li")?.focus();
      }
    }
    function outside(e: PointerEvent) {
      if (!region.current?.contains(e.target as Node)) t(false);
    }
    function visibility() {
      a(document.hidden);
    }
    visibility();
    document.addEventListener("visibilitychange", visibility);
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", outside);
    return () => {
      document.removeEventListener("keydown", key);
      document.removeEventListener("visibilitychange", visibility);
      document.removeEventListener("pointerdown", outside);
    };
  }, [hotkey]);
  useEffect(() => {
    if (!entries.length) {
      if (focus) previous.current?.focus();
      f(false);
      h(false);
      t(false);
      d(false);
      size({});
    } else if (focus && !region.current?.contains(document.activeElement))
      region.current?.querySelector<HTMLLIElement>("li:not([inert])")?.focus();
  }, [entries]);
  let height = 0;
  const cards = shown.map((v, i) => {
    const n = sizes[v.id] ?? 80;
    const y = expanded ? -height : (sizes[shown[0].id] ?? 80) - n - 14 * i;
    height = expanded ? height + n + 12 : Math.max(height, n - y);
    return (
      <Card
        v={v}
        key={v.id}
        y={y}
        scale={expanded ? 1 : 1 - i * 0.05}
        hidden={!expanded && i > 0}
        paused={away || expanded}
        measure={measure}
        dragging={d}
      />
    );
  });
  return (
    <section
      ref={region}
      className={s.root + " " + className}
      style={{ position: contained ? "absolute" : "fixed" }}
      data-position={position}
      aria-label={label}
      aria-live="polite"
      aria-relevant="additions text"
      onFocus={(e) => {
        if (
          !e.currentTarget.contains(e.relatedTarget) &&
          e.relatedTarget instanceof HTMLElement
        )
          previous.current = e.relatedTarget;
        f(true);
      }}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
          f(false);
      }}
    >
      <ol
        style={{ height: Math.max(0, height - (expanded ? 12 : 0)) }}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") h(true);
        }}
        onPointerLeave={() => h(false)}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse") t(true);
        }}
      >
        <AnimatePresence>{cards}</AnimatePresence>
      </ol>
    </section>
  );
}
function Examples() {
  const { toast, update, dismiss, count } = useToastStack(),
    timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const examples: Record<string, ToastOptions> = {
    Publish: {
      type: "success",
      title: "Release 4.2 published",
      description: "Live for 1,284 customers.",
      action: {
        label: "Undo",
        onClick: (id) =>
          update(id, {
            title: "Release reverted",
            description: "Version 4.1 is live.",
            action: undefined,
          }),
      },
    },
    Upload: { type: "loading", title: "Uploading build…" },
    Invite: {
      title: "Invitation sent",
      description: "Emma can join the workspace.",
    },
    Storage: {
      type: "warning",
      title: "Storage nearly full",
      description: "Only 2 GB left.",
    },
    Payment: {
      type: "error",
      title: "Payment failed",
      action: {
        label: "Retry",
        onClick: (id) =>
          update(id, {
            type: "success",
            title: "Payment received",
            action: undefined,
          }),
      },
    },
  };
  return (
    <div className={s.frame}>
      <div className={s.title}>Release notifications</div>
      <div className={s.actions}>
        {Object.entries(examples).map(([label, o]) => (
          <button
            key={label}
            className={label === "Publish" ? s.primary : s.soft}
            type="button"
            onClick={() => {
              const id = toast(o);
              if (label === "Upload")
                timers.current.push(
                  window.setTimeout(
                    () =>
                      update(id, { type: "success", title: "Build uploaded" }),
                    1450,
                  ),
                );
            }}
          >
            <SymbolIcon type={label} />
            {label}
          </button>
        ))}
        <button type="button" disabled={!count} onClick={() => dismiss()}>
          <SymbolIcon type="close" />
          Dismiss all
        </button>
      </div>
      <ToastStack contained position="bottom-center" />
    </div>
  );
}
export function ToastStackPreview() {
  return (
    <ToastStackProvider>
      <Examples />
    </ToastStackProvider>
  );
}
