"use client";
import { useId, type ComponentProps } from "react";
import { Field, type FieldProps } from "../field";
import css from "../field.module.css";
import styles from "./textarea.module.css";
export function Textarea({
  id,
  label,
  hint,
  error,
  className = "",
  rows = 4,
  ...props
}: FieldProps & ComponentProps<"textarea">) {
  const generated = useId(),
    key = id ?? generated;
  return (
    <Field id={key} label={label} hint={hint} error={error}>
      <textarea
        rows={rows}
        {...props}
        className={[css.control, styles.area, className].join(" ")}
        id={key}
        aria-invalid={error ? true : props["aria-invalid"]}
        aria-describedby={Array.from(new Set([
          ...(props["aria-describedby"]?.split(/\s+/) ?? []),
          error || hint ? key + "-info" : "",
        ].filter(Boolean))).join(" ") || undefined}
      />
    </Field>
  );
}
