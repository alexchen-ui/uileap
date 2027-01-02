"use client";
import { useId, useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { presets, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import s from "./notification-center.module.css";
export type NotificationItem = {
  id: string;
  title: string;
  description?: string;
  time: string;
  read?: boolean;
  tone?: "info" | "success" | "warning";
  actor?: { name: string; photo: string };
};
export type NotificationCenterProps = {
  notifications: NotificationItem[];
  label?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onReadChange?: (
    item: NotificationItem,
    read: boolean,
  ) => void | Promise<void>;
  onDismiss?: (item: NotificationItem) => void | Promise<void>;
  onMarkAll?: (items: NotificationItem[]) => void | Promise<void>;
  avoidCollisions?: boolean;
};
export function NotificationCenter({
  notifications,
  label = "Notifications",
  open,
  onOpenChange,
  onReadChange,
  onDismiss,
  onMarkAll,
  avoidCollisions = true,
}: NotificationCenterProps) {
  const [list, set] = useState(notifications),
    [internal, toggle] = useState(false),
    [only, filter] = useState(false),
    [active, expand] = useState(""),
    [busy, lock] = useState(false),
    [error, fail] = useState(false);
  const button = useRef<HTMLButtonElement>(null),
    box = useRef<HTMLDivElement>(null),
    id = useId(),
    shown = open ?? internal,
    reduce = useReducedMotion(),
    spring = reduce ? instant : presets.smooth;
  const unread = list.filter((x) => !x.read),
    rows = only ? unread : list;
  function change(v: boolean) {
    if (open === undefined) toggle(v);
    onOpenChange?.(v);
  }
  useEffect(() => {
    const el = box.current!;
    if (!shown) {
      if (el.matches(":popover-open")) el.hidePopover();
      return;
    }
    function place() {
      const r = button.current!.getBoundingClientRect();
      const top = r.bottom + 8,
        h = el.offsetHeight;
      const y = avoidCollisions && top + h > innerHeight ? r.top - h - 8 : top;
      el.style.top = Math.max(8, avoidCollisions ? Math.min(y, innerHeight - h - 8) : y) + "px";
      el.style.left =
        Math.max(
          8,
          Math.min(
            innerWidth - el.offsetWidth - 8,
            r.left + r.width / 2 - el.offsetWidth / 2,
          ),
        ) + "px";
    }
    if (!el.matches(":popover-open")) el.showPopover();
    place();
    el.querySelector("button")?.focus({ preventScroll: true });
    const obs = new ResizeObserver(place);
    obs.observe(el);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      obs.disconnect();
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [shown, avoidCollisions]);
  async function commit(
    group: NotificationItem[],
    remove = false,
    all = false,
  ) {
    if (busy) return;
    const ids = new Set(group.map((x) => x.id));
    lock(true);
    fail(false);
    expand("");
    set(
      remove
        ? list.filter((x) => !ids.has(x.id))
        : list.map((x) => (ids.has(x.id) ? { ...x, read: !x.read } : x)),
    );
    box.current
      ?.querySelector<HTMLButtonElement>("[aria-pressed=true]")
      ?.focus();
    try {
      if (all && onMarkAll) await onMarkAll(group);
      else
        await Promise.all(
          group.map((x) =>
            remove ? onDismiss?.(x) : onReadChange?.(x, !x.read),
          ),
        );
    } catch {
      set(list);
      fail(true);
    } finally {
      lock(false);
    }
  }
  return (
    <div className={s.wrap}>
      <button
        type="button"
        ref={button}
        aria-label={
          label + (unread.length ? ", " + unread.length + " unread" : "")
        }
        aria-expanded={shown}
        aria-controls={id}
        aria-haspopup="dialog"
        className={s.bell + " " + s.caption}
        onClick={() => change(!shown)}
      >
        <svg
          aria-hidden
          width="21"
          height="21"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
        >
          <path d="M5 10a7 7 0 0 1 14 0v4l2 4H3l2-4ZM10 20q2 3 4 0" />
        </svg>
        {unread.length > 0 && (
          <motion.span
            key={unread.length}
            initial={{ scale: reduce ? 1 : 0.8 }}
            animate={{ scale: 1 }}
            transition={spring}
          >
            {unread.length}
          </motion.span>
        )}
      </button>
      <div
        id={id}
        className={s.root}
        role="dialog"
        aria-label={label}
        ref={box}
        popover="auto"
        onToggle={(e) => {
          if (e.newState === "closed" && shown) {
            change(false);
            if (document.activeElement === document.body || box.current?.contains(document.activeElement))
              button.current?.focus({ preventScroll: true });
          }
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape" && !e.nativeEvent.isComposing) {
            e.preventDefault();
            change(false);
            button.current?.focus({ preventScroll: true });
          }
        }}
      >
        {shown && (
          <motion.div
            initial={{ opacity: 0, y: reduce ? 0 : 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={spring}
          >
            <header>
              <h2 className={s.title}>{label}</h2>
              <button
                type="button"
                aria-label="Close notifications"
                onClick={() => {
                  change(false);
                  button.current?.focus();
                }}
              >
                ×
              </button>
            </header>
            <header>
              <div>
                {["All", "Unread"].map((v, i) => (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={!!i === only}
                    onClick={() => {
                      filter(!!i);
                      expand("");
                    }}
                  >
                    {v}
                  </button>
                ))}
              </div>
              {!!unread.length && (
                <button
                  disabled={busy}
                  type="button"
                  onClick={() => commit(unread, false, true)}
                >
                  Mark all read
                </button>
              )}
            </header>
            {error && <p role="alert">Could not save. Changes restored.</p>}
            <div role="list" className={s.list} aria-busy={busy}>
              <AnimatePresence initial={false}>
                {rows.map((x) => (
                  <motion.div
                    key={x.id}
                    role="listitem"
                    layout={reduce ? false : "position"}
                    exit={{ opacity: 0 }}
                    transition={spring}
                  >
                    <button
                      type="button"
                      className={s.item}
                      aria-label={
                        x.title +
                        (x.read ? "" : ", unread") +
                        ". " +
                        (active === x.id ? "Hide" : "Show") +
                        " details"
                      }
                      aria-expanded={active === x.id}
                      onClick={() => expand(active === x.id ? "" : x.id)}
                    >
                      {x.actor ? (
                        <img
                          src={x.actor.photo}
                          alt={x.actor.name}
                          width={30}
                          height={30}
                        />
                      ) : (
                        <span aria-hidden>
                          {x.tone === "warning"
                            ? "!"
                            : x.tone === "success"
                              ? "✓"
                              : "•"}
                        </span>
                      )}
                      <span>
                        {x.title}
                        {!x.read && " •"}
                        <span className={s.caption}>{x.description}</span>
                      </span>
                      <span className={s.caption}>{x.time}</span>
                    </button>
                    {active === x.id && (
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: "auto" }}
                        transition={spring}
                        style={{ overflow: "hidden" }}
                      >
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => commit([x])}
                        >
                          {x.read ? "Mark unread" : "Mark read"}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => commit([x], true)}
                        >
                          Dismiss
                        </button>
                      </motion.div>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
              {!rows.length && (
                <p role="status">{only ? "Nothing unread" : "All clear"}</p>
              )}
            </div>
            {list.length > unread.length && (
              <header>
                <span className={s.caption}>
                  {list.length - unread.length} read
                </span>
                <button
                  disabled={busy}
                  type="button"
                  onClick={() =>
                    commit(
                      list.filter((x) => x.read),
                      true,
                    )
                  }
                >
                  Clear read
                </button>
              </header>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
export function NotificationCenterPreview() {
  return (
    <div className={s.frame}>
      <NotificationCenter
        notifications={[
          "New comment",
          "Review requested",
          "Design updated",
          "Build published",
          "Thread resolved",
        ].map((title, i) => ({
          id: String(i),
          title,
          read: i >= 3,
          time: ["Now", "5m", "20m", "2h", "1d"][i],
          description: [
            "Alex mentioned you in Checkout.",
            "Review the new payment flow.",
            "Two screens changed.",
            "The preview is ready.",
            "No more changes needed.",
          ][i],
        }))}
      />
      <p className={s.caption}>Open notifications</p>
    </div>
  );
}
