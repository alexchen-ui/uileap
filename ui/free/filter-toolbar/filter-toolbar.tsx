"use client";
import { useAnchoredPanel } from "../use-anchored-panel";
import { Field } from "../field";

import * as React from "react";
import { Search, X, Plus, ChevronLeft, ChevronRight } from "lucide-react";
import { useReducedMotion } from "../../use-reduced-motion";
import "../../motion";
import "../foundation.css";
import styles from "./filter-toolbar.module.css";

export interface ActiveFilter {
  id: string;
  label: string;
  value: string;
}

export interface FilterToolbarProps {
  query?: string;
  onQueryChange?: (value: string) => void;
  searchPlaceholder?: string;
  filters?: ActiveFilter[];
  /** IDs must be unique across fields. Active values are excluded automatically. */
  addFilter?: {
    fields: { label: string; options: { id: string; value: string }[] }[];
    onAdd: (filter: ActiveFilter) => void;
    label?: string;
  };
  onRemove?: (id: string) => void;
  onReset?: () => void;
  children?: React.ReactNode;
  className?: string;
}

export function FilterToolbar({
  query = "",
  onQueryChange,
  searchPlaceholder = "Filter...",
  filters = [],
  onRemove,
  addFilter,
  onReset,
  children,
  className,
}: FilterToolbarProps) {
  const reducedMotion = useReducedMotion();
  const fieldId = React.useId();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const chipsRef = React.useRef<HTMLDivElement>(null);
  const [statusMessage, setStatusMessage] = React.useState("");

  const choices = addFilter?.fields
    .map((field) => ({
      ...field,
      options: field.options.filter(
        (option) => !filters.some((active) => active.id === option.id),
      ),
    }))
    .filter((field) => field.options.length);
  const hasActive = filters.length > 0 || query.trim().length > 0;

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const active = document.activeElement as HTMLElement | null;
      const tag = active?.tagName.toLowerCase();
      if (
        e.key === "/" && inputRef.current && !e.defaultPrevented &&
        !e.isComposing && e.keyCode !== 229 && !e.ctrlKey && !e.metaKey && !e.altKey &&
        tag !== "select" &&
        tag !== "input" &&
        tag !== "textarea" &&
        !active?.closest('[role="menu"]') &&
        !active?.isContentEditable
      ) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleRemoveChip = (chip: ActiveFilter, idx: number) => {
    onRemove?.(chip.id);
    setStatusMessage(`Removed ${chip.label} ${chip.value}`);
    requestAnimationFrame(() => {
      const buttons = chipsRef.current?.querySelectorAll<HTMLButtonElement>(
        "button[data-chip-rm]",
      );
      if (buttons && buttons.length > 0) {
        buttons[Math.min(idx, buttons.length - 1)]?.focus();
      } else {
        inputRef.current?.focus();
      }
    });
  };

  const handleReset = () => {
    onReset?.();
    setStatusMessage("All filters cleared");
    inputRef.current?.focus();
  };

  return (
    <div
      className={[styles.root, reducedMotion ? styles.reduced : "", className]
        .filter(Boolean)
        .join(" ")}
    >
      <div className={styles.row} role="search">
        {onQueryChange && (
          <div className={styles.search}>
            <Search
              size={14}
              className={styles.searchIcon}
              aria-hidden="true"
            />
            <Field inline id={fieldId} label={searchPlaceholder}>
              <input
                id={fieldId}
                ref={inputRef}
                type="text"
                className={styles.input}
                value={query}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                onChange={(e) => onQueryChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.defaultPrevented || e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
                  if (e.key === "Escape" && query) {
                    e.stopPropagation();
                    e.preventDefault();
                    onQueryChange("");
                  }
                }}
              />
            </Field>
            {query.length > 0 && (
              <button
                type="button"
                className={styles.clearBtn}
                aria-label="Clear search"
                onClick={() => {
                  onQueryChange("");
                  inputRef.current?.focus();
                }}
              >
                <X size={13} aria-hidden="true" />
              </button>
            )}
          </div>
        )}

        <div className={styles.controls}>
          {addFilter && choices && (
            <FilterMenu
              choices={choices}
              label={addFilter.label ?? "Add filter"}
              onSelect={(item) => {
                addFilter.onAdd(item);
                setStatusMessage(`Added ${item.label} ${item.value}`);
              }}
            />
          )}
          {children}
          {hasActive && onReset && (
            <button
              type="button"
              className={styles.resetBtn}
              onClick={handleReset}
            >
              <X size={13} aria-hidden="true" />
              <span>Clear all</span>
            </button>
          )}
        </div>
      </div>

      {filters.length > 0 && (
        <div
          ref={chipsRef}
          className={styles.chips}
          aria-label="Active filters"
        >
          {filters.map((chip, idx) => (
            <span key={chip.id} className={styles.chip}>
              <span className={styles.chipKey}>{chip.label}:</span>
              <span className={styles.chipVal}>{chip.value}</span>
              {onRemove && (
                <button
                  type="button"
                  data-chip-rm="true"
                  className={styles.chipRemove}
                  aria-label={`Remove ${chip.label} ${chip.value}`}
                  onClick={() => handleRemoveChip(chip, idx)}
                >
                  <X size={11} aria-hidden="true" />
                </button>
              )}
            </span>
          ))}
        </div>
      )}

      <div role="status" aria-live="polite" className={styles.srOnly}>
        {statusMessage}
      </div>
    </div>
  );
}

