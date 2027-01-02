"use client";
import { useId, useState, useRef, type ReactNode } from "react";
import { motion } from "motion/react";
import { presets, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import s from "./site-footer.module.css";
import { Field } from "../field";
const valid = (value: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
export type SiteFooterLink = {
  label: string;
  href?: string;
  external?: boolean;
};
type Newsletter = {
  title?: string;
  description?: string;
  placeholder?: string;
  onSubscribe?: (email: string) => Promise<void> | void;
};
export type SiteFooterProps = {
  variant?: "columns" | "minimal" | "logo";
  brand?: { name: string; mark?: ReactNode; href?: string };
  tagline?: string;
  columns?: { title: string; links: SiteFooterLink[] }[];
  links?: SiteFooterLink[];
  legal?: SiteFooterLink[];
  socials?: SiteFooterLink[];
  newsletter?: Newsletter | null;
  status?: {
    label: string;
    tone?: "success" | "warning" | "danger";
    href?: string;
  } | null;
  year?: number;
  onNavigate?: (link: SiteFooterLink) => void;
  className?: string;
};
const sample = [
  ["Product", "Components", "Blocks", "Pricing"],
  ["Resources", "Docs", "Guides", "Changelog"],
  ["Company", "About", "Careers", "Contact"],
].map(([title, ...labels]) => ({
  title,
  links: labels.map((label) => ({ label })),
}));
function Subscribe({
  title = "Monthly release notes",
  placeholder = "Work email",
  description = "One email a month. Unsubscribe anytime.",
  onSubscribe,
}: Newsletter) {
  const id = useId(),
    reduce = useReducedMotion(),
    ref = useRef<HTMLInputElement>(null);
  const [email, set] = useState(""),
    [state, change] = useState<"idle" | "invalid" | "busy" | "error" | "done">(
      "idle",
    );
  const busy = state === "busy",
    done = state === "done",
    invalid = state === "invalid";
  return (
    <form
      noValidate
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy || done) return;
        if (!valid(email)) {
          change("invalid");
          ref.current?.focus();
          return;
        }
        set(email.trim());
        change("busy");
        try {
          if (onSubscribe) await onSubscribe(email.trim());
          else await new Promise((resolve) => setTimeout(resolve, 650));
          change("done");
        } catch {
          change("error");
        }
      }}
    >
      <label className={s.title} htmlFor={id}>
        {title}
      </label>
      <div className={s.entry}>
        <Field inline label="Email address" id={id}>
          <input
            id={id}
            ref={ref}
            type="email"
            autoComplete="email"
            placeholder={placeholder}
            value={email}
            required
            readOnly={busy || done}
            aria-invalid={invalid}
            aria-describedby={id + "hint"}
            onChange={(e) => {
              set(e.target.value);
              if (invalid && !valid(e.target.value)) return;
              change("idle");
            }}
            onBlur={() => {
              if (email && !valid(email)) change("invalid");
            }}
          />
        </Field>
        <button type="submit" className={s.primary} aria-busy={busy} disabled={busy || done}>
          <motion.span
            style={{ display: "block" }}
            key={state}
            initial={{ opacity: 0, y: reduce ? 0 : 3 }}
            animate={{ opacity: 1, y: 0 }}
            transition={reduce ? instant : presets.snappy}
          >
            {done
              ? "✓ Subscribed"
              : busy
                ? "Sending…"
                : state === "error"
                  ? "Retry"
                  : "Subscribe"}
          </motion.span>
        </button>
      </div>
      <div className={s.caption} role="status" id={id + "hint"}>
        {invalid
          ? "Enter a valid email address."
          : state === "error"
            ? "Could not subscribe. Please try again."
            : done
              ? "Check " + email.trim() + " to confirm."
              : description}
      </div>
    </form>
  );
}
export function SiteFooter({
  variant = "columns",
  brand = { name: "UILeap" },
  tagline = "Editable components for web and mobile.",
  columns = sample,
  links = columns.flatMap((c) => c.links.slice(0, 1)),
  legal = [{ label: "Privacy" }, { label: "Terms" }],
  socials = [],
  newsletter = {},
  status = { label: "All systems normal" },
  year = new Date().getFullYear(),
  onNavigate,
  className = "",
}: SiteFooterProps) {
  function link(x: SiteFooterLink) {
    return x.href ? (
      <a
        key={x.label}
        href={x.href}
        onClick={(event) => {
          if (!event.defaultPrevented && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey)
            onNavigate?.(x);
        }}
        target={x.external ? "_blank" : undefined}
        rel={x.external ? "noopener noreferrer" : undefined}
      >
        {x.label}
        {x.external && (
          <svg width="12" height="12" aria-hidden viewBox="0 0 12 12">
            <path fill="none" stroke="currentColor" d="M3 9L10 2H3M10 2V9" />
          </svg>
        )}
      </a>
    ) : onNavigate ? (
      <button key={x.label} type="button" onClick={() => onNavigate(x)}>
        {x.label}
        {x.external && (
          <svg width="12" height="12" aria-hidden viewBox="0 0 12 12">
            <path fill="none" stroke="currentColor" d="M3 9L10 2H3M10 2V9" />
          </svg>
        )}
      </button>
    ) : (
      <span key={x.label}>{x.label}</span>
    );
  }
  const name = (
    <>
      {brand.mark} {brand.name}
    </>
  );
  return (
    <footer className={s.root + " " + className}>
      <div className={s.main}>
        <div>
          <div className={s.heading}>
            {brand.href ? (
              <a
                href={brand.href}
                onClick={() =>
                  onNavigate?.({ label: brand.name, href: brand.href })
                }
              >
                {name}
              </a>
            ) : (
              name
            )}
          </div>
          <p className={s.caption}>{tagline}</p>
          {variant === "columns" && newsletter && <Subscribe {...newsletter} />}
        </div>
        <nav
          aria-label="Footer"
          className={variant === "minimal" ? s.inline : s.groups}
        >
          {variant === "minimal"
            ? links.map(link)
            : columns.map((group) => (
                <div key={group.title}>
                  <h3 className={s.title}>{group.title}</h3>
                  {group.links.map(link)}
                </div>
              ))}
        </nav>
      </div>
      <div className={s.bottom}>
        <div className={s.inline}>
          © {year} {brand.name}
          {legal.map(link)}
        </div>
        <div className={s.inline}>
          {status && (
            <span className={s.pill}>
              {status.tone === "danger"
                ? "! "
                : status.tone === "warning"
                  ? "△ "
                  : "● "}
              {link(status)}
            </span>
          )}
          {socials.map(link)}
        </div>
      </div>
      {variant === "logo" && (
        <div className={s.word + " " + s.heading} aria-hidden>
          {brand.mark ?? (
            <svg viewBox="0 0 76 22" fill="currentColor">
              <text
                x="38"
                y="19"
                textAnchor="middle"
                textLength="72"
                lengthAdjust="spacingAndGlyphs"
              >
                {brand.name}
              </text>
            </svg>
          )}
        </div>
      )}
    </footer>
  );
}
export function SiteFooterPreview() {
  const [mode, set] = useState(0),
    [notice, tell] = useState("");
  const reduce = useReducedMotion(),
    fail = useRef(true);
  return (
    <div className={s.frame}>
      <div className={s.tabs}>
        {["Columns", "Minimal", "Logo"].map((x, i) => (
          <button
            key={x}
            aria-pressed={mode === i}
            type="button"
            onClick={() => {
              set(i);
              tell("");
            }}
          >
            {x}
          </button>
        ))}
      </div>
      <motion.div
        key={mode}
        initial={{ opacity: 0, y: reduce ? 0 : 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={reduce ? instant : presets.smooth}
      >
        <SiteFooter
          variant={mode === 0 ? "columns" : mode === 1 ? "minimal" : "logo"}
          socials={[
            { label: "GitHub", external: true },
            { label: "X", external: true },
          ]}
          onNavigate={(l) => tell(l.label + " · Demo link")}
          newsletter={{
            onSubscribe: async (email) => {
              await new Promise((resolve) => setTimeout(resolve, 600));
              if (fail.current && email === "retry@example.com") {
                fail.current = false;
                throw Error();
              }
            },
          }}
        />
      </motion.div>
      <div role="status" className={s.caption}>
        {notice}
      </div>
    </div>
  );
}
