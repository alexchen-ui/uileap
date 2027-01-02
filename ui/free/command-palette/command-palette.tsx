"use client";
import { useId, useState, useRef, useEffect, type ReactNode } from "react";
import { motion } from "motion/react";
import { presets, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import s from "./command-palette.module.css";
import { Field } from "../field";
export type CommandItem = {
  id: string;
  label: string;
  group?: string;
  description?: string;
  keywords?: string[];
  icon?: ReactNode;
  shortcut?: string;
};
export type CommandPaletteProps = {
  items: CommandItem[];
  placeholder?: string;
  label?: string;
  autoFocus?: boolean;
  onSelect?: (item: CommandItem) => void;
  onClose?: () => void;
};
export function CommandPalette({
  items,
  placeholder = "Search commands",
  label = "Project commands",
  onSelect,
  onClose,
  autoFocus,
}: CommandPaletteProps) {
  const id = useId(),
    input = useRef<HTMLInputElement>(null),
    reduce = useReducedMotion();
  const [q, query] = useState(""),
    [pos, move] = useState(0);
  const groups = new Map<string, CommandItem[]>();
  for (const x of items) {
    const text = [x.label, x.description, x.group, ...(x.keywords ?? [])]
      .join(" ")
      .toLowerCase();
    if (
      !q
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .every((w) => text.includes(w))
    )
      continue;
    const g = x.group ?? "Actions";
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g)!.push(x);
  }
  const list = Array.from(groups.values()).flat(),
    index = Math.min(pos, list.length - 1);
  useEffect(() => {
    function hot(e: KeyboardEvent) {
      if (e.defaultPrevented || e.isComposing || e.repeat || e.altKey) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        input.current?.focus();
      }
    }
    document.addEventListener("keydown", hot);
    return () => document.removeEventListener("keydown", hot);
  }, []);
  function edit(t: string) {
    query(t);
    move(0);
  }
  function choose(x: CommandItem) {
    edit("");
    input.current?.focus();
    onSelect?.(x);
  }
  const spring = reduce ? instant : presets.smooth;
  return (
    <motion.section
      className={s.root}
      initial={{ opacity: 0, y: reduce ? 0 : 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={spring}
    >
      <div className={s.top}>
        <Field inline label={label} id={id}>
          <input
            ref={input}
            className={s.entry}
            autoFocus={autoFocus}
            placeholder={placeholder}
            id={id}
            value={q}
            role="combobox"
            aria-expanded
            aria-autocomplete="list"
            aria-controls={id + "list"}
            aria-activedescendant={index >= 0 ? id + index : undefined}
            onChange={(e) => edit(e.target.value)}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return;
              const next = (
                {
                  ArrowDown: Math.min(index + 1, list.length - 1),
                  ArrowUp: index - 1,
                  Home: 0,
                  End: list.length - 1,
                } as Record<string, number>
              )[e.key];
              if (typeof next === "number") {
                e.preventDefault();
                move(Math.max(0, next));
                document
                  .getElementById(id + Math.max(0, next))
                  ?.scrollIntoView({ block: "nearest" });
              }
              if (e.key === "Enter" && !e.repeat && list[index]) {
                e.preventDefault();
                choose(list[index]);
              }
              if (e.key === "Escape") {
                e.preventDefault();
                e.stopPropagation();
                q ? edit("") : onClose?.();
              }
            }}
          />
        </Field>
        {onClose && (
          <button type="button" onClick={onClose}>
            Esc
          </button>
        )}
      </div>
      <motion.div
        layout={reduce ? false : "size"}
        transition={spring}
        role="listbox"
        aria-label={label}
        id={id + "list"}
        className={s.list}
      >
        {Array.from(groups, ([g, entries]) => (
          <div role="group" key={g} aria-label={g}>
            <div className={s.caption}>{g}</div>
            {entries.map((x) => {
              const i = list.indexOf(x);
              return (
                <button
                  type="button"
                  tabIndex={-1}
                  key={x.id}
                  role="option"
                  aria-selected={index === i}
                  id={id + i}
                  onPointerMove={(e) => {
                    if (e.pointerType === "mouse") move(i);
                  }}
                  onClick={() => choose(x)}
                >
                  {x.icon}
                  <span>
                    {x.label}
                    {x.description && (
                      <span className={s.caption}>{x.description}</span>
                    )}
                  </span>
                  <span className={s.caption}>{x.shortcut}</span>
                </button>
              );
            })}
          </div>
        ))}
      </motion.div>
      <div role="status" className={s.caption}>
        {list.length ? list.length + " commands · Ctrl / ⌘ K" : "No results"}
      </div>
    </motion.section>
  );
}
const demo = [
  "New project",
  "New document",
  "Invite teammate",
  "Edit project",
  "Duplicate project",
  "Project settings",
  "Archive project",
].map((label, i) => ({
  id: String(i),
  label,
  group: i < 3 ? "Create" : "Project",
  shortcut: ["N", "⇧ N", "I"][i],
  description: [
    "Start a blank project",
    "Draft a brief",
    "Send an email invitation",
  ][i],
}));
export function CommandPalettePreview() {
  const [open, set] = useState(false),
    [last, report] = useState(""),
    button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    function hot(e: KeyboardEvent) {
      if (e.defaultPrevented || e.isComposing || e.repeat || e.altKey) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        set(true);
      }
    }
    window.addEventListener("keydown", hot);
    return () => window.removeEventListener("keydown", hot);
  }, []);
  const frame = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    function outside(event: Event) {
      if (!frame.current?.contains(event.target as Node)) set(false);
    }
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("focusin", outside, true);
    return () => {
      document.removeEventListener("pointerdown", outside, true);
      document.removeEventListener("focusin", outside, true);
    };
  }, [open]);
  function close() {
    set(false);
    requestAnimationFrame(() => button.current?.focus({ preventScroll: true }));
  }
  return (
    <div className={s.frame} ref={frame}>
      {open ? (
        <CommandPalette
          items={demo}
          autoFocus
          onClose={close}
          onSelect={(x) => {
            report(x.label + " selected");
            close();
          }}
        />
      ) : (
        <>
          <button ref={button} type="button" onClick={() => set(true)}>
            Open command palette
          </button>
          <div role="status" className={s.caption}>
            {last}
          </div>
        </>
      )}
    </div>
  );
}
