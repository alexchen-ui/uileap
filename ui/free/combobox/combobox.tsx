"use client";
import { useAnchoredPanel, revealOption } from "../use-anchored-panel";
import { useEffect, useId, useRef, useState } from "react";
import { motion } from "motion/react";
import { ChevronDown, X, Check } from "lucide-react";
import { Field, type ListProps } from "../field";
import { useReducedMotion } from "../../use-reduced-motion";
import { presets } from "../../motion";
import css from "../field.module.css";
import styles from "./combobox.module.css";
export function Combobox({
  label,
  options,
  name,
  value,
  defaultValue,
  placeholder = "Search",
  disabled,
  onValueChange,
}: ListProps) {
  const id = useId(),
    input = useRef<HTMLInputElement>(null),
    reduce = useReducedMotion();
  const [local, set] = useState(defaultValue),
    [query, type] = useState<string | null>(null),
    [cursor, move] = useState(0),
    [open, show] = useState(false);
  const control = useRef<HTMLDivElement>(null);
  const panelRef = useAnchoredPanel(open, control);
  const selected = options.find((o) => o.value === (value ?? local));
  const results = options.filter((o) =>
    o.label.toLowerCase().includes(query?.trim().toLowerCase() ?? ""),
  );
  const enabled = results.filter((o) => !o.disabled);
  const at = Math.min(cursor, Math.max(0, enabled.length - 1));
  const active = enabled[at];
  useEffect(() => {
    if (disabled) reset();
  }, [disabled]);
  function reset() {
    show(false);
    type(null);
    move(0);
  }
  function choose(key: string) {
    set(key);
    reset();
    onValueChange?.(key);
  }
  return (
    <Field id={id} label={label}>
      <div
        className={styles.anchor}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) reset();
        }}
      >
        {name && (
          <input
            type="hidden"
            name={name}
            value={selected?.value ?? ""}
            disabled={disabled}
          />
        )}
        <div ref={control} className={css.control + " " + styles.box}>
          {query === null && selected?.icon}
          <input
            id={id}
            ref={input}
            role="combobox"
            autoComplete="off"
            aria-autocomplete="list"
            disabled={disabled}
            aria-expanded={open}
            aria-controls={open ? id + "-list" : undefined}
            aria-activedescendant={
              open && active ? id + "-" + results.indexOf(active) : undefined
            }
            placeholder={placeholder}
            value={query ?? selected?.label ?? ""}
            onFocus={(e) => {
              e.currentTarget.select();
              show(true);
            }}
            onClick={() => show(true)}
            onChange={(e) => {
              type(e.target.value);
              move(0);
              show(true);
            }}
            onKeyDown={(e) => {
              if (e.defaultPrevented || e.nativeEvent.isComposing || e.ctrlKey || e.metaKey) return;
              if (e.key === "Escape" && open) {
                e.preventDefault();
                e.stopPropagation();
                reset();
              }
              if (e.key === "Enter" && open) {
                e.preventDefault();
                e.stopPropagation();
                if (active) choose(active.value);
              }
              if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                e.stopPropagation();
                show(true);
                if (!enabled.length) return;
                const next = open
                  ? (at +
                      (e.key === "ArrowDown" ? 1 : -1) +
                      enabled.length) %
                    enabled.length
                  : e.key === "ArrowUp" ? enabled.length - 1 : 0;
                move(next);
                revealOption(document.getElementById(id + "-" + results.indexOf(enabled[next])));
              }
            }}
          />
          {selected && (
            <button
              type="button"
              aria-label="Clear selection"
              disabled={disabled}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                choose("");
                input.current?.focus();
                show(true);
              }}
            >
              <X size={15} />
            </button>
          )}
          <ChevronDown
            aria-hidden
            size={16}
            onMouseDown={(e) => {
              if(disabled)return;
              e.preventDefault();
              input.current?.focus();
              if (open) reset();
              else show(true);
            }}
          />
        </div>
        {open && (
          <motion.div
            ref={panelRef}
            className={styles.list}
            role="listbox"
            aria-label={label}
            id={id + "-list"}
            initial={reduce ? false : { y: -5, opacity: 0 }}
            animate={{
              y: 0,
              opacity: 1,
              height: Math.min(250, Math.max(results.length, 1) * 36 + 12),
            }}
            transition={reduce ? { duration: 0 } : presets.smooth}
          >
            {results.map((o, i) => (
              <div
                key={o.value}
                id={id + "-" + i}
                className={css.option}
                role="option"
                aria-disabled={!!o.disabled}
                aria-selected={selected === o}
                data-active={o === active}
                onPointerMove={(event) => {
                  if(event.pointerType==="touch")return;
                  if (!o.disabled) move(enabled.indexOf(o));
                }}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  if (!o.disabled) choose(o.value);
                }}
              >
                {o.icon}
                {o.label}
                {o === selected && <Check size={15} />}
              </div>
            ))}
            {!results.length && (
              <div className={css.option} role="status">
                No results
              </div>
            )}
          </motion.div>
        )}
      </div>
    </Field>
  );
}
