"use client";
import { useId, useState, useRef, useEffect, type ReactNode } from "react";
import { motion, useInView, AnimatePresence } from "motion/react";
import { presets, durations, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import s from "./cta-section.module.css";
export type CtaAction = {
  label: string;
  href?: string;
  onClick?: () => void;
  confirmedLabel?: string;
};
export type CtaSectionProps = {
  variant?: "centered" | "split" | "banner";
  title?: string;
  description?: string;
  primaryAction?: CtaAction;
  secondaryAction?: CtaAction | null;
  note?: string;
  faces?: string[];
  points?: string[];
  visual?: ReactNode;
  onDismiss?: () => void;
  className?: string;
};
const examples = {
  centered: [
    "Start building in minutes",
    "Try the full workspace with your team for 14 days.",
    "Start free trial",
    "Trial started",
    "Talk to sales",
    "Demo requested",
  ],
  split: [
    "One home for your team",
    "Bring projects, feedback and releases together.",
    "Create workspace",
    "Workspace created",
    "Book a demo",
    "Demo requested",
  ],
  banner: [
    "Meet the new workspace",
    "Move your projects in a few steps.",
    "See how it works",
    "Opened",
  ],
};
function Action({ item }: { item: CtaAction }) {
  const [done, set] = useState(false);
  if (item.href)
    return (
      <a href={item.href} onClick={item.onClick}>
        {item.label}
      </a>
    );
  return (
    <button
      type="button"
      aria-live={item.onClick ? undefined : "polite"}
      onClick={() => (item.onClick ? item.onClick() : set(!done))}
    >
      {done ? "✓ " + (item.confirmedLabel ?? item.label) : item.label}
    </button>
  );
}
function Setup() {
  const ref = useRef<HTMLDivElement>(null),
    seen = useInView(ref, { once: true }),
    reduce = useReducedMotion();
  const [step, set] = useState(0);
  useEffect(() => {
    if (!seen || reduce) return;
    const timer = window.setInterval(
      () =>
        set((n) => {
          return Math.min(n + 1, 3);
        }),
      durations.swap * 2000,
    );
    const stop = window.setTimeout(
      () => clearInterval(timer),
      durations.swap * 7000,
    );
    return () => {
      clearInterval(timer);
      clearTimeout(stop);
    };
  }, [seen, reduce]);
  const n = reduce ? 3 : step;
  return (
    <div className={s.setup} ref={ref}>
      <strong>Studio {n === 3 ? "· Ready" : ""}</strong>
      <div
        role="progressbar"
        aria-valuenow={n}
        aria-valuemin={0}
        aria-valuemax={3}
        aria-label="Workspace setup"
        className={s.track}
      >
        <motion.div
          initial={false}
          animate={{ scaleX: n / 3 }}
          transition={reduce ? instant : presets.smooth}
        />
      </div>
      {["Create workspace", "Import projects", "Invite teammates"].map(
        (label, i) => (
          <div key={label}>
            {n > i ? "✓" : "○"} {label}
          </div>
        ),
      )}
    </div>
  );
}
export function CtaSection({
  variant = "centered",
  title,
  description,
  primaryAction,
  secondaryAction,
  note = "No credit card required",
  faces = [],
  points = ["Unlimited projects", "Role-based access", "Cancel anytime"],
  visual,
  onDismiss,
  className = "",
}: CtaSectionProps) {
  const [closed, set] = useState(false),
    id = useId(),
    reduce = useReducedMotion();
  const [heading, body, first, confirm, second, reply] = examples[variant];
  const primary = primaryAction ?? { label: first, confirmedLabel: confirm },
    secondary =
      secondaryAction === undefined
        ? { label: second, confirmedLabel: reply }
        : secondaryAction;
  const banner = variant === "banner",
    split = variant === "split";
  return (
    <AnimatePresence initial={false} onExitComplete={onDismiss}>
      {(!banner || !closed) && (
        <motion.div
          key="content"
          exit={{ height: 0, opacity: 0, overflow: "hidden" }}
          transition={reduce ? instant : presets.smooth}
        >
          <section
            aria-labelledby={id}
            className={s.root + " " + className}
            data-layout={variant}
          >
            <div className={s.main}>
              <div>
                <h2 id={id} className={banner ? s.title : s.heading}>
                  {title ?? heading}
                </h2>
                <p className={s.caption}>{description ?? body}</p>
                {split && points.map((x, i) => <p key={i}>✓　{x}</p>)}
              </div>
              <div className={s.actions}>
                <Action key={variant + primary.label} item={primary} />
                {!banner && secondary && (
                  <Action
                    key={"second" + variant + secondary.label}
                    item={secondary}
                  />
                )}
                {banner && onDismiss && (
                  <button
                    type="button"
                    aria-label="Dismiss"
                    onClick={() => set(true)}
                  >
                    ×
                  </button>
                )}
              </div>
              {!split && !banner && (
                <div className={s.caption}>
                  {faces.slice(0, 4).map((src, i) => (
                    <img key={i} alt="" width={24} height={24} src={src} />
                  ))}{" "}
                  {note}
                </div>
              )}
            </div>
            {split && (visual ?? <Setup />)}
          </section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
export function CtaSectionPreview() {
  const [mode, set] = useState(0),
    [closed, close] = useState(false),
    activeMode = useRef(0),
    ref = useRef<HTMLDivElement>(null),
    reduce = useReducedMotion();
  return (
    <div className={s.frame} ref={ref}>
      <div className={s.tabs}>
        {["Centered", "Split", "Banner"].map((x, i) => (
          <button
            type="button"
            key={x}
            aria-pressed={i === mode}
            onClick={() => {
              activeMode.current = i;
              set(i);
              close(false);
            }}
          >
            {x}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={mode}
          initial={{ opacity: 0, y: reduce ? 0 : 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={reduce ? instant : presets.snappy}
        >
          {closed ? (
            <button
              ref={(node) => { if (document.activeElement === document.body) node?.focus({ preventScroll: true }); }}
              type="button"
              onClick={() => {
                close(false);
                ref.current
                  ?.querySelector<HTMLButtonElement>("[aria-pressed=true]")
                  ?.focus({ preventScroll: true });
              }}
            >
              Show the banner again
            </button>
          ) : (
            <CtaSection
              variant={mode === 2 ? "banner" : mode ? "split" : "centered"}
              onDismiss={() => { if (activeMode.current === 2) close(true); }}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
