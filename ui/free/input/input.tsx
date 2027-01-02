"use client";
import { useId, type ComponentProps } from "react";
import { Field, type FieldProps } from "../field";
import css from "../field.module.css";
export function Input({
  id,
  label,
  hint,
  error,
  className = "",
  ...props
}: FieldProps & ComponentProps<"input">) {
  const generated = useId(),
    key = id ?? generated;
  return (
    <Field id={key} label={label} hint={hint} error={error}>
      <input
        {...props}
        className={css.control + " " + className}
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
