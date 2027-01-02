"use client";
import { useId, useState, useRef, useEffect } from "react";
import { motion } from "motion/react";
import { presets, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import s from "./site-header.module.css";
export type HeaderLink = { label: string; href: string; description?: string };
export type SiteHeaderProps = {
  brand: string;
  items: (HeaderLink & { links?: HeaderLink[] })[];
  action?: HeaderLink;
  variant?: "mega" | "simple" | "centered";
  onNavigate?: (link: HeaderLink) => void;
};
export function SiteHeader({
  brand,
  items,
  action,
  variant = "mega",
  onNavigate,
}: SiteHeaderProps) {
  const [sheet, menu] = useState(false),
    [panel, open] = useState(-1),
    root = useRef<HTMLElement>(null),
    toggle = useRef<HTMLButtonElement>(null),
    nav = useRef<HTMLElement>(null),
    timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined),
    reduce = useReducedMotion(),
    id = useId();
  function close() {
    clearTimeout(timer.current);
    menu(false);
    open(-1);
  }
  useEffect(() => {
    function outside(e: PointerEvent) {
      if (!root.current?.contains(e.target as Node)) close();
    }
    let narrow = root.current!.clientWidth <= 565;
    const observer = new ResizeObserver(([box]) => {
      const next = box.contentRect.width <= 565;
      if (next !== narrow) close();
      narrow = next;
    });
    observer.observe(root.current!);
    document.addEventListener("pointerdown", outside);
    return () => {
      clearTimeout(timer.current);
      observer.disconnect();
      document.removeEventListener("pointerdown", outside);
    };
  }, []);
  function link(l: HeaderLink, cls?: string) {
    return (
      <a
        key={l.href}
        href={l.href}
        className={cls}
        onClick={(e) => {
          close();
          if (onNavigate) {
            e.preventDefault();
            onNavigate(l);
          }
        }}
      >
        {l.label}
        {l.description && <span className={s.caption}>{l.description}</span>}
      </a>
    );
  }
  function parents() {
    return Array.from(
      nav.current!.querySelectorAll<HTMLElement>(":scope>div>:first-child"),
    );
  }
  return (
    <header
      ref={root}
      className={s.root}
      onKeyDown={(e) => {
        if (e.key === "Escape" && (sheet || panel >= 0) && !e.nativeEvent.isComposing) {
          clearTimeout(timer.current);
          e.preventDefault();
          e.stopPropagation();
          if (panel >= 0) {
            parents()[panel]?.focus();
            open(-1);
          } else {
            close();
            toggle.current?.focus();
          }
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close();
      }}
    >
      <div className={s.bar} data-variant={variant}>
        {link({ label: brand, href: "#home" }, s.title)}
        {action && link(action, s.action)}
        <button
          type="button"
          className={s.toggle}
          ref={toggle}
          aria-label={sheet ? "Close menu" : "Open menu"}
          aria-controls={id}
          aria-expanded={sheet}
          onClick={() => {
            menu(!sheet);
            open(-1);
          }}
        >
          {sheet ? "×" : "☰"}
        </button>
        <nav
          id={id}
          ref={nav}
          aria-label="Main navigation"
          data-open={sheet}
          onPointerLeave={(e) => {
            if (e.pointerType === "mouse" && !sheet) {
              clearTimeout(timer.current);
              const node = e.currentTarget;
              timer.current = setTimeout(() => {
                if (!node.contains(document.activeElement) || !document.activeElement?.matches(":focus-visible")) open(-1);
              }, 220);
            }
          }}
        >
          {items.map((item, i) => {
            const group = variant === "mega" && !!item.links?.length,
              active = panel === i;
            return (
              <div
                key={item.href}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse" && !sheet) {
                    clearTimeout(timer.current);
                    timer.current = setTimeout(() => open(group ? i : -1), 170);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.defaultPrevented || e.nativeEvent.isComposing || e.altKey || e.ctrlKey || e.metaKey) return;
                  clearTimeout(timer.current);
                  const key = e.key;
                  if (key === "ArrowLeft" || key === "ArrowRight") {
                    e.preventDefault();
                    open(-1);
                    parents()[
                      (i + (key === "ArrowLeft" ? -1 : 1) + items.length) %
                        items.length
                    ].focus();
                  }
                  if (
                    group &&
                    ["ArrowDown", "ArrowUp", "Home", "End"].includes(key)
                  ) {
                    e.preventDefault();
                    const holder = e.currentTarget;
                    open(i);
                    requestAnimationFrame(() => {
                      if (!holder.contains(document.activeElement)) return;
                      const children = Array.from(holder.querySelectorAll("a")),
                        n = children.indexOf(
                          document.activeElement as HTMLAnchorElement,
                        );
                      children[
                        key === "Home"
                          ? 0
                          : key === "End" || (key === "ArrowUp" && n < 0)
                            ? children.length - 1
                            : (n +
                                (key === "ArrowDown" ? 1 : -1) +
                                children.length) %
                              children.length
                      ]?.focus();
                    });
                  }
                }}
              >
                {group ? (
                  <button
                    type="button"
                    aria-expanded={active}
                    onClick={() => {
                      clearTimeout(timer.current);
                      open(active ? -1 : i);
                    }}
                  >
                    {item.label} {active ? "−" : "+"}
                  </button>
                ) : (
                  link(item)
                )}
                {active && group && (
                  <motion.div
                    className={s.panel}
                    initial={reduce ? false : { opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={reduce ? instant : presets.snappy}
                  >
                    {item.links!.map((x) => link(x))}
                  </motion.div>
                )}
              </div>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
const links = [
  {
    label: "Product",
    href: "#product",
    links: [
      {
        label: "Components",
        description: "Explore interactive building blocks",
        href: "#library",
      },
      {
        label: "Motion",
        description: "Transitions and springs",
        href: "#motion",
      },
    ],
  },
  {
    label: "Resources",
    href: "#resources",
    links: [
      { label: "Docs", href: "#docs" },
      { label: "Guides", href: "#guides" },
    ],
  },
  { label: "Pricing", href: "#pricing" },
  { label: "Customers", href: "#customers" },
];
export function SiteHeaderPreview() {
  const [variant, set] = useState<"mega" | "simple" | "centered">("mega"),
    [page, visit] = useState("Product"),
    ref = useRef<HTMLHeadingElement>(null);
  return (
    <div className={s.frame}>
      <div className={s.tabs}>
        {(["mega", "simple", "centered"] as const).map((v, i) => (
          <button
            type="button"
            key={v}
            aria-pressed={variant === v}
            onClick={() => set(v)}
          >
            {["Mega menu", "Simple", "Centered"][i]}
          </button>
        ))}
      </div>
      <SiteHeader
        key={variant}
        items={links}
        brand="UILeap"
        action={{ label: "Get UILeap", href: "#start" }}
        variant={variant}
        onNavigate={(l) => {
          visit(l.label);
          ref.current?.focus({ preventScroll: true });
        }}
      />
      <div className={s.page}>
        <h2 ref={ref} tabIndex={-1} className={s.heading}>
          {page}
        </h2>
      </div>
    </div>
  );
}
