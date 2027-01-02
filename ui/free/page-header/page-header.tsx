"use client";
import { useId, useState, useRef, useEffect } from "react";
import { motion, animate } from "motion/react";
import { presets, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import s from "./page-header.module.css";
export type PageHeaderProps = {
  title?: string;
  description?: string;
  url?: string;
  onNewIssue?: (id: number) => void;
  onArchive?: (archived: boolean) => void;
};
const seed = [
  "Polish card entry",
  "Check delivery estimate",
  "Review error messages",
  "Improve focus order",
  "Set up event tracking",
  "Update test accounts",
  "Verify taxes",
  "Review translations",
  "Test on mobile",
].map((name, i) => ({ id: 109 - i, name }));
const initial = [
  "Design sign-off received",
  "Payment flow reviewed",
  "Mobile tests complete",
  "Scope agreed",
];
const files = [
  "Design brief.pdf",
  "Research notes.md",
  "Payment flow.svg",
  "QA checklist.csv",
];
export function PageHeader({
  title = "Checkout redesign",
  description = "A faster way to review orders and pay on mobile.",
  url,
  onNewIssue,
  onArchive,
}: PageHeaderProps) {
  const id = useId(),
    reduce = useReducedMotion(),
    spring = reduce ? instant : presets.smooth;
  const [compact, fold] = useState(false),
    [small, resize] = useState(true),
    [menu, show] = useState(false),
    [archived, archive] = useState(false),
    [following, follow] = useState(false);
  const [tab, select] = useState(0),
    [issues, setIssues] = useState(seed),
    [done, finish] = useState(31),
    [updates, post] = useState(initial),
    [busy, send] = useState(false),
    [notice, tell] = useState("");
  const serial = useRef(110),
    frame = useRef<HTMLElement>(null),
    panel = useRef<HTMLDivElement>(null),
    popup = useRef<HTMLDivElement>(null),
    tabs = useRef<HTMLDivElement>(null),
    trigger = useRef<HTMLButtonElement>(null),
    pending = useRef<number | undefined>(undefined);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      resize(entry.contentRect.width < 580),
    );
    observer.observe(frame.current!);
    return () => {
      observer.disconnect();
      clearTimeout(pending.current);
    };
  }, []);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => tell(""), 3000);
    return () => clearTimeout(timer);
  }, [notice]);
  useEffect(() => {
    if (!menu) return;
    popup.current?.querySelector("button")?.focus({ preventScroll: true });
    function outside(e: PointerEvent) {
      if (
        !popup.current?.contains(e.target as Node) &&
        !trigger.current?.contains(e.target as Node)
      )
        show(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [menu]);
  function top() {
    panel.current?.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  }
  function change(n: number) {
    select(n);
    const el = panel.current;
    if (el && el.scrollTop > 17) el.scrollTop = 17;
  }
  function create() {
    const next = serial.current++;
    setIssues((old) => [{ id: next, name: "Review payment flow" }, ...old]);
    change(1);
    tell("Issue #" + next + " created");
    onNewIssue?.(next);
  }
  function share() {
    if (busy || archived) return;
    send(true);
    pending.current = window.setTimeout(() => {
      post((old) => [
        "Shared a progress update · " + done + " issues complete",
        ...old,
      ]);
      change(2);
      send(false);
      tell("Update shared");
    }, 650);
  }
  function toggle() {
    follow(!following);
    tell(following ? "Notifications off" : "Following " + title);
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(url ?? location.href);
      tell("Link copied");
    } catch {
      tell("Could not copy. Copy the address manually.");
    }
  }
  function close() {
    show(false);
    trigger.current?.focus({ preventScroll: true });
  }
  const options = [
    ...(small
      ? [
          {
            name: following ? "Unfollow project" : "Follow project",
            run: toggle,
          },
          {
            name: busy ? "Sharing…" : "Share update",
            run: share,
            disabled: busy || archived,
          },
        ]
      : []),
    { name: "Copy link", run: copy },
    {
      name: archived ? "Restore project" : "Archive project",
      disabled: busy,
      run: () => {
        archive(!archived);
        onArchive?.(!archived);
        tell(archived ? "Project restored" : "Project archived");
      },
    },
  ];
  function navigate(
    e: React.KeyboardEvent,
    group: HTMLDivElement | null,
    current: number,
    activate: boolean,
  ) {
    const buttons = group?.querySelectorAll("button");
    if (!buttons?.length || e.defaultPrevented || e.nativeEvent.isComposing || e.altKey || e.metaKey || e.ctrlKey) return;
    const count = buttons.length;
    const n = (
      {
        ArrowDown: (current + 1) % count,
        ArrowRight: (current + 1) % count,
        ArrowUp: (current + count - 1) % count,
        ArrowLeft: (current + count - 1) % count,
        Home: 0,
        End: count - 1,
      } as Record<string, number>
    )[e.key];
    if (typeof n === "number") {
      e.preventDefault();
      buttons[n].focus();
      if (activate) change(n);
    }
  }
  const total = done + issues.length;
  return (
    <section className={s.root} aria-label={title} ref={frame}>
      <header className={s.bar}>
        {compact ? (
          <button
            type="button"
            className={s.truncate}
            onClick={top}
            aria-label={title + ", back to top"}
          >
            {title}
          </button>
        ) : (
          <nav aria-label="Breadcrumb">
            <button
              type="button"
              onClick={() => {
                change(0);
                top();
              }}
            >
              Projects
            </button>
            {!small && (
              <span aria-current="page" className={s.truncate}>
                {" "}
                / {title}
              </span>
            )}
          </nav>
        )}
        {!small && (
          <>
            <button type="button" onClick={toggle} aria-pressed={following}>
              {following ? "Following" : "Follow"}
            </button>
            <button type="button" onClick={share} disabled={archived || busy}>
              {busy ? "Sharing…" : "Share update"}
            </button>
          </>
        )}
        <button
          ref={trigger}
          type="button"
          aria-label="More actions"
          aria-expanded={menu}
          aria-haspopup="menu"
          onClick={() => show(!menu)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              show(true);
            }
          }}
        >
          •••
        </button>
        <button
          className={s.primary}
          disabled={archived}
          type="button"
          aria-label="New issue"
          onClick={create}
        >
          + New issue
        </button>
        {menu && (
          <motion.div
            className={s.menu}
            role="menu"
            aria-label="Project actions"
            ref={popup}
            initial={{ opacity: 0, y: reduce ? 0 : -5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={spring}
            onBlur={(e) => {
              if (
                !e.currentTarget.contains(e.relatedTarget as Node) &&
                e.relatedTarget !== trigger.current
              )
                show(false);
            }}
          >
            {options.map((x, i) => (
              <button
                type="button"
                key={i}
                role="menuitem"
                aria-disabled={!!x.disabled}
                tabIndex={-1}
                onKeyDown={(e) => {
                  if (e.defaultPrevented || e.nativeEvent.isComposing) return;
                  if (e.key === "Escape") {
                    e.preventDefault();
                    e.stopPropagation();
                    close();
                  }
                  else if (e.key === "Tab") show(false);
                  else navigate(e, popup.current, i, false);
                }}
                onClick={() => {
                  if (!x.disabled) {
                    close();
                    x.run();
                  }
                }}
              >
                {x.name}
              </button>
            ))}
          </motion.div>
        )}
      </header>
      <motion.div
        initial={false}
        animate={{ height: compact ? 0 : "auto", opacity: compact ? 0 : 1 }}
        transition={spring}
        style={{ overflow: "hidden" }}
        aria-hidden={compact}
      >
        <div className={s.intro}>
          <h2 className={s.heading}>{title}</h2>
          <span className={s.badge}>{archived ? "Archived" : "On track"}</span>
        </div>
        <p>{description}</p>
        <div className={s.people}>
          {["JL", "SK", "MP", "+2"].map((x) => (
            <span key={x}>{x}</span>
          ))}
          <span className={s.caption}>Led by Jo Lee · Oct 14</span>
        </div>
      </motion.div>
      <div
        role="tablist"
        ref={tabs}
        className={s.tabs}
        aria-label="Project sections"
      >
        {["Overview", "Issues", "Updates", "Files"].map((label, i) => (
          <button
            key={label}
            id={id + i}
            aria-controls={id + "panel"}
            role="tab"
            aria-selected={tab === i}
            tabIndex={tab === i ? 0 : -1}
            type="button"
            onClick={() => change(i)}
            onKeyDown={(e) => navigate(e, tabs.current, i, true)}
          >
            {label}{" "}
            <motion.span
              className={s.caption}
              key={[0, issues.length, updates.length, files.length][i]}
              initial={{ y: reduce ? 0 : 4 }}
              animate={{ y: 0 }}
              transition={spring}
            >
              {[null, issues.length, updates.length, files.length][i]}
            </motion.span>
            {tab === i && (
              <motion.span
                className={s.line}
                layoutId={id + "line"}
                transition={spring}
              />
            )}
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        aria-labelledby={id + tab}
        id={id + "panel"}
        className={s.panel}
        tabIndex={0}
        ref={panel}
        onScroll={(e) => fold(e.currentTarget.scrollTop > 16)}
      >
        <motion.div
          key={tab}
          className={s.content}
          initial={{ opacity: 0, x: reduce ? 0 : 6 }}
          animate={{ opacity: 1, x: 0 }}
          transition={spring}
        >
          {tab === 0 ? (
            <>
              <div className={s.bar}>
                {done} of {total} issues done{" "}
                <strong>{Math.round((100 * done) / total)}%</strong>
              </div>
              <div className={s.track}>
                <motion.div
                  animate={{ width: (done * 100) / total + "%" }}
                  transition={spring}
                />
              </div>
              <h3 className={s.title}>Milestones</h3>
              {[
                "✓   Payment methods",
                "◉   Review step",
                "○   Staged release",
              ].map((x, i) => (
                <div className={s.row} key={x}>
                  {x}
                  <span className={s.caption}>
                    {["Shipped", "In progress", "Oct 14"][i]}
                  </span>
                </div>
              ))}
              <h3 className={s.title}>Recent activity</h3>
              {updates.map((x, i) => (
                <div key={i} className={s.row}>
                  {x}
                </div>
              ))}
            </>
          ) : tab === 1 ? (
            <>
              {issues.map((item) => (
                <motion.div
                  layout={reduce ? false : "position"}
                  transition={spring}
                  className={s.row}
                  key={item.id}
                >
                  <button
                    type="button"
                    aria-label={"Mark #" + item.id + " done"}
                    onClick={(e) => {
                      const list = Array.from(
                          panel.current!.querySelectorAll("button"),
                        ),
                        i = list.indexOf(e.currentTarget);
                      (list[i + 1] ?? list[i - 1] ?? panel.current)?.focus();
                      setIssues((old) => old.filter((x) => x.id !== item.id));
                      finish((n) => n + 1);
                      tell("Issue #" + item.id + " completed");
                    }}
                  >
                    ○
                  </button>
                  <span className={s.caption}>#{item.id}</span>
                  <span>{item.name}</span>
                </motion.div>
              ))}
              {!issues.length && (
                <button
                  type="button"
                  onClick={() => {
                    setIssues(seed);
                    finish(31);
                    tell("Example issues reset");
                  }}
                >
                  Reset issues
                </button>
              )}
            </>
          ) : (
            (tab === 2 ? updates : files).map((x, i) => (
              <div key={i} className={s.row}>
                {x}
                <span className={s.caption}>
                  {tab === 2 ? "Posted" : "File"}
                </span>
              </div>
            ))
          )}
        </motion.div>
      </div>
      <div className={s.toast} role="status">
        {notice}
      </div>
    </section>
  );
}
export function PageHeaderPreview() {
  return (
    <div className={s.frame}>
      <PageHeader />
    </div>
  );
}
