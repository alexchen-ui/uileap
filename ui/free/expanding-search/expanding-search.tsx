"use client";
import * as motionBase from "../../motion";
import { useAnchoredPanel, revealOption } from "../use-anchored-panel";
import { Field } from "../field";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Search, X } from "lucide-react";
import { useReducedMotion } from "../../use-reduced-motion";
import { presets } from "../../motion";
import "../foundation.css";
import styles from "./expanding-search.module.css";

export interface SearchResultItem {
  id: string;
  title: string;
  subtitle?: string;
  category?: string;
  onSelect?: () => void;
}

export interface ExpandingSearchProps {
  translate?: (s: string) => string;
  items: SearchResultItem[];
  placeholder?: string;
  label?: string;
  expandedWidth?: number;
  onSelect?: (item: SearchResultItem) => void;
  className?: string;
}

export function ExpandingSearch({
  translate = (s) => s,
  items,
  placeholder = "Search...",
  label = "Search",
  expandedWidth = 286,
  onSelect,
  className,
}: ExpandingSearchProps) {
  const reduced = useReducedMotion();
  const listId = React.useId();
  const rootRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const fieldId = React.useId();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const rowRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

  const [open, setOpen] = React.useState(false);
  const panelRef = useAnchoredPanel(open, rootRef);
  const [query, setQuery] = React.useState("");
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [navMode, setNavMode] = React.useState<"pointer" | "keyboard">(
    "keyboard",
  );
  const [hiRect, setHiRect] = React.useState<{
    top: number;
    height: number;
  } | null>(null);

  React.useEffect(() => {
    if (open) inputRef.current?.focus({ preventScroll: true });
  }, [open]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 5);
    return items.filter(
      (i) =>
        i.title.toLowerCase().includes(q) ||
        i.subtitle?.toLowerCase().includes(q) ||
        i.category?.toLowerCase().includes(q),
    );
  }, [items, query]);

  const syncHighlight = React.useCallback(
    (idx: number, mode: "pointer" | "keyboard") => {
      setActiveIndex(idx);
      setNavMode(mode);
      const el = rowRefs.current[idx];
      if (mode === "keyboard" && el) revealOption(el);
      if (el) setHiRect({ top: el.offsetTop, height: el.offsetHeight });
      else setHiRect(null);
    },
    [],
  );

  React.useEffect(() => {
    if (open && filtered.length > 0) {
      syncHighlight(0, "keyboard");
    } else {
      setHiRect(null);
    }
  }, [open, filtered.length, query, syncHighlight]);

  React.useEffect(() => {
    if (!open) return;
    const onOutside = (e: Event) => {
      if (
        open &&
        rootRef.current &&
        !rootRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("focusin", onOutside);
    return () => {
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("focusin", onOutside);
    };
  }, [open]);

  const handleSelect = (item: SearchResultItem) => {
    item.onSelect?.();
    onSelect?.(item);
    setQuery("");
    setOpen(false);
    triggerRef.current?.focus({ preventScroll: true });
  };

  return (
    <div
      ref={rootRef}
      className={[styles.root, className].filter(Boolean).join(" ")}
    >
      <motion.div
        className={[styles.shell, open ? styles.shellOpen : ""]
          .filter(Boolean)
          .join(" ")}
        animate={{ width: open ? expandedWidth : 36 }}
        transition={reduced ? { duration: 0 } : presets.morph}
      >
        <button
          ref={triggerRef}
          tabIndex={open ? -1 : 0}
          type="button"
          className={styles.iconBtn}
          aria-label={label}
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          onClick={() => {
            setOpen(true);
            if (open) inputRef.current?.focus({ preventScroll: true });
          }}
        >
          <Search size={15} />
        </button>

        <Field inline id={fieldId} label={label}>
          <input
            id={fieldId}
            ref={inputRef}
            type="text"
            role="combobox"
            disabled={!open}
            aria-hidden={!open}
            aria-activedescendant={
              open && filtered[activeIndex] ? `${listId}-${activeIndex}` : undefined
            }
            aria-autocomplete="list"
            aria-expanded={open}
            aria-controls={open ? listId : undefined}
            value={query}
            placeholder={placeholder === "Search..." ? translate(placeholder) : placeholder}
            className={[styles.input, open ? styles.inputOpen : ""]
              .filter(Boolean)
              .join(" ")}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.defaultPrevented || e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
              if (e.key === "ArrowDown" && filtered.length) {
                e.preventDefault();
                e.stopPropagation();
                syncHighlight((activeIndex + 1) % filtered.length, "keyboard");
              } else if (e.key === "ArrowUp" && filtered.length) {
                e.preventDefault();
                e.stopPropagation();
                syncHighlight(
                  (activeIndex - 1 + filtered.length) % filtered.length,
                  "keyboard",
                );
              } else if (e.key === "Enter" && filtered[activeIndex]) {
                e.preventDefault();
                e.stopPropagation();
                handleSelect(filtered[activeIndex]);
              } else if (e.key === "Escape") {
                e.preventDefault();
                e.stopPropagation();
                if (query) setQuery("");
                else {
                  setOpen(false);
                  triggerRef.current?.focus({ preventScroll: true });
                }
              }
            }}
          />
        </Field>

        {open && query ? (
          <button
            type="button"
            className={styles.clearBtn}
            aria-label={translate("Clear search")}
            onClick={() => {
              setQuery("");
              inputRef.current?.focus({ preventScroll: true });
            }}
          >
            <X size={13} />
          </button>
        ) : null}
      </motion.div>

      <AnimatePresence>
        {open ? (
          <motion.div
            ref={panelRef}
            className={styles.panel}
            style={{ width: "100%" }}
            initial={
              reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -6 }
            }
            animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: -4 }}
            transition={
              reduced
                ? { duration: motionBase.durations.instant }
                : {
                    duration: motionBase.durations.standard,
                    ease: [0.22, 1, 0.36, 1],
                  }
            }
          >
            <div className={styles.sectionLabel}>
              {translate(query.trim() ? "Results" : "Recent")}
            </div>
            <div id={listId} aria-label={label} role="listbox" className={styles.list}>
              {hiRect ? (
                <motion.div
                  aria-hidden="true"
                  className={styles.highlight}
                  initial={false}
                  animate={{ y: hiRect.top, height: hiRect.height, opacity: 1 }}
                  transition={
                    reduced || navMode === "keyboard"
                      ? { duration: 0 }
                      : presets.snappy
                  }
                />
              ) : null}

              {filtered.length === 0 ? (
                <div className={styles.empty}>
                  {translate("No matches for “{query}”").replace("{query}", () => query.trim())}
                </div>
              ) : (
                filtered.map((item, idx) => (
                  <button
                    key={item.id}
                    ref={(el) => {
                      rowRefs.current[idx] = el;
                    }}
                    type="button"
                    id={`${listId}-${idx}`}
                    role="option"
                    tabIndex={-1}
                    aria-selected={activeIndex === idx}
                    className={styles.item}
                    onPointerMove={(e) => {
                      if (e.pointerType === "touch") return;
                      if (activeIndex !== idx || navMode !== "pointer") {
                        syncHighlight(idx, "pointer");
                      }
                    }}
                    onClick={() => handleSelect(item)}
                  >
                    <span className={styles.itemMain}>
                      <span className={styles.itemTitle}>{item.title}</span>
                      {item.subtitle ? (
                        <span className={styles.itemSub}>{item.subtitle}</span>
                      ) : null}
                    </span>
                    {item.category ? (
                      <span className={styles.cat}>{item.category}</span>
                    ) : null}
                  </button>
                ))
              )}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