function FilterMenu({
  choices,
  label,
  onSelect,
}: {
  choices: NonNullable<FilterToolbarProps["addFilter"]>["fields"];
  label: string;
  onSelect: (item: ActiveFilter) => void;
}) {
  const [level, jump] = React.useState<string | null>(null);
  const [open, setOpen] = React.useState(false);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const root = React.useRef<HTMLDivElement>(null);
  const menu = useAnchoredPanel(open, root);
  const field = choices.find((group) => group.label === level);
  const id = React.useId();
  const close = () => {
    setOpen(false);
    jump(null);
    trigger.current?.focus({ preventScroll: true });
  };
  const rows = () =>
    Array.from(
      menu.current?.querySelectorAll<HTMLButtonElement>("[role=menuitem]") ??
        [],
    );
  React.useLayoutEffect(() => {
    if (open) rows()[0]?.focus({ preventScroll: true });
  }, [open, level]);
  React.useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) {
        setOpen(false);
        jump(null);
      }
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  return (
    <div
      className={styles.picker}
      ref={root}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) {
          setOpen(false);
          jump(null);
        }
      }}
    >
      <button
        ref={trigger}
        className={styles.resetBtn}
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={open ? id : undefined}
        disabled={!choices.length}
        onClick={() => (open ? close() : setOpen(true))}
        onKeyDown={(e) => {
          if (e.defaultPrevented || e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
          if (e.key === "ArrowDown") {
            e.stopPropagation();
            e.preventDefault();
            setOpen(true);
          }
        }}
      >
        <Plus size={14} />
        {label}
      </button>
      {open && (
        <div
          ref={menu}
          className={styles.popup}
          id={id}
          role="menu"
          aria-label={field?.label ?? label}
          onKeyDown={(e) => {
            if (e.defaultPrevented || e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
            const all = rows(),
              index = all.indexOf(document.activeElement as HTMLButtonElement);
            if (e.key === "Escape") close();
            else if (e.key === "ArrowLeft" && field) jump(null);
            else if (e.key === "ArrowRight" && !field) all[index]?.click();
            else if (["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key))
              all[
                e.key === "Home"
                  ? 0
                  : e.key === "End"
                    ? all.length - 1
                    : (index + (e.key === "ArrowDown" ? 1 : -1) + all.length) %
                      all.length
              ]?.focus();
            else return;
            e.preventDefault();
            e.stopPropagation();
          }}
        >
          {field ? (
            <button
              className={styles.resetBtn}
              type="button"
              aria-label="Back to fields"
              onClick={() => jump(null)}
            >
              <ChevronLeft size={14} />
              {field.label}
            </button>
          ) : (
            <strong>{label}</strong>
          )}
          {field
            ? field.options.map((o) => (
                <button
                  className={styles.resetBtn}
                  key={o.id}
                  role="menuitem"
                  type="button"
                  onClick={() => {
                    close();
                    onSelect({ ...o, label: field.label });
                  }}
                >
                  {o.value}
                </button>
              ))
            : choices.map((group) => (
                <button
                  className={styles.resetBtn}
                  key={group.label}
                  role="menuitem"
                  type="button"
                  aria-haspopup="menu"
                  onClick={() => jump(group.label)}
                >
                  {group.label}
                  <ChevronRight size={14} />
                </button>
              ))}
        </div>
      )}
    </div>
  );
}
