"use client";
import { useId, useState, type ReactNode } from "react";
import { durations } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import s from "./logo-marquee.module.css";
export type LogoMarqueeBrand = {
  name: string;
  icon: ReactNode;
  color?: string;
  colorIcon?: ReactNode;
};
export type LogoMarqueeProps = {
  title?: string;
  description?: string;
  brands?: LogoMarqueeBrand[];
  tone?: "mono" | "color";
};
const sample = [
  "Orbit",
  "Layers",
  "Summit",
  "Prism",
  "Grid",
  "Bloom",
  "Signal",
].map((name, i) => ({
  name,
  icon: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
      {Array.from({ length: i + 3 }, (_, j) => (
        <ellipse
          key={j}
          cx="12"
          cy="6"
          rx={4 - i * 0.36}
          ry="6"
          transform={"rotate(" + (j * 360) / (i + 3) + " 12 12)"}
        />
      ))}
    </svg>
  ),
  color: [
    "#4279ed",
    "#8593ee",
    "#14a486",
    "#df566f",
    "#eb8920",
    "#ad62ea",
    "#2895da",
  ][i],
}));
export function LogoMarquee({
  title = "Connected tools",
  description = "Bring your team’s favorite tools into one workspace.",
  brands = sample,
  tone = "color",
}: LogoMarqueeProps) {
  const id = useId(),
    reduced = useReducedMotion();
  const [paused, set] = useState(false);
  const moving = !reduced && brands.length > 1;
  return (
    <section className={s.root} aria-labelledby={id}>
      <header>
        <h2 id={id} className={s.title}>
          {title}
        </h2>
        <span className={s.caption}>{description}</span>
      </header>
      <div className={moving ? s.window : undefined}>
        <div
          className={moving ? s.track : s.staticList}
          style={{
            animationDuration: brands.length * durations.spin * 4 + "s",
            animationPlayState: paused ? "paused" : "running",
          }}
        >
          {(moving ? [false, true] : [false]).map((copy) => (
            <ul key={String(copy)} aria-hidden={copy || undefined}>
              {brands.map((b, i) => (
                <li key={i} className={s.title}>
                  <span
                    aria-hidden
                    style={{ color: tone === "color" ? b.color : undefined }}
                  >
                    {tone === "color" ? (b.colorIcon ?? b.icon) : b.icon}
                  </span>
                  {b.name}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
      {moving && (
        <button
          type="button"
          onClick={() => set(!paused)}
          aria-pressed={paused}
          aria-label="Pause logo motion"
        >
          <svg
            width="14"
            height="14"
            aria-hidden
            viewBox="0 0 16 16"
            fill="currentColor"
          >
            <path d={paused ? "M4 2L14 8L4 14Z" : "M4 2h3v12H4zM9 2h3v12H9z"} />
          </svg>
          {paused ? "Play" : "Pause"}
        </button>
      )}
    </section>
  );
}
export function LogoMarqueePreview() {
  return (
    <div className={s.frame}>
      <LogoMarquee />
    </div>
  );
}
