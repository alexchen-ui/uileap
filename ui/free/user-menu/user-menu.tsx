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
import s from "./user-menu.module.css";
import { createPortal } from "react-dom";
import { useImperativeHandle } from "react";
export type UserStatus = "available" | "busy" | "away";
export type ThemePreference = "light" | "dark" | "system";
export type UserMenuUser = {
  name: string;
  email: string;
  plan?: string;
  avatarSrc?: string;
  avatarSrcSet?: string;
};
export type UserMenuItem = {
  label: string;
  keys?: string[];
  icon?: ReactNode;
  onSelect?: () => void;
};
export type UserMenuProps = {
  user: UserMenuUser;
  items?: UserMenuItem[];
  showName?: boolean;
  theme?: ThemePreference;
  defaultTheme?: ThemePreference;
  onThemeChange?: (v: ThemePreference) => void;
  showTheme?: boolean;
  status?: UserStatus;
  defaultStatus?: UserStatus;
  onStatusChange?: (v: UserStatus) => void;
  onSignOut?: () => void | Promise<unknown>;
  signOutKeys?: string[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  align?: "start" | "center" | "end";
  portal?: boolean;
  ref?: Ref<HTMLButtonElement>;
  className?: string;
};
export const userStatuses = (["available", "busy", "away"] as const).map(
  (value) => ({ value, label: value[0].toUpperCase() + value.slice(1) }),
);
export function PresenceDot({
  status,
  className = "",
}: {
  status: UserStatus | "offline";
  className?: string;
}) {
  return (
    <i
      aria-label={status}
      className={s.dot + " " + className}
      data-state={status}
    />
  );
}
function Icon({ name }: { name: string }) {
  const paths: Record<string, string> = {
    light:
      "M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0",
    dark: "M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z",
    system: "M3 4h18v13H3zM12 17v3m-4 0h8",
    Profile: "M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21a8 6 0 0 1 16 0",
    Settings: "M3 7h6m5 0h7M3 17h10m5 0h3M9 5h5v4H9zm4 10h5v4h-5z",
    Billing: "M3 5h18v14H3zM3 10h18M7 15h3",
    exit: "M10 4H4v16h6m-1-8h12m-5-5 5 5-5 5",
    arrow: "m6 9 6 6 6-6",
  };
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={paths[name]} />
    </svg>
  );
}
export function UserMenu({
  user,
  items = [],
  showName,
  theme,
  defaultTheme = "system",
  onThemeChange,
  showTheme = true,
  status,
  defaultStatus = "available",
  onStatusChange,
  onSignOut,
  signOutKeys,
  open,
  defaultOpen = false,
  onOpenChange,
  align = "end",
  portal = true,
  ref,
  className = "",
}: UserMenuProps) {
  const id = useId(),
    reduce = useReducedMotion(),
    trigger = useRef<HTMLButtonElement>(null),
    panel = useRef<HTMLDivElement>(null),
    pending = useRef(0),
    typed = useRef({ time: 0, text: "" });
  useImperativeHandle(ref, () => trigger.current!);
  const [local, set] = useState(defaultOpen),
    visible = open ?? local,
    [mode, paint] = useState(defaultTheme),
    [presence, update] = useState(defaultStatus),
    [failed, fail] = useState(""),
    [busy, wait] = useState(false),
    [error, report] = useState(false),
    [active, hover] = useState(-1),
    [pos, place] = useState({ left: 0, top: 0, sheet: false }),
    [mounted, mount] = useState(false);
  const showStatus = !!(status || onStatusChange),
    current = status ?? presence,
    sheet = portal && pos.sheet;
  const portrait = (
    <span className={s.avatar}>
      {user.avatarSrc && failed !== user.avatarSrc ? (
        <img
          src={user.avatarSrc}
          srcSet={user.avatarSrcSet}
          alt=""
          decoding="async"
          onError={() => fail(user.avatarSrc!)}
        />
      ) : (
        user.name
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((n) => n[0])
          .join("")
      )}
      {showStatus && <PresenceDot status={current} />}
    </span>
  );
  function toggle(v: boolean, focus = 0) {
    pending.current = focus;
    set(v);
    onOpenChange?.(v);
    if (!v) {
      hover(-1);
      typed.current.text = "";
      trigger.current?.focus({ preventScroll: true });
    }
  }
  const rows = () =>
    Array.from(
      panel.current?.querySelectorAll<HTMLButtonElement>(
        "[role=menuitem],[aria-checked=true]",
      ) ?? [],
    );
  useEffect(() => mount(true), []);
  useEffect(() => {
    if (!visible || !mounted) return;
    function position() {
      const a = trigger.current!.getBoundingClientRect(),
        w = Math.min(280, innerWidth - 24),
        h = panel.current?.offsetHeight ?? 310,
        x =
          align === "center"
            ? a.left + (a.width - w) / 2
            : align === "start"
              ? a.left
              : a.right - w;
      place({
        sheet: innerWidth < 640,
        left: Math.max(12, Math.min(innerWidth - w - 12, x)),
        top: Math.max(
          12,
          a.bottom + 8 + h > innerHeight - 12 ? a.top - h - 8 : a.bottom + 8,
        ),
      });
    }
    position();
    if (pending.current)
      rows()
        .at(pending.current > 0 ? 0 : -1)
        ?.focus({ preventScroll: true });
    function outside(e: PointerEvent) {
      if (
        !panel.current?.contains(e.target as Node) &&
        !trigger.current?.contains(e.target as Node)
      )
        toggle(false);
    }
    function esc(e: KeyboardEvent) {
      if (e.defaultPrevented || e.isComposing) return;
      if (e.key === "Escape" || e.key === "Tab") {
        e.preventDefault();
        toggle(false);
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", esc);
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, true);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", esc);
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position, true);
    };
  }, [visible, mounted, align]);
  const trans = reduce ? instant : presets.snappy;
  function group(
    label: string,
    values: readonly string[],
    value: string,
    select: (v: string) => void,
  ) {
    return (
      <div className={s.group} role="group" aria-label={label}>
        <span>{label}</span>
        <div>
          {values.map((v) => (
            <button
              key={v}
              type="button"
              aria-label={v[0].toUpperCase() + v.slice(1)}
              role="menuitemradio"
              tabIndex={-1}
              aria-checked={value === v}
              onClick={(e) => {
                select(v);
                e.currentTarget.focus();
              }}
            >
              {value === v && (
                <motion.i
                  layoutId={reduce ? undefined : id + label}
                  transition={trans}
                />
              )}
              {label === "Theme" ? (
                <Icon name={v} />
              ) : (
                <PresenceDot status={v as UserStatus} />
              )}
            </button>
          ))}
        </div>
      </div>
    );
  }
  function row(item: UserMenuItem, i: number, exit = false) {
    return (
      <motion.button
        type="button"
        className={s.item}
        key={item.label}
        initial={reduce ? false : { opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={
          reduce
            ? instant
            : { ...presets.snappy, delay: i * durations.waveStep }
        }
        role="menuitem"
        aria-busy={exit && busy}
        tabIndex={-1}
        onFocus={() => hover(i)}
        onPointerMove={() => hover(i)}
        onClick={async () => {
          if (busy) return;
          if (!exit) {
            toggle(false);
            item.onSelect?.();
            return;
          }
          try {
            report(false);
            wait(true);
            await onSignOut?.();
            toggle(false);
          } catch {
            report(true);
          } finally {
            wait(false);
          }
        }}
      >
        {active === i && (
          <motion.i
            layoutId={reduce ? undefined : id + "row"}
            transition={trans}
          />
        )}{" "}
        {item.icon}
        {exit && busy ? "Signing out…" : item.label}
        <span className={s.caption} aria-hidden>
          {item.keys?.join(" ")}
        </span>
      </motion.button>
    );
  }
  const content = (
    <AnimatePresence>
      {visible && mounted && (
        <motion.div
          className={s.root + " " + (portal ? s.layer : s.inline)}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={reduce ? instant : { duration: durations.fast }}
        >
          {sheet && <div className={s.scrim} />}
          <motion.div
            className={s.surface + " " + (sheet ? s.sheet : "")}
            ref={panel}
            id={id}
            role="menu"
            aria-label="Account"
            style={sheet ? {} : portal ? { left: pos.left, top: pos.top } : {}}
            initial={
              reduce
                ? false
                : { opacity: 0, scale: sheet ? 1 : 0.94, y: sheet ? 90 : -8 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={trans}
            drag={sheet && !reduce ? "y" : false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.8 }}
            onDragEnd={(_, d) => {
              if (d.offset.y > 65 || d.velocity.y > 520) toggle(false);
            }}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return;
              const list = rows(),
                el = e.target as HTMLButtonElement,
                i = list.indexOf(el);
              if (!list.length) return;
              if (
                ["ArrowLeft", "ArrowRight"].includes(e.key) &&
                el.getAttribute("role") === "menuitemradio"
              ) {
                e.preventDefault();
                const buttons = Array.from(
                  el.parentElement!.querySelectorAll("button"),
                );
                buttons[
                  (buttons.indexOf(el) +
                    (e.key === "ArrowLeft" ? -1 : 1) +
                    buttons.length) %
                    buttons.length
                ].click();
                return;
              }
              let index = (
                {
                  ArrowDown: (i + 1) % list.length,
                  ArrowUp: (i + list.length - 1) % list.length,
                  Home: 0,
                  End: list.length - 1,
                } as Record<string, number>
              )[e.key];
              if (/^[a-z]$/i.test(e.key)) {
                const now = Date.now();
                typed.current.text =
                  (now - typed.current.time > 600 ? "" : typed.current.text) +
                  e.key.toLowerCase();
                typed.current.time = now;
                index = list.findIndex((a) =>
                  a.innerText
                    .trim()
                    .toLowerCase()
                    .startsWith(typed.current.text),
                );
              }
              if (index >= 0) {
                e.preventDefault();
                hover(-1);
                list[index].focus();
              }
            }}
          >
            <header>
              {portrait}
              <div>
                <div className={s.title}>
                  {user.name}{" "}
                  {user.plan && (
                    <small className={s.caption}>{user.plan}</small>
                  )}
                </div>
                <div className={s.caption}>{user.email}</div>
              </div>
            </header>
            {items.map((item, i) => row(item, i))}
            {showTheme &&
              group(
                "Theme",
                ["light", "dark", "system"],
                theme ?? mode,
                (v) => {
                  paint(v as ThemePreference);
                  onThemeChange?.(v as ThemePreference);
                },
              )}
            {showStatus &&
              group(
                "Status",
                userStatuses.map((a) => a.value),
                current,
                (v) => {
                  update(v as UserStatus);
                  onStatusChange?.(v as UserStatus);
                },
              )}
            {onSignOut &&
              row(
                {
                  icon: <Icon name="exit" />,
                  label: "Sign out",
                  keys: signOutKeys,
                },
                items.length,
                true,
              )}
            {error && <div role="alert">Sign out failed. Try again.</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
  return (
    <div className={s.wrap}>
      <div className={s.root}>
        <button
          type="button"
          ref={trigger}
          className={s.trigger + " " + className}
          aria-haspopup="menu"
          aria-expanded={visible}
          aria-controls={visible ? id : undefined}
          aria-label={
            "Account menu, " + user.name + (showStatus ? ", " + current : "")
          }
          onClick={(e) => toggle(!visible, e.detail ? 0 : 1)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              toggle(true, e.key === "ArrowDown" ? 1 : -1);
            }
          }}
        >
          {portrait}
          {showName && (
            <span>
              {user.name}
              <Icon name="arrow" />
            </span>
          )}
        </button>
      </div>
      {portal ? mounted && createPortal(content, document.body) : content}
    </div>
  );
}
export function UserMenuPreview() {
  const [msg, set] = useState("");
  return (
    <div className={s.frame}>
      <UserMenu
        portal={false}
        defaultOpen
        showName
        user={{ name: "Emma Collins", email: "emma@example.com", plan: "Pro" }}
        items={["Profile", "Settings", "Billing"].map((label, i) => ({
          label,
          keys: [["⌘", "P"], ["⌘", ","], []][i],
          icon: <Icon name={label} />,
          onSelect: () => set(label + " selected"),
        }))}
        signOutKeys={["⇧", "⌘", "Q"]}
        onSignOut={() => set("Signed out · Demo")}
        onThemeChange={(m) => set(m + " theme selected")}
      />
      <output className={s.caption}>{msg}</output>
    </div>
  );
}
