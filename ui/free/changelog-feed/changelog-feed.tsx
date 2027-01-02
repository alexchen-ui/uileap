"use client";
import { useId, useState, useRef, type ReactNode } from "react";
import { motion } from "motion/react";
import { presets, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import s from "./changelog-feed.module.css";
import { Field } from "../field";
const kinds = ["New", "Improved", "Fixed"] as const;
export type ReleaseEntry = {
  id: string;
  date: string;
  version: string;
  kind: (typeof kinds)[number];
  title: string;
  detail: string;
  media?: ReactNode;
};
export type ChangelogFeedProps = {
  entries: ReleaseEntry[];
  title?: string;
  onSubscribe?: (email: string) => Promise<void>;
};
export function ChangelogFeed({
  entries,
  title = "Changelog",
  onSubscribe,
}: ChangelogFeedProps) {
  const [tags, filter] = useState<string[]>([]),
    [opened, show] = useState(entries[0]?.id ?? ""),
    [mode, set] = useState("idle"),
    [email, write] = useState(""),
    id = useId(),
    subscribe = useRef<HTMLButtonElement>(null),
    area = useRef<HTMLDivElement>(null),
    reduce = useReducedMotion(),
    spring = reduce ? instant : presets.smooth;
  const list = entries.filter((x) => !tags.length || tags.includes(x.kind)),
    months = [...new Set(list.map((r) => r.date.slice(0, 7)))],
    format = (m: string) =>
      new Date(m + "-01T00:00:00Z").toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      });
  return (
    <section className={s.root}>
      <header>
        <h2 className={s.heading}>{title}</h2>
        {onSubscribe &&
          (mode === "idle" ? (
            <button
              type="button"
              className={s.primary}
              ref={subscribe}
              onClick={() => set("form")}
            >
              Subscribe
            </button>
          ) : mode === "done" ? (
            <span role="status">✓ Subscribed</span>
          ) : (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (mode === "busy") return;
                set("busy");
                try {
                  await onSubscribe(email.trim());
                  set("done");
                } catch {
                  set("failed");
                }
              }}
            >
              <Field id={id} inline label="Email">
                <input
                  id={id}
                  className={s.entry}
                  type="email"
                  readOnly={mode === "busy"}
                  autoFocus
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => write(e.target.value)}
                  placeholder="Email address"
                />
              </Field>
              <button type="submit" disabled={mode === "busy"}>
                {mode === "busy" ? "Joining…" : "Join"}
              </button>
              <button
                type="button"
                disabled={mode === "busy"}
                onClick={() => {
                  set("idle");
                  requestAnimationFrame(() => subscribe.current?.focus({ preventScroll: true }));
                }}
              >
                Cancel
              </button>
              {mode === "failed" && <span role="alert">Try again.</span>}
            </form>
          ))}
      </header>
      <div className={s.actions}>
        {kinds.map((t) => (
          <button
            type="button"
            key={t}
            aria-pressed={tags.includes(t)}
            onClick={() => {
              filter(
                tags.includes(t) ? tags.filter((x) => x !== t) : [...tags, t],
              );
              show("");
              area.current?.scrollTo(0, 0);
            }}
          >
            {t} {entries.filter((x) => x.kind === t).length}
          </button>
        ))}
        {!!tags.length && (
          <button
            type="button"
            onClick={() => {
              filter([]);
              show("");
            }}
          >
            Clear
          </button>
        )}
        <span role="status" className={s.caption}>
          {list.length} updates
        </span>
      </div>
      <nav aria-label="Release months">
        {months.map((m, i) => (
          <button
            key={m}
            type="button"
            aria-label={"Jump to " + format(m)}
            onClick={() => {
              const a = area.current!,
                h = a.querySelectorAll("h3")[i];
              a.scrollTo({
                top: a.scrollTop + h.getBoundingClientRect().top - a.getBoundingClientRect().top,
                behavior: reduce ? "instant" : "smooth",
              });
              h.focus({ preventScroll: true });
            }}
          >
            {format(m).slice(0, 3)}
          </button>
        ))}
      </nav>
      <div ref={area} className={s.list}>
        {months.map((m) => (
          <section key={m}>
            <h3 className={s.title} tabIndex={-1}>
              {format(m)}
            </h3>
            {list
              .filter((r) => r.date.startsWith(m))
              .map((r) => {
                const open = opened === r.id;
                return (
                  <article key={r.id}>
                    <button
                      className={s.line}
                      type="button"
                      aria-expanded={open}
                      aria-controls={id + r.id}
                      onClick={() => show(open ? "" : r.id)}
                    >
                      <span className={s.caption}>
                        {r.date.slice(-2)} {format(m).slice(0, 3)} · {r.version}
                      </span>
                      <span>{r.kind}</span>
                      <motion.span
                        transition={spring}
                        animate={{ rotate: open ? 180 : 0 }}
                      >
                        ⌄
                      </motion.span>
                      <strong>{r.title}</strong>
                    </button>
                    <motion.div
                      id={id + r.id}
                      inert={!open}
                      initial={false}
                      animate={{
                        height: open ? "auto" : 0,
                        opacity: open ? 1 : 0,
                      }}
                      transition={spring}
                      className={s.details}
                    >
                      <div>
                        {r.detail}
                        {r.media}
                      </div>
                    </motion.div>
                  </article>
                );
              })}
          </section>
        ))}
      </div>
    </section>
  );
}
const updates: ReleaseEntry[] = [
  "Brand palette",
  "Faster previews",
  "Stable sidebar",
  "Shared folders",
  "Search by author",
  "Keyboard navigation",
  "Activity report",
  "Image previews",
  "Correct export size",
].map((title, i) => ({
  id: String(i),
  date: "2026-0" + (9 - Math.floor(i / 3)) + "-" + (24 - i * 2),
  version: "v3." + (12 - i),
  title,
  kind: kinds[i % 3],
  detail: [
    "Save your team colors once and apply them to any layout.",
    "Previews now reuse images as you switch tabs.",
    "The sidebar stays in place when the document loads.",
    "Invite your team to a shared space.",
    "Type a name to find their work.",
    "Escape restores focus to the trigger.",
    "See weekly changes in one place.",
    "Large photos load as thumbnails first.",
    "Exports now preserve the selected dimensions.",
  ][i],
  media:
    i === 0 ? (
      <div className={s.colors}>
        {[1, 0.75, 0.5, 0.25, 0.1].map((x) => (
          <i key={x} style={{ opacity: x }} />
        ))}
      </div>
    ) : undefined,
}));
export function ChangelogFeedPreview() {
  return (
    <div className={s.frame}>
      <ChangelogFeed
        entries={updates}
        onSubscribe={async () => {
          await new Promise((r) => setTimeout(r, 450));
        }}
      />
    </div>
  );
}
