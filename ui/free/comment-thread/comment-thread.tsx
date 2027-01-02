"use client";
import { useId, useState, useRef } from "react";
import { motion } from "motion/react";
import { presets, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import s from "./comment-thread.module.css";
import { Field } from "../field";
export type ThreadItem = {
  id: string;
  name: string;
  body: string;
  parent?: string;
  likes?: number;
  liked?: boolean;
};
export type CommentThreadProps = {
  title: string;
  initial: ThreadItem[];
  author: string;
  onSave?: (items: ThreadItem[]) => Promise<void>;
  onResolve?: (done: boolean) => void;
};
export function CommentThread({
  title,
  initial,
  author,
  onSave,
  onResolve,
}: CommentThreadProps) {
  const [rows, set] = useState(initial),
    [done, resolve] = useState(false),
    [hidden, fold] = useState<string[]>([]),
    [target, reply] = useState(""),
    [edit, change] = useState(""),
    [draft, write] = useState(""),
    [remove, ask] = useState(""),
    [busy, wait] = useState(false),
    [error, warn] = useState(false),
    id = useId(),
    input = useRef<HTMLTextAreaElement>(null),
    reduce = useReducedMotion(),
    spring = reduce ? instant : presets.smooth;
  function compose(parent = "", item?: ThreadItem) {
    reply(parent);
    change(item?.id ?? "");
    write(item?.body ?? "");
    warn(false);
    ask("");
    input.current?.focus();
  }
  async function save(next: ThreadItem[], reset = false) {
    wait(true);
    warn(false);
    try {
      await onSave?.(next);
      set(next);
      ask("");
      if (reset) {
        fold(hidden.filter((x) => x !== target));
        compose();
      }
    } catch {
      warn(true);
    } finally {
      wait(false);
    }
  }
  function item(r: ThreadItem) {
    const children = rows.filter((x) => x.parent === r.id),
      closed = hidden.includes(r.id);
    return (
      <motion.article
        key={r.id}
        layout={!reduce}
        transition={spring}
        initial={reduce ? false : { opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <strong className={s.title}>
          <span aria-hidden="true">{r.name[0]}</span>
          {r.name}
        </strong>
        <p>{r.body || "Comment removed"}</p>
        {r.body && (
          <div className={s.actions}>
            <button
              type="button"
              aria-label={"Like " + r.name}
              aria-pressed={!!r.liked}
              onClick={() =>
                save(
                  rows.map((x) =>
                    x !== r
                      ? x
                      : {
                          ...x,
                          liked: !x.liked,
                          likes: (x.likes ?? 0) + (x.liked ? -1 : 1),
                        },
                  ),
                )
              }
            >
              👍 {r.likes || ""}
            </button>
            <button type="button" onClick={() => compose(r.parent || r.id)}>
              Reply
            </button>
            {r.name === author && (
              <>
                <button type="button" onClick={() => compose(r.parent, r)}>
                  Edit
                </button>
                <button type="button" onClick={() => ask(r.id)}>
                  Delete
                </button>
              </>
            )}
          </div>
        )}
        {remove === r.id && (
          <div className={s.actions}>
            <button
              type="button"
              onClick={() =>
                save(
                  children.length
                    ? rows.map((x) => (x === r ? { ...r, body: "" } : x))
                    : rows.filter((x) => x !== r),
                  edit === r.id,
                )
              }
            >
              Confirm delete
            </button>
            <button type="button" onClick={() => ask("")}>
              Cancel
            </button>
          </div>
        )}
        {!!children.length && (
          <>
            <button
              type="button"
              aria-expanded={!closed}
              onClick={() =>
                fold(
                  closed ? hidden.filter((x) => x !== r.id) : [...hidden, r.id],
                )
              }
            >
              {closed ? children.length + " replies" : "Hide replies"}
            </button>
            {!closed && <div className={s.nested}>{children.map(item)}</div>}
          </>
        )}
      </motion.article>
    );
  }
  return (
    <motion.section layout={!reduce} transition={spring} className={s.root}>
      <header>
        <strong>
          {done ? "Resolved · " : ""}
          {title}
        </strong>
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            resolve(!done);
            onResolve?.(!done);
          }}
        >
          {done ? "Reopen" : "Resolve"}
        </button>
      </header>
      <div className={s.caption}>
        {rows.filter((x) => x.body).length} comments
      </div>
      {!done && (
        <fieldset disabled={busy}>
          {rows.filter((x) => !x.parent).map(item)}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const body = draft.trim();
              if (body && !busy)
                save(
                  edit
                    ? rows.map((x) => (x.id === edit ? { ...x, body } : x))
                    : [
                        ...rows,
                        {
                          id:
                            id +
                            "-" +
                            crypto
                              .getRandomValues(new Uint32Array(3))
                              .join("-"),
                          name: author,
                          body,
                          parent: target,
                        },
                      ],
                  true,
                );
            }}
          >
            {(edit || target) && (
              <div>
                {edit
                  ? "Edit comment"
                  : "Replying to " + rows.find((x) => x.id === target)?.name}
                <button type="button" onClick={() => compose()}>
                  Cancel
                </button>
              </div>
            )}
            <Field id={id} inline label="Comment">
              <textarea
                className={s.entry}
                ref={input}
                rows={2}
                id={id}
                placeholder="Write a reply…"
                value={draft}
                onChange={(e) => write(e.target.value)}
                onKeyDown={(e) => {
                  if (e.nativeEvent.isComposing || e.defaultPrevented) return;
                  if (e.key === "Escape" && (edit || target)) {
                    e.preventDefault();
                    e.stopPropagation();
                    compose();
                  }
                  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                    e.preventDefault();
                    if (!e.repeat && draft.trim()) e.currentTarget.form?.requestSubmit();
                  }
                }}
              />
            </Field>
            {error && <span role="alert">Could not save. Try again.</span>}
            <button
              className={s.primary}
              type="submit"
              disabled={!draft.trim()}
            >
              {busy ? "Saving…" : edit ? "Save" : "Send"}
            </button>
          </form>
        </fieldset>
      )}
    </motion.section>
  );
}
const notes = [
  { id: "a", name: "Zoe Park", body: "Can we shorten the headline?", likes: 2 },
  {
    id: "b",
    parent: "a",
    name: "Alex Chen",
    body: "How about “Ship together”?",
  },
  { id: "c", parent: "a", name: "May Lu", body: "That fits on mobile." },
  { id: "d", name: "Eli Ali", body: "Ready for review." },
];
export function CommentThreadPreview() {
  const [fail, toggle] = useState(false),
    [key, reset] = useState(0);
  return (
    <div className={s.frame}>
      <CommentThread
        key={key}
        title="Hero headline"
        initial={notes}
        author="Alex Chen"
        onSave={async () => {
          if (fail) throw Error();
        }}
      />
      <div className={s.tabs}>
        <button type="button" aria-pressed={fail} onClick={() => toggle(!fail)}>
          Simulate error
        </button>
        <button
          type="button"
          onClick={() => {
            reset(key + 1);
            toggle(false);
          }}
        >
          Reset
        </button>
      </div>
    </div>
  );
}
