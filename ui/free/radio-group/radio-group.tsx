"use client";
import { useId, useState } from "react";
import { LayoutGroup, motion } from "motion/react";
import { useReducedMotion } from "../../use-reduced-motion";
import { presets } from "../../motion";
import type { ListProps } from "../field";
import "../foundation.css";
import css from "./radio-group.module.css";
export function RadioGroup({
  label,
  options,
  name,
  disabled,
  defaultValue,
  value,
  onValueChange,
}: ListProps) {
  const id = useId(),
    reduce = useReducedMotion(),
    [local, set] = useState(defaultValue);
  return (
    <LayoutGroup id={id}>
      <fieldset disabled={disabled} className={"ms-format " + css.group}>
        <legend>{label}</legend>
        {options.map((o) => {
          const active = (value ?? local) === o.value;
          return (
            <label key={o.value} className={css.row}>
              <input
                type="radio"
                name={name ?? id}
                value={o.value}
                checked={active}
                disabled={o.disabled}
                onChange={() => {
                  set(o.value);
                  onValueChange?.(o.value);
                }}
              />
              {active && (
                <motion.span
                  layoutId="row"
                  className={css.selection}
                  transition={reduce ? { duration: 0 } : presets.morph}
                />
              )}
              <span className={css.dot} aria-hidden>
                <motion.span
                  initial={false}
                  animate={{ scale: active ? 1 : 0 }}
                  transition={reduce ? { duration: 0 } : presets.snappy}
                />
              </span>
              <span>
                {o.label}
                {o.description && <small>{o.description}</small>}
              </span>
            </label>
          );
        })}
      </fieldset>
    </LayoutGroup>
  );
}
