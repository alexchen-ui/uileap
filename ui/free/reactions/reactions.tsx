"use client";
import { useAnchoredPanel } from "../use-anchored-panel";
import { useEffect, useState, useId } from "react";
import { motion, AnimatePresence } from "motion/react";
import { presets, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import { useBound, useOverlay, useNavigation, Flip } from "../interaction";
import { SmilePlus } from "lucide-react";
import "../foundation.css";
import s from "../controls.module.css";

export type ReactionsProps = {
  label: string;
  value?: string[];
  defaultValue?: string[];
  onChange?: (next: string[]) => void;
  disabled?: boolean;
  options: { name: string; icon: string; count: number }[];
  picker?: boolean;
};
export function Reactions({
  label,
  value,
  defaultValue,
  onChange,
  disabled,
  options,
  picker,
}: ReactionsProps) {
  const [v, set] = useBound(value, defaultValue ?? [], onChange),
    { open: requested, root, trigger, set: show, close } = useOverlay(),
    nav = useNavigation(),
    [hover, preview] = useState(0),
    reduce = useReducedMotion(),
    id = useId();
  const available = !!picker && !disabled && options.length > 0;
  const open = requested && available;
  useEffect(() => {
    if (!available) show(false);
  }, [available, show]);
  const panelRef = useAnchoredPanel(open, trigger);
  function choose(x: string) {
    set(v.includes(x) ? v.filter((y) => y !== x) : [...v, x]);
  }
  useEffect(() => {
    if (open) root.current?.querySelector<HTMLElement>("[data-nav]")?.focus({ preventScroll: true });
  }, [open]);
  return (
    <div
      className={s.root} style={{ position: "relative" }}
      ref={root}
      onKeyDown={(e) => {
        if (open && e.key === "Escape" && !e.nativeEvent.isComposing) {
          e.stopPropagation();
          close();
        }
      }}
    >
      <div className={s.row} role="group" aria-label={label}>
        {picker && (
          <button
            type="button"
            aria-expanded={open}
            disabled={!available}
            ref={trigger}
            aria-label="Add reaction"
            className={s.small}
            onClick={() => (open ? close() : show(true))}
          >
            <SmilePlus size={17} />
          </button>
        )}
        <AnimatePresence initial={false}>
          {options
            .filter((x) => !picker || x.count || v.includes(x.name))
            .map((o) => {
              const active = v.includes(o.name),
                n = Math.max(0, o.count) + Number(active);
              return (
                <motion.button
                  layout={!reduce}
                  type="button"
                  key={o.name}
                  disabled={disabled}
                  className={s.small}
                  aria-pressed={active}
                  aria-label={o.name + " " + n}
                  initial={{ opacity: 0, scale: reduce ? 1 : 0.8 }}
                  exit={{ opacity: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={reduce ? instant : presets.snappy}
                  onClick={() => {
                    choose(o.name);
                    if (active && !o.count && picker) trigger.current?.focus({ preventScroll: true });
                  }}
                >
                  {o.icon}
                  <Flip>{n}</Flip>
                </motion.button>
              );
            })}
        </AnimatePresence>
      </div>
      {open && (
        <motion.div
          role="group"
          aria-label="Choose a reaction"
          ref={panelRef}
          style={{ width: "100%" }}
          className={s.surface}
          initial={{ opacity: 0, y: reduce ? 0 : 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={reduce ? instant : presets.smooth}
          onKeyDown={nav.move}
        >
          <div className={s.row}>
            {options.map((x, i) => (
              <button
                key={x.name}
                data-nav
                className={s.flat}
                style={{ position: "relative", isolation: "isolate" }}
                type="button"
                aria-label={x.name}
                aria-pressed={v.includes(x.name)}
                onClick={() => {
                  choose(x.name);
                  close();
                }}
                onFocus={() => preview(i)}
                onMouseEnter={() => preview(i)}
              >
                {hover === i && (
                  <motion.span
                    layoutId={id}
                    className={s.indicator}
                    transition={reduce ? instant : presets.snappy}
                  />
                )}
                {x.icon}
              </button>
            ))}
          </div>
          <small>
            <Flip>{options[hover]?.name ?? ""}</Flip>
          </small>
        </motion.div>
      )}
    </div>
  );
}
