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
import s from "./swipe-actions.module.css";
import { createContext, useContext } from "react";
import { useIsPresent } from "motion/react";
export type SwipeAction = {
  label: string;
  icon: ReactNode;
  tone?: "neutral" | "accent" | "danger";
  onSelect: () => void;
  keepRow?: boolean;
};
export type SwipeActionsProps = {
  label: string;
  children: ReactNode;
  className?: string;
};
export type SwipeActionsRowProps = SwipeActionsProps & {
  leading?: SwipeAction[];
  trailing?: SwipeAction[];
  fullSwipe?: boolean;
};
const Group = createContext<{ active: string; set: (v: string) => void }>({
  active: "",
  set: () => {},
});
export function SwipeActions({
  label,
  children,
  className = "",
}: SwipeActionsProps) {
  const [active, set] = useState("");
  return (
    <Group.Provider value={{ active, set }}>
      <ul
        tabIndex={-1}
        aria-label={label}
        role="list"
        className={s.root + " " + className}
      >
        <AnimatePresence initial={false}>{children}</AnimatePresence>
      </ul>
    </Group.Provider>
  );
}
export function SwipeActionsRow({
  label,
  children,
  leading = [],
  trailing = [],
  fullSwipe = true,
  className = "",
}: SwipeActionsRowProps) {
  const { active, set } = useContext(Group),
    id = useId(),
    reduce = useReducedMotion(),
    live = useIsPresent(),
    row = useRef<HTMLLIElement>(null),
    more = useRef<HTMLButtonElement>(null),
    menu = useRef<HTMLDivElement>(null),
    x = useMotionValue(0),
    [side, open] = useState(0),
    [popup, show] = useState(false),
    [stretch, cover] = useState<number | null>(null),
    [width, resize] = useState(300);
  const gesture = useRef<{
      id: number;
      x: number;
      y: number;
      base: number;
      last: number;
      time: number;
      speed: number;
      axis: string;
    } | null>(null),
    swallow = useRef(false),
    locked = useRef(false);
  const all = [...leading, ...trailing],
    unit = Math.min(
      76,
      (width * 0.76) / Math.max(1, leading.length, trailing.length),
    ),
    span = (d: number) => unit * (d > 0 ? leading : trailing).length;
  const threshold = (d: number) => Math.max(span(d) + 48, width * 0.56);
  function go(n: number) {
    if (reduce) x.jump(n);
    else animate(x, n, presets.responsive);
  }
  function settle(d: number) {
    cover(null);
    open(d);
    go(d * span(d));
  }
  function shut() {
    show(false);
    settle(0);
  }
  useEffect(() => {
    const o = new ResizeObserver(([n]) => resize(n.contentRect.width));
    o.observe(row.current!);
    return () => o.disconnect();
  }, []);
  useEffect(() => {
    if (!locked.current && !gesture.current) go(side * span(side));
  }, [width]);
  useEffect(() => {
    if (active !== id && !locked.current) {
      shut();
      return;
    }
    if (active !== id) return;
    function outside(e: PointerEvent) {
      if (!row.current?.contains(e.target as Node)) set("");
    }
    function esc(e: KeyboardEvent) {
      if (e.key === "Escape" && !e.defaultPrevented && !e.isComposing) {
        e.preventDefault();
        set("");
        more.current?.focus({ preventScroll: true });
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", esc);
    };
  }, [active, id]);
  useEffect(() => {
    if (popup) menu.current?.querySelector("button")?.focus();
  }, [popup]);
  function choose(i: number) {
    if (locked.current) return;
    const action = all[i];
    show(false);
    set("");
    if (action.keepRow) {
      settle(0);
      more.current?.focus();
      action.onSelect();
      return;
    }
    locked.current = true;
    const el = row.current!,
      neighbor = el.nextElementSibling ?? el.previousElementSibling;
    if (el.contains(document.activeElement))
      (
        neighbor?.querySelector<HTMLButtonElement>("[aria-haspopup]") ??
        el.parentElement
      )?.focus({ preventScroll: true });
    cover(i);
    go((i < leading.length ? 1 : -1) * (width + 2));
    action.onSelect();
  }
  function end() {
    gesture.current = null;
    if (!locked.current) settle(side);
  }
  const trans = reduce ? instant : presets.smooth;
  return (
    <motion.li
      ref={row}
      inert={!live}
      className={s.row + " " + className}
      style={{ zIndex: popup ? 4 : 0 }}
      initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
      transition={trans}
    >
      <div className={s.mask}>
        <div className={s.under} aria-hidden>
          {all.map((a, i) => {
            const left = i < leading.length;
            return (
              <motion.button
                type="button"
                tabIndex={-1}
                key={i}
                data-tone={a.tone}
                initial={false}
                animate={{ width: stretch === i ? width : unit }}
                transition={trans}
                style={{
                  [left ? "left" : "right"]:
                    stretch === i ? 0 : unit * (left ? i : all.length - i - 1),
                  zIndex: stretch === i ? 1 : 0,
                }}
                onClick={() => choose(i)}
              >
                {a.icon}
                <span>{a.label}</span>
              </motion.button>
            );
          })}
        </div>
        <motion.div
          className={s.front}
          style={{ x }}
          onPointerDown={(e) => {
            if (
              e.button ||
              !e.isPrimary ||
              locked.current ||
              (e.target as Element).closest("button,input,a,textarea,select")
            )
              return;
            swallow.current = false;
            set(id);
            show(false);
            x.stop();
            gesture.current = {
              id: e.pointerId,
              x: e.clientX,
              y: e.clientY,
              base: x.get(),
              last: e.clientX,
              time: e.timeStamp,
              speed: 0,
              axis: "",
            };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            const g = gesture.current;
            if (!g || g.id !== e.pointerId) return;
            const dx = e.clientX - g.x,
              dy = e.clientY - g.y;
            if (!g.axis && Math.max(Math.abs(dx), Math.abs(dy)) > 8)
              g.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
            if (g.axis !== "x") return;
            swallow.current = true;
            g.speed = (e.clientX - g.last) / Math.max(8, e.timeStamp - g.time);
            g.last = e.clientX;
            g.time = e.timeStamp;
            const raw = g.base + dx,
              d = Math.sign(raw),
              w = span(d),
              dist = Math.abs(raw),
              armed = fullSwipe && w > 0 && dist >= threshold(d);
            cover(armed ? (d > 0 ? 0 : all.length - 1) : null);
            x.set(
              d *
                (dist <= w || armed
                  ? Math.min(width, dist)
                  : w + Math.sqrt(dist - w) * (w && fullSwipe ? 4 : 1)),
            );
          }}
          onPointerUp={(e) => {
            const g = gesture.current;
            if (!g || g.id !== e.pointerId) return;
            gesture.current = null;
            if (g.axis !== "x") {
              settle(g.axis ? side : 0);
              return;
            }
            const dx = e.clientX - g.x,
              raw = g.base + dx,
              d = Math.sign(raw),
              v = e.timeStamp - g.time > 75 ? 0 : g.speed,
              w = span(d);
            if (side && dx * side < -15) {
              settle(0);
              return;
            }
            if (
              fullSwipe &&
              w &&
              Math.sign(dx) === d &&
              (Math.abs(raw) > threshold(d) ||
                (Math.abs(dx) > 45 && v * d > 1.2))
            ) {
              choose(d > 0 ? 0 : all.length - 1);
              return;
            }
            settle(w && (raw + v * 100) * d > w * 0.4 ? d : 0);
          }}
          onPointerCancel={(e) => {
            if (gesture.current?.id === e.pointerId) end();
          }}
          onLostPointerCapture={(e) => {
            if (gesture.current?.id === e.pointerId) end();
          }}
          onClickCapture={(e) => {
            if (swallow.current) {
              swallow.current = false;
              e.preventDefault();
              e.stopPropagation();
            }
          }}
        >
          <div className={s.content}>{children}</div>
          {all.length > 0 && (
            <button
              type="button"
              ref={more}
              aria-label={"More actions for " + label}
              aria-expanded={popup}
              aria-haspopup="menu"
              className={s.more}
              onClick={() => {
                settle(0);
                set(id);
                show(!popup);
              }}
            >
              •••
            </button>
          )}
        </motion.div>
      </div>
      <AnimatePresence>
        {popup && (
          <motion.div
            ref={menu}
            role="menu"
            aria-label={label}
            className={s.surface}
            initial={{ opacity: 0, scale: reduce ? 1 : 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={trans}
            onKeyDown={(e) => {
              if (e.key === "Tab") {
                set("");
                return;
              }
              const list = Array.from(menu.current!.querySelectorAll("button")),
                i = list.indexOf(e.target as HTMLButtonElement);
              const next: Record<string, number> = {
                ArrowUp: (i + list.length - 1) % list.length,
                ArrowDown: (i + 1) % list.length,
                Home: 0,
                End: list.length - 1,
              };
              if (Object.hasOwn(next, e.key)) {
                e.preventDefault();
                list[next[e.key]].focus();
              }
            }}
          >
            {all.map((a, i) => (
              <button
                type="button"
                tabIndex={-1}
                key={i}
                role="menuitem"
                data-tone={a.tone}
                onClick={() => choose(i)}
              >
                {a.icon}
                {a.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  );
}
const mail = [
  ["Emma Collins", "9:41", "Launch checklist", "QA signed off."],
  ["Marcus Johnson", "8:15", "Invoice INV-2048", "Due October 3."],
  ["Ava Mitchell", "Yesterday", "Friday readout", "Room 4B at 2 pm."],
  ["Sofia Ramirez", "Mon", "Design crit notes", "New navigation ideas."],
];
function Glyph({ i }: { i: number }) {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      aria-hidden
    >
      <path
        d={
          [
            "M4 9v11h16V9M2 4h20v5H2zM9 13h6",
            "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2",
            "M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7",
          ][i]
        }
      />
    </svg>
  );
}
export function SwipeActionsPreview() {
  const [ids, change] = useState([0, 1, 2, 3]),
    [last, set] = useState<{ id: number; message: string } | null>(null);
  return (
    <div className={s.frame}>
      <header className={s.title}>
        Inbox<span className={s.caption}>{ids.length} remaining</span>
      </header>
      <SwipeActions label="Inbox">
        {ids.map((id) => {
          const [person, time, title, note] = mail[id];
          const actions: SwipeAction[] = ["Archive", "Snooze", "Delete"].map(
            (label, i) => ({
              label,
              icon: <Glyph i={i} />,
              tone: i === 2 ? "danger" : i === 0 ? "accent" : "neutral",
              onSelect: () => {
                change((xs) => xs.filter((n) => n !== id));
                set({
                  id,
                  message:
                    ["Archived", "Snoozed", "Deleted"][i] + " “" + title + "”",
                });
              },
            }),
          );
          return (
            <SwipeActionsRow
              key={id}
              label={title}
              leading={actions.slice(0, 1)}
              trailing={actions.slice(1)}
            >
              <div className={s.mail}>
                <span className={s.avatar}>
                  {person
                    .split(" ")
                    .map((w) => w[0])
                    .join("")}
                </span>
                <div>
                  <div className={s.title}>{person}</div>
                  <div>{title}</div>
                  <div className={s.caption}>{note}</div>
                </div>
                <span className={s.caption}>{time}</span>
              </div>
            </SwipeActionsRow>
          );
        })}
      </SwipeActions>
      <footer className={s.caption}>
        <span role="status">
          {last?.message ?? "Swipe to archive or delete."}
        </span>
        {last && (
          <button
            type="button"
            onClick={() => {
              change((xs) => [...xs, last.id].sort());
              set(null);
            }}
          >
            ↶ Undo
          </button>
        )}
        {!ids.length && (
          <button
            type="button"
            onClick={() => {
              change([0, 1, 2, 3]);
              set(null);
            }}
          >
            Reset
          </button>
        )}
      </footer>
    </div>
  );
}
