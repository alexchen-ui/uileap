"use client";
import { useAnchoredPanel, revealOption } from "../use-anchored-panel";
import { useEffect, useState, useId } from "react";
import { motion, AnimatePresence } from "motion/react";
import { presets, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import { Field } from "../field";
import { useBound, rollKey, useOverlay, Flip } from "../interaction";
import { X, Check, ChevronDown } from "lucide-react";
import "../foundation.css";
import s from "../controls.module.css";

export type MultiSelectProps = {
  label: string;
  value?: string[];
  defaultValue?: string[];
  onChange?: (next: string[]) => void;
  disabled?: boolean;
  options: string[];
  disabledOptions?: string[];
  maxVisible?: number;
  placeholder?: string;
};
function focusFilter(input: HTMLInputElement | null) {
  input?.focus({ preventScroll: true });
}
export function MultiSelect({
  label,
  value,
  defaultValue,
  onChange,
  disabled,
  options,
  disabledOptions,
  maxVisible,
  placeholder,
}: MultiSelectProps) {
  const [v, set] = useBound(value, defaultValue ?? [], onChange),
    [q, filter] = useState(""),
    [cursor, select] = useState(0),
    { root, trigger, open, set: show, close } = useOverlay(),
    id = useId(),
    reduce = useReducedMotion();
  const list = options.filter((x) => x.toLowerCase().includes(q.toLowerCase())),
    enabled = list.filter((x) => !disabledOptions?.includes(x)),
    at = Math.min(cursor, Math.max(0, enabled.length - 1)),
    cap = Number.isFinite(maxVisible) ? Math.max(0, Math.trunc(maxVisible!)) : 3;
  const panelRef = useAnchoredPanel(open, trigger);
  function pick(x: string) {
    if (!disabled && x && !disabledOptions?.includes(x))
      set(v.includes(x) ? v.filter((y) => y !== x) : [...v, x]);
  }
  useEffect(() => {
    if (disabled && open) show(false);
    if (!open) {
      filter("");
      select(0);
    } else revealOption(document.getElementById(id + "-" + at));
  }, [open, at, id, disabled, show]);
  return (
    <div
      className={s.root} style={{ position: "relative" }}
      ref={root}
      onKeyDown={(e) => {
        if (disabled || e.defaultPrevented || e.nativeEvent.isComposing || e.ctrlKey || e.metaKey) return;
        if (e.key === "Escape" && open) {
          e.preventDefault();
          e.stopPropagation();
          close();
          return;
        }
        if (e.target !== trigger.current && !(e.target instanceof HTMLInputElement)) return;
        if (["ArrowUp", "ArrowDown", "Home", "End"].includes(e.key)) {
          e.preventDefault();
          e.stopPropagation();
          if (open) select(rollKey(e, at, enabled.length));
          else {
            select(e.key === "ArrowUp" || e.key === "End" ? Math.max(0, enabled.length - 1) : 0);
            show(true);
          }
        }
      }}
    >
      <button
        type="button"
        className={s.split}
        disabled={disabled}
        ref={trigger}
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => (open ? close() : show(true))}
      >
        {label} ({v.length}) <ChevronDown size={16} />
      </button>
      <div className={s.row}>
        <AnimatePresence initial={false}>
          {v.slice(0, cap).map((x) => (
            <motion.button
              type="button"
              layout={!reduce}
              key={x}
              className={s.chip}
              initial={{ opacity: 0, scale: reduce ? 1 : 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={reduce ? instant : presets.snappy}
              disabled={disabled || disabledOptions?.includes(x)}
              aria-label={"Remove " + x}
              onClick={() => {
                trigger.current?.focus();
                pick(x);
              }}
            >
              {x}
              <X size={12} />
            </motion.button>
          ))}
        </AnimatePresence>
        {v.length > cap && <Flip>{"+" + (v.length - cap)}</Flip>}
        {!!v.length && (
          <button
            type="button"
            className={s.flat}
            disabled={disabled}
            onClick={() => {
              set(v.filter((x) => disabledOptions?.includes(x)));
              trigger.current?.focus();
            }}
          >
            Clear
          </button>
        )}
      </div>
      {open && (
        <motion.div
          ref={panelRef}
          style={{ width: "100%" }}
          className={s.surface}
          initial={{ y: reduce ? 0 : -5, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={reduce ? instant : presets.smooth}
        >
          <Field inline label="Filter choices" id={id}>
            <input
              ref={focusFilter}
              id={id}
              role="combobox"
              aria-expanded
              aria-controls={id + "list"}
              aria-activedescendant={enabled.length ? id + "-" + at : undefined}
              placeholder={placeholder ?? "Filter choices"}
              className={s.field}
              value={q}
              onChange={(e) => {
                filter(e.target.value);
                select(0);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.defaultPrevented && !e.nativeEvent.isComposing) {
                  e.stopPropagation();
                  e.preventDefault();
                  pick(enabled[at]);
                }
              }}
            />
          </Field>
          <div
            id={id + "list"}
            role="listbox"
            aria-label={label}
            aria-multiselectable
            className={s.list}
          >
            {list.map((x) => (
              <button
                type="button"
                className={s.item}
                id={
                  enabled.includes(x)
                    ? id + "-" + enabled.indexOf(x)
                    : undefined
                }
                disabled={disabledOptions?.includes(x)}
                role="option"
                aria-selected={v.includes(x)}
                key={x}
                data-current={enabled[at] === x}
                tabIndex={-1}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => pick(x)}
              >
                {x}
                {v.includes(x) && <Check size={15} />}
              </button>
            ))}
            {!list.length && <output>No matches</output>}
          </div>
        </motion.div>
      )}
    </div>
  );
}
