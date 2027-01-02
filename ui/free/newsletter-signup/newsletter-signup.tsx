"use client";
import { useId, useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { presets, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import s from "./newsletter-signup.module.css";
import { Field } from "../field";
const valid = (value: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

export type Issue = { title: string; stories: string[] };
export type NewsletterSignupProps = {
  title?: string;
  description?: string;
  readers?: number;
  issues?: Issue[];
  onSubscribe: (email: string) => Promise<void | "existing">;
};
const editions = [
  {
    title: "A better first impression",
    stories: [
      "Empty states that teach",
      "Guide the first click",
      "What to measure",
    ],
  },
  {
    title: "Small details, faster forms",
    stories: [
      "Remember the last choice",
      "Keep labels visible",
      "Make errors actionable",
    ],
  },
];
export function NewsletterSignup({
  title = "Design notes, every Friday",
  description = "Three practical UI ideas in five minutes.",
  readers = 2480,
  issues = editions,
  onSubscribe,
}: NewsletterSignupProps) {
  const id = useId(),
    input = useRef<HTMLInputElement>(null),
    [address, set] = useState(""),
    [phase, go] = useState("idle"),
    reduce = useReducedMotion(),
    done = ["existing", "done"].includes(phase),
    busy = phase === "busy",
    error = phase === "invalid" || phase === "failed",
    items = issues.length ? issues : editions,
    edition = items[done ? 0 : items.length - 1];
  return (
    <section aria-labelledby={id + "title"} className={s.root}>
      <div className={s.inner}>
        <div>
          <h2 id={id + "title"} className={s.heading}>
            {title}
          </h2>
          <p>{description}</p>
          <form
            noValidate
            aria-busy={busy}
            onSubmit={async (e) => {
              e.preventDefault();
              if (done || busy) return;
              if (!valid(address)) {
                go("invalid");
                input.current?.focus({ preventScroll: true });
                return;
              }
              set(address.trim());
              go("busy");
              try {
                const result = await onSubscribe(address.trim());
                go(result === "existing" ? "existing" : "done");
              } catch {
                go("failed");
                if (document.activeElement === document.body)
                  input.current?.focus({ preventScroll: true });
              }
            }}
          >
            <Field inline label="Email address" id={id}>
              <input
                id={id}
                type="email"
                ref={input}
                className={s.entry}
                autoComplete="email"
                value={address}
                onChange={(e) => {
                  set(e.target.value);
                  go("idle");
                }}
                readOnly={busy || done}
                placeholder="you@example.com"
                aria-invalid={phase === "invalid"}
                aria-describedby={id + "hint"}
              />
            </Field>
            <button type="submit" className={s.primary} disabled={busy || done}>
              {busy
                ? "Joining…"
                : done
                  ? "Subscribed"
                  : phase === "failed"
                    ? "Try again"
                    : "Subscribe"}
            </button>
          </form>
          <div
            role={error ? "alert" : "status"}
            id={id + "hint"}
            className={s.caption}
          >
            {phase === "invalid"
              ? "Enter a valid email address."
              : phase === "failed"
                ? "Could not subscribe. Please try again."
                : phase === "existing"
                  ? "You’re already subscribed."
                  : done
                    ? "You’re on the list."
                    : "Once a week. Unsubscribe anytime."}
          </div>
          {done && (
            <button
              type="button"
              onClick={() => {
                go("idle");
                set("");
                input.current?.focus({ preventScroll: true });
              }}
            >
              Use another email
            </button>
          )}
        </div>
        <div>
          <div className={s.stack}>
            <AnimatePresence initial={false}>
              <motion.article
                key={String(done)}
                initial={reduce ? false : { y: -28, opacity: 0, rotate: -3 }}
                animate={{ y: 0, opacity: 1, rotate: 0 }}
                exit={{ opacity: 0 }}
                transition={reduce ? instant : presets.smooth}
              >
                <strong>Studio weekly</strong>
                <div className={s.caption}>
                  {done ? "To " + address.trim() : "Last Friday"}
                </div>
                <h3 className={s.title}>{edition.title}</h3>
                {edition.stories.map((text, i) => (
                  <div key={i} className={s.story}>
                    <span aria-hidden="true">0{i + 1}</span>
                    {text}
                  </div>
                ))}
              </motion.article>
            </AnimatePresence>
          </div>
          <footer className={s.caption}>
            {(readers + (phase === "done" ? 1 : 0)).toLocaleString("en-US")}{" "}
            readers{done ? ", including you" : ""}
          </footer>
        </div>
      </div>
    </section>
  );
}
export function NewsletterSignupPreview() {
  const joined = useRef(new Set<string>()),
    [fail, change] = useState(false);
  return (
    <div className={s.frame}>
      <NewsletterSignup
        onSubscribe={async (email) => {
          await new Promise((r) => setTimeout(r, 700));
          if (fail) throw Error("Demo");
          if (joined.current.has(email.toLowerCase())) return "existing";
          joined.current.add(email.toLowerCase());
        }}
      />
      <footer className={s.caption}>
        Demo only · No email sent{" "}
        <button type="button" aria-pressed={fail} onClick={() => change(!fail)}>
          Simulate failure{fail ? " ✓" : ""}
        </button>
      </footer>
    </div>
  );
}
