"use client";
import { useId, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { presets, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import s from "./hero-section.module.css";
export type HeroAction = { label: string; href?: string; onClick?: () => void };
export type HeroSectionProps = {
  title: string;
  description: string;
  primaryAction: HeroAction;
  secondaryAction?: HeroAction;
  media?: ReactNode;
  note?: string;
  variant?: "centered" | "split" | "minimal";
};
export function HeroSection({
  title,
  description,
  primaryAction,
  secondaryAction,
  media,
  note,
  variant = "centered",
}: HeroSectionProps) {
  const id = useId(),
    reduce = useReducedMotion(),
    spring = reduce ? instant : presets.smooth;
  function action(a: HeroAction, primary = false) {
    const cls = primary ? s.primary : s.secondary;
    return a.href ? (
      <a className={cls} href={a.href} onClick={a.onClick}>
        {a.label}
      </a>
    ) : (
      <button type="button" className={cls} onClick={a.onClick}>
        {a.label}
      </button>
    );
  }
  return (
    <section className={s.root} aria-labelledby={id}>
      <div className={s.layout} data-mode={variant}>
        <motion.div
          transition={spring}
          initial={reduce ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h2 className={s.heading} id={id}>
            {title}
          </h2>
          <p>{description}</p>
          <div className={s.actions}>
            {action(primaryAction, true)}
            {secondaryAction && action(secondaryAction)}
          </div>
          {note && (
            <p className={s.caption} role="status">
              {note}
            </p>
          )}
        </motion.div>
        {media && variant !== "minimal" && (
          <motion.div
            className={s.media}
            initial={reduce ? false : { opacity: 0, y: 24, rotateX: 9 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={spring}
          >
            {media}
          </motion.div>
        )}
      </div>
    </section>
  );
}
const stats = [
  ["$482.9K", "118%", "214", "$6.1K"],
  ["$451.8K", "114%", "572", "$19.4K"],
  ["$389.2K", "107%", "1,802", "$84.2K"],
];
function Dashboard() {
  const [range, change] = useState(0),
    reduce = useReducedMotion();
  return (
    <div className={s.card}>
      <header>
        <strong>Revenue overview</strong>
        <div>
          {["30D", "90D", "12M"].map((v, i) => (
            <button
              key={v}
              type="button"
              aria-pressed={range === i}
              onClick={() => change(i)}
            >
              {v}
            </button>
          ))}
        </div>
      </header>
      <dl aria-live="polite">
        {["MRR", "Net retention", "New customers", "Churned MRR"].map(
          (label, i) => {
            const path = Array.from({ length: 16 }, (_, j) =>
              [
                j * 8,
                Math.round(
                  22 +
                    Math.sin(j * 0.9 + i + range) * 3 +
                    Math.cos(j * 1.7) * 2 -
                    j * (i === 3 ? -0.6 : 1.1),
                ),
              ].join(","),
            ).join(" ");
            return (
              <div key={label}>
                <dt className={s.caption}>{label}</dt>
                <dd className={s.heading}>{stats[range][i]}</dd>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 120 40"
                  preserveAspectRatio="none"
                >
                  <motion.polyline
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    vectorEffect="non-scaling-stroke"
                    initial={false}
                    animate={{ points: path }}
                    transition={reduce ? instant : presets.smooth}
                  />
                </svg>
              </div>
            );
          },
        )}
      </dl>
    </div>
  );
}
export function HeroSectionPreview() {
  const [trial, start] = useState(false),
    [demo, book] = useState(false);
  return (
    <div className={s.frame}>
      <HeroSection
        title="See where revenue grows"
        description="Follow recurring revenue, retention and churn in one place."
        primaryAction={{
          label: trial ? "Trial started" : "Start free trial",
          onClick: () => { book(false); start(!trial); },
        }}
        secondaryAction={{
          label: demo ? "Demo requested" : "Book a demo",
          onClick: () => { start(false); book(!demo); },
        }}
        note={
          demo
            ? "Demo request simulated."
            : trial
              ? "Trial simulated. No account created."
              : "Free for 14 days."
        }
        media={<Dashboard />}
      />
    </div>
  );
}
