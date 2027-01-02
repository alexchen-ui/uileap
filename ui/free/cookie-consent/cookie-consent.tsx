"use client";
import {
  useId,
  useMemo,
  useState,
  useRef,
  useEffect,
  type Ref,
  type ReactNode,
} from "react";
import {
  motion,
  AnimatePresence,
  animate,
  useMotionValue,
  useTransform,
} from "motion/react";
import { presets, durations, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import s from "./cookie-consent.module.css";
import { useImperativeHandle } from "react";
import { springs } from "../../motion";
export type CookieCategory = {
  id: string;
  label: string;
  description?: string;
  required?: boolean;
  defaultEnabled?: boolean;
};
export type CookieConsentValue = Record<string, boolean>;
export type CookieConsentAction =
  "accept-all" | "reject-all" | "save" | "reset";
export type StoredCookieConsent = {
  value: CookieConsentValue;
  version: string;
  updatedAt: string;
};
export type CookieConsentHandle = {
  openPreferences: () => void;
  closePreferences: () => void;
  reset: () => void;
};
export const defaultCookieCategories: CookieCategory[] = [
  {
    id: "necessary",
    label: "Strictly necessary",
    description: "Keep your session and cart secure.",
    required: true,
  },
  {
    id: "preferences",
    label: "Preferences",
    description: "Remember language and display settings.",
  },
  {
    id: "analytics",
    label: "Analytics",
    description: "Measure visits and page performance.",
  },
  {
    id: "marketing",
    label: "Marketing",
    description: "Personalize ads and measure campaigns.",
  },
];
const defaults = {
  message:
    "Optional cookies remember settings, measure visits and personalize ads." as ReactNode,
  customize: "Customize",
  rejectAll: "Reject all",
  acceptAll: "Accept all",
  save: "Save choices",
  alwaysOn: "Always on",
  preferencesTitle: "Cookie preferences",
  preferencesDescription: "Change your choices anytime." as ReactNode,
  close: "Close",
  reopen: "Cookie preferences",
};
export type CookieConsentLabels = typeof defaults;
export type CookieConsentProps = {
  categories?: CookieCategory[];
  value?: CookieConsentValue | null;
  defaultValue?: CookieConsentValue | null;
  onChange?: (
    value: CookieConsentValue | null,
    detail: { action: CookieConsentAction; updatedAt: Date },
  ) => void;
  storageKey?: string;
  version?: string;
  preferencesOpen?: boolean;
  defaultPreferencesOpen?: boolean;
  onPreferencesOpenChange?: (open: boolean) => void;
  policy?: { label: string; href?: string; onClick?: () => void };
  position?: "bottom" | "bottom-left" | "bottom-right";
  strategy?: "absolute" | "fixed";
  showReopenButton?: boolean;
  reopenSide?: "left" | "right";
  labels?: Partial<CookieConsentLabels>;
  className?: string;
  ref?: Ref<CookieConsentHandle>;
};
export function readCookieConsent(
  storageKey: string,
  version = "1",
): StoredCookieConsent | null {
  try {
    const x = JSON.parse(localStorage.getItem(storageKey) ?? "null");
    if (
      x?.version === version &&
      typeof x.updatedAt === "string" && Number.isFinite(Date.parse(x.updatedAt)) &&
      x.value &&
      typeof x.value === "object" &&
      !Array.isArray(x.value) &&
      Object.values(x.value).every((v) => typeof v === "boolean")
    )
      return x;
  } catch {}
  return null;
}
function Cookie() {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      aria-hidden
    >
      <path d="M13 2a10 10 0 1 0 9 10q-5 0-5-5-5 0-4-5Z" />
      <path strokeLinecap="round" strokeWidth="2.8" d="M8 9h0m6 7h0m-6-1h0" />
    </svg>
  );
}
export function CookieConsent({
  categories = defaultCookieCategories,
  value,
  defaultValue = null,
  onChange,
  storageKey,
  version = "1",
  preferencesOpen,
  defaultPreferencesOpen = false,
  onPreferencesOpenChange,
  policy,
  position = "bottom",
  strategy = "fixed",
  showReopenButton = true,
  reopenSide,
  labels,
  className = "",
  ref,
}: CookieConsentProps) {
  const id = useId(),
    reduce = useReducedMotion(),
    text = { ...defaults, ...labels },
    [local, set] = useState(defaultValue),
    [ready, load] = useState(false),
    [editing, edit] = useState(defaultPreferencesOpen),
    [draft, change] = useState<CookieConsentValue>({}),
    heading = useRef<HTMLHeadingElement>(null),
    trigger = useRef<HTMLButtonElement>(null),
    returning = useRef(false);
  const saved = value === undefined ? local : value,
    open = preferencesOpen ?? editing,
    small = !!saved && !open;
  function normalize(input: CookieConsentValue | null, all?: boolean) {
    return Object.fromEntries(
      categories.map((c) => [
        c.id,
        !!c.required || (all ?? input?.[c.id] ?? !!c.defaultEnabled),
      ]),
    );
  }
  useEffect(() => {
    const next = (storageKey && readCookieConsent(storageKey, version)?.value) || defaultValue;
    set(next);
    if (open) change(normalize(value === undefined ? next : value));
    load(true);
  }, [storageKey, version]);
  useEffect(() => {
    if (!ready) return;
    if (open) {
      change(normalize(saved));
      heading.current?.focus({ preventScroll: true });
    } else if (returning.current) {
      trigger.current?.focus({ preventScroll: true });
      returning.current = false;
    }
  }, [open, ready, small]);
  function panel(next: boolean) {
    returning.current = !next;
    edit(next);
    if (next !== open) onPreferencesOpenChange?.(next);
  }
  function commit(action: CookieConsentAction) {
    const next =
        action === "reset"
          ? null
          : normalize(
              draft,
              action === "save" ? undefined : action === "accept-all",
            ),
      updatedAt = new Date();
    if (storageKey)
      try {
        if (next)
          localStorage.setItem(
            storageKey,
            JSON.stringify({ version, value: next, updatedAt }),
          );
        else localStorage.removeItem(storageKey);
      } catch {}
    set(next);
    panel(false);
    onChange?.(next, { action, updatedAt });
  }
  useImperativeHandle(ref, () => ({
    openPreferences: () => panel(true),
    closePreferences: () => panel(false),
    reset: () => commit("reset"),
  }));
  if (!ready || (small && !showReopenButton)) return null;
  const side = small
    ? (reopenSide ?? (position === "bottom-right" ? "right" : "left"))
    : position.slice(7);
  const decisions = (
    <>
      <button
        type="button"
        className={s.soft}
        onClick={() => commit("reject-all")}
      >
        {text.rejectAll}
      </button>
      <button
        type="button"
        className={s.soft}
        onClick={() => commit("accept-all")}
      >
        {text.acceptAll}
      </button>
    </>
  );
  const optional = categories.filter((c) => !c.required);
  return (
    <div
      className={s.root + " " + className}
      style={{
        position: strategy,
        justifyContent:
          side === "left"
            ? "flex-start"
            : side === "right"
              ? "flex-end"
              : "center",
      }}
    >
      <motion.div
        layout={!reduce}
        initial={reduce ? false : { opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={reduce ? instant : small ? springs.shrink : springs.grow}
        className={s.surface}
        style={{
          width: small ? 44 : open ? 420 : 660,
          borderRadius: small ? 22 : 18,
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape" && open && !e.defaultPrevented && !e.nativeEvent.isComposing) {
            e.preventDefault();
            e.stopPropagation();
            panel(false);
          }
        }}
      >
        <motion.div
          key={small ? "chip" : open ? "settings" : "bar"}
          initial={{ opacity: 0, y: reduce ? 0 : 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={reduce ? instant : presets.snappy}
          className={s.face}
        >
          {small ? (
            <button
              type="button"
              className={s.chip}
              ref={trigger}
              aria-label={text.reopen}
              aria-haspopup="dialog"
              onClick={() => panel(true)}
            >
              <Cookie />
            </button>
          ) : open ? (
            <section role="dialog" aria-labelledby={id} className={s.panel}>
              <header>
                <h2 tabIndex={-1} ref={heading} className={s.title} id={id}>
                  {text.preferencesTitle}
                </h2>
                <button
                  type="button"
                  aria-label={text.close}
                  onClick={() => panel(false)}
                >
                  ×
                </button>
              </header>
              <div className={s.caption}>{text.preferencesDescription}</div>
              <div className={s.list}>
                {categories.map((c, i) => (
                  <div className={s.row} key={c.id}>
                    <div>
                      <span id={id + "l" + i}>{c.label}</span>
                      <div id={id + "d" + i} className={s.caption}>
                        {c.description}
                      </div>
                    </div>
                    {c.required ? (
                      <span className={s.caption}>{text.alwaysOn}</span>
                    ) : (
                      <button
                        type="button"
                        role="switch"
                        aria-checked={!!draft[c.id]}
                        aria-labelledby={id + "l" + i}
                        aria-describedby={id + "d" + i}
                        onClick={() =>
                          change({ ...draft, [c.id]: !draft[c.id] })
                        }
                      >
                        <motion.i
                          initial={false}
                          animate={{ x: draft[c.id] ? 14 : 0 }}
                          transition={reduce ? instant : presets.snappy}
                        />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <div className={s.actions}>
                {decisions}
                <button
                  type="button"
                  className={s.primary}
                  aria-describedby={id + "count"}
                  onClick={() => commit("save")}
                >
                  {text.save}
                </button>
              </div>
              <span className={s.sr} id={id + "count"}>
                {optional.filter((c) => draft[c.id]).length} of{" "}
                {optional.length} optional categories allowed
              </span>
            </section>
          ) : (
            <section
              role="dialog"
              aria-label={text.preferencesTitle}
              aria-describedby={id + "msg"}
              className={s.bar}
            >
              <div id={id + "msg"}>
                {text.message}{" "}
                {policy &&
                  (policy.href ? (
                    <a href={policy.href} onClick={policy.onClick}>
                      {policy.label}
                    </a>
                  ) : (
                    <button type="button" onClick={policy.onClick}>
                      {policy.label}
                    </button>
                  ))}
              </div>
              <div className={s.actions}>
                <button type="button" ref={trigger} onClick={() => panel(true)}>
                  {text.customize}
                </button>
                {decisions}
              </div>
            </section>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}
export function CookieConsentPreview() {
  const ref = useRef<CookieConsentHandle>(null),
    [summary, update] = useState("Optional cookies are off.");
  return (
    <div className={s.frame}>
      <div className={s.site}>
        <div aria-hidden className={s.blocks}>
          <i />
          <i />
          <i />
        </div>
        <CookieConsent
          strategy="absolute"
          ref={ref}
          onChange={(v) =>
            update(
              !v
                ? "Optional cookies are off."
                : Object.keys(v).filter((k) => v[k]).length -
                    1 +
                    " of 3 optional categories allowed.",
            )
          }
        />
      </div>
      <footer className={s.caption}>
        <span role="status">{summary}</span>
        <button type="button" onClick={() => ref.current?.reset()}>
          Ask again
        </button>
      </footer>
    </div>
  );
}
