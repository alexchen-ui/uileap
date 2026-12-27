"use client";
import { useRef, useId } from "react";
import { motion } from "motion/react";
import { presets, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import { Field } from "../field";
import { useBound } from "../interaction";
import { X, Search } from "lucide-react";
import "../foundation.css";
import s from "../controls.module.css";

export type SearchFieldProps = {
  label: string;
  value?: string;
  defaultValue?: string;
  onChange?: (next: string) => void;
  disabled?: boolean;
  readOnly?: boolean;
  placeholder?: string;
  onSearch?: (text: string) => void;
};
export function SearchField({
  label,
  value,
  defaultValue,
  onChange,
  disabled,
  readOnly,
  placeholder,
  onSearch,
}: SearchFieldProps) {
  const [v, set] = useBound(value, defaultValue ?? "", onChange),
    ref = useRef<HTMLInputElement>(null),
    id = useId(),
    reduce = useReducedMotion();
  function clear() {
    set("");
    ref.current?.focus();
  }
  return (
    <div className={s.root}>
      <Field label={label} id={id}>
        <div className={s.shell}>
          <Search size={17} />
          <input
            type="search"
            ref={ref}
            id={id}
            disabled={disabled}
            readOnly={readOnly}
            className={s.plain}
            placeholder={placeholder ?? label}
            value={v}
            onKeyDown={(e) => {
              if (e.key === "Escape" && !readOnly) {
                e.preventDefault();
                clear();
              }
              if (e.key === "Enter") onSearch?.(v);
            }}
            onChange={(e) => set(e.target.value)}
          />
          <motion.button
            type="button"
            className={s.flat}
            aria-label="Clear search"
            disabled={!v || disabled || readOnly}
            style={{ pointerEvents: v ? "auto" : "none" }}
            animate={{ opacity: v ? 1 : 0, scale: reduce || v ? 1 : 0.8 }}
            transition={reduce ? instant : presets.snappy}
            onClick={clear}
          >
            <X size={15} />
          </motion.button>
        </div>
      </Field>
    </div>
  );
}
