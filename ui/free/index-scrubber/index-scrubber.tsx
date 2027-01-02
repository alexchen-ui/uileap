"use client";
import {
  useMemo,
  useRef,
  useState,
  useLayoutEffect,
  useImperativeHandle,
  useId,
  type ReactNode,
  type Ref,
  type PointerEvent,
} from "react";
import { ChevronDown, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Card } from "../card/card";
import { Button } from "../button/button";
import { useReducedMotion } from "../../use-reduced-motion";
import { instant, presets } from "../../motion";
import "./index-scrubber.css";
export type IndexItem = {
  id: string;
  name: string;
  by?: string;
  detail?: string;
};
export type IndexScrubberHandle = { jump: (letter: string) => void };
type Props<T extends IndexItem> = {
  items: readonly T[];
  label?: string;
  noun?: readonly [string, string];
  row?: (item: T) => ReactNode;
  height?: number | string;
  onLetterChange?: (letter: string) => void;
  translate?: (s: string) => string;
  className?: string;
  ref?: Ref<IndexScrubberHandle>;
};
const letters = Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZ");
function keyOf(item: IndexItem) {
  return item.by?.trim() || item.name.trim();
}
function initial(value: string) {
  const first = value.trim().normalize("NFD").replace(/\p{M}/gu, "")[0];
  return first && /[a-z]/i.test(first) ? first.toUpperCase() : "#";
}
export function IndexScrubber<T extends IndexItem>({
  items,
  label,
  noun = ["name", "names"],
  row,
  height = 440,
  onLetterChange,
  translate: t = (s) => s,
  className = "",
  ref,
}: Props<T>) {
  const { groups, all, used } = useMemo(() => {
    const groups = new Map<string, T[]>();
    for (const item of items) {
      const key = initial(keyOf(item));
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(item);
    }
    const byName = new Intl.Collator("en", {
      sensitivity: "base",
      numeric: true,
    });
    for (const list of groups.values())
      list.sort(
        (a, b) =>
          byName.compare(keyOf(a), keyOf(b)) || byName.compare(a.name, b.name),
      );
    const all = groups.has("#") ? [...letters, "#"] : letters;
    return { groups, all, used: all.filter((l) => groups.has(l)) };
  }, [items]);
  const [active, setActive] = useState(used[0]),
    [preview, show] = useState(""),
    [menu, open] = useState(""),
    [message, announce] = useState(""),
    [dragging, drag] = useState(false),
    [stride, thin] = useState(1);
  const list = useRef<HTMLDivElement>(null),
    rail = useRef<HTMLDivElement>(null),
    panel = useRef<HTMLDivElement>(null),
    last = useRef<HTMLButtonElement | null>(null),
    timer = useRef<ReturnType<typeof setTimeout> | null>(null),
    pointer = useRef<number | null>(null),
    live = useRef(active);
  const reduced = useReducedMotion(),
    tr = reduced ? instant : presets.snappy,
    id = useId();
  const name = label ?? t("Contacts");
  const current = groups.has(active) ? active : used[0],
    pos = used.indexOf(current);
  const count = (n: number) => n + " " + noun[n === 1 ? 0 : 1];
  const text = (l: string) => l + ", " + count(groups.get(l)?.length ?? 0);
  function stopTimer() {
    if (timer.current !== null) clearTimeout(timer.current);
  }
  function hideSoon() {
    stopTimer();
    timer.current = setTimeout(() => show(""), 740);
  }
  function update(l: string, notify: boolean) {
    live.current = l;
    if (notify) setActive((prev) => (prev === l ? prev : l));
  }
  function commit(l: string) {
    if (!l) return;
    const changed = l !== current;
    update(l, true);
    if (changed) onLetterChange?.(l);
  }
  function go(l: string, hold = false) {
    if (!groups.has(l)) {
      announce(t("No entries under") + " " + l);
      return;
    }
    const el = list.current,
      section = el?.querySelector<HTMLElement>('[data-letter="' + l + '"]');
    if (!el || !section) return;
    stopTimer();
    announce("");
    show(l);
    if (hold) update(l, false);
    else {
      commit(l);
      hideSoon();
    }
    el.scrollTop = section.offsetTop;
  }
  useImperativeHandle(ref, () => ({ jump: (l) => go(initial(l)) }));
  useLayoutEffect(() => {
    const el = list.current;
    if (!el) return;
    function measure() {
      if (!el) return;
      const total = el.clientHeight + 62;
      thin(total < 290 ? 4 : total < 410 ? 2 : 1);
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    if (!groups.has(live.current)) {
      live.current = used[0];
      el.scrollTop = 0;
      setActive(used[0]);
      show("");
      open("");
    } else {
      const current = el.querySelector<HTMLElement>(
        '[data-letter="' + live.current + '"]',
      );
      if (current) el.scrollTop = current.offsetTop;
    }
    return () => observer.disconnect();
  }, [groups]);
  useLayoutEffect(() => () => stopTimer(), []);
  useLayoutEffect(() => {
    const pane = panel.current;
    if (!menu || !pane) return;
    const key = pane.querySelector<HTMLButtonElement>(
      '[data-key="' + menu + '"]',
    );
    if (key) {
      key.focus({ preventScroll: true });
      pane.scrollTop = Math.max(
        0,
        key.offsetTop - (pane.clientHeight - key.offsetHeight) / 2,
      );
    }
  }, [menu]);
  function close(l?: string) {
    open("");
    if (l) {
      go(l);
      rail.current?.focus({ preventScroll: true });
    } else
      requestAnimationFrame(() => last.current?.focus({ preventScroll: true }));
  }
  function aim(e: PointerEvent<HTMLDivElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const idx = Math.min(
      all.length - 1,
      Math.max(
        0,
        Math.floor(((e.clientY - box.top) / box.height) * all.length),
      ),
    );
    const target = used.reduce((a, b) =>
      Math.abs(all.indexOf(a) - idx) <= Math.abs(all.indexOf(b) - idx) ? a : b,
    );
    go(target, true);
  }
  function finish(e: PointerEvent<HTMLDivElement>) {
    if (pointer.current !== e.pointerId) return;
    pointer.current = null;
    drag(false);
    commit(live.current);
    hideSoon();
  }
  const visible = preview && groups.has(preview) ? preview : current;
  const marker = (all.indexOf(visible) + 0.5) / all.length;
  return (
    <Card
      className={"ix-card " + className}
      title={
        <span className="ix-title">
          <span>{name}</span>
          <span>{count(items.length)}</span>
        </span>
      }
    >
      <div
        className="ix-body"
        style={{
          height:
            "calc(" +
            (typeof height === "number" ? height + "px" : height) +
            " - 62px)",
        }}
        data-preview={!!preview && !menu}
      >
        {used.length === 0 ? (
          <span role="status">{t("No entries")}</span>
        ) : (
          <>
            <div
              className="ix-list"
              ref={list}
              aria-label={name}
              role="region"
              tabIndex={-1}
              inert={!!menu}
              onScroll={(e) => {
                if (pointer.current !== null || menu) return;
                const el = e.currentTarget;
                let l = used[0];
                for (const node of Array.from(el.children) as HTMLElement[]) {
                  if (node.offsetTop > el.scrollTop + 1) break;
                  l = node.dataset.letter!;
                }
                if (l !== live.current) {
                  show("");
                  commit(l);
                }
              }}
            >
              {used.map((l) => (
                <div role="group" key={l} data-letter={l} aria-label={text(l)}>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="ix-heading"
                    aria-label={l + ", " + t("show all letters")}
                    aria-controls={menu ? id : undefined}
                    aria-expanded={menu === l}
                    onClick={(e) => {
                      stopTimer();
                      show("");
                      last.current = e.currentTarget;
                      open(l);
                    }}
                  >
                    {l}
                    <ChevronDown size={13} />
                  </Button>
                  <ul>
                    {groups.get(l)!.map((item) => (
                      <li key={item.id}>
                        {row ? (
                          row(item)
                        ) : (
                          <>
                            <span>{item.name}</span>
                            {item.detail && (
                              <span data-aside>{item.detail}</span>
                            )}
                          </>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div
              ref={rail}
              className="ix-rail"
              role="slider"
              tabIndex={0}
              aria-label={name + " " + t("by letter")}
              aria-orientation="vertical"
              aria-valuemin={1}
              aria-valuemax={used.length}
              aria-valuenow={pos + 1}
              aria-valuetext={text(current)}
              onPointerDown={(e) => {
                if (e.button !== 0 || pointer.current !== null) return;
                if (menu) open("");
                e.currentTarget.setPointerCapture(e.pointerId);
                pointer.current = e.pointerId;
                drag(true);
                aim(e);
              }}
              onPointerMove={(e) => {
                if (pointer.current === e.pointerId) aim(e);
              }}
              onPointerUp={finish}
              onPointerCancel={finish}
              onLostPointerCapture={finish}
              onKeyDown={(e) => {
                if (e.ctrlKey || e.altKey || e.metaKey) return;
                let l = (
                  {
                    Home: used[0],
                    End: used[used.length - 1],
                    ArrowUp: used[Math.max(0, pos - 1)],
                    ArrowDown: used[Math.min(used.length - 1, pos + 1)],
                  } as Record<string, string>
                )[e.key];
                if (/^[A-Za-z#]$/.test(e.key)) l = e.key.toUpperCase();
                if (l) {
                  e.preventDefault();
                  open("");
                  go(l);
                }
              }}
            >
              {all.map((l, i) => (
                <span key={l} aria-hidden data-active={l === visible}>
                  {groups.has(l) && (i % stride === 0 || visible === l)
                    ? l
                    : "·"}
                </span>
              ))}
            </div>
            <AnimatePresence>
              {preview && !menu && (
                <motion.div
                  className="ix-bubble"
                  aria-hidden
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={tr}
                  style={{
                    top:
                      "clamp(0px, calc(" +
                      marker * 100 +
                      "% - 30px), 100% - 60px)",
                  }}
                  data-dragging={dragging}
                >
                  {visible}
                </motion.div>
              )}
            </AnimatePresence>
            {menu && (
              <div
                className="ix-panel"
                id={id}
                ref={panel}
                role="group"
                aria-label={t("All letters")}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    e.preventDefault();
                    close();
                    return;
                  }
                  const key = (
                    e.target as HTMLElement
                  ).closest<HTMLButtonElement>("[data-key]")?.dataset.key;
                  if (!key) return;
                  const cols = getComputedStyle(
                    panel.current!.querySelector(".ix-grid")!,
                  ).gridTemplateColumns.split(" ").length;
                  const i = all.indexOf(key);
                  const delta = (
                    {
                      ArrowUp: -cols,
                      ArrowDown: cols,
                      ArrowLeft: -1,
                      ArrowRight: 1,
                    } as Record<string, number>
                  )[e.key];
                  let next =
                    e.key === "Home"
                      ? used[0]
                      : e.key === "End"
                        ? used[used.length - 1]
                        : undefined;
                  if (delta) {
                    e.preventDefault();
                    for (
                      let j = i + delta;
                      j >= 0 && j < all.length;
                      j += Math.sign(delta)
                    ) {
                      if (groups.has(all[j])) {
                        next = all[j];
                        break;
                      }
                    }
                  }
                  if (next) {
                    e.preventDefault();
                    panel.current
                      ?.querySelector<HTMLButtonElement>(
                        '[data-key="' + next + '"]',
                      )
                      ?.focus();
                  }
                }}
              >
                <div className="ix-top">
                  {t("All letters")}
                  <Button
                    size="sm"
                    variant="ghost"
                    iconOnly
                    aria-label={t("Close")}
                    onClick={() => close()}
                  >
                    <X size={15} />
                  </Button>
                </div>
                <div className="ix-grid">
                  {all.map((l) => (
                    <Button
                      key={l}
                      size="lg"
                      data-key={l}
                      aria-label={text(l)}
                      variant={l === menu ? "primary" : "ghost"}
                      disabled={!groups.has(l)}
                      onClick={() => close(l)}
                    >
                      {l}
                    </Button>
                  ))}
                </div>
              </div>
            )}
            <span role="status" className="ix-sr">
              {message}
            </span>
          </>
        )}
      </div>
    </Card>
  );
}
