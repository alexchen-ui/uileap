"use client";
import { useId } from "react";
import { Field } from "../field";
import { useBound, Flip } from "../interaction";
import "../foundation.css";
import s from "../controls.module.css";

export type FormFieldProps = {
  label: string;
  value?: string;
  defaultValue?: string;
  onChange?: (next: string) => void;
  disabled?: boolean;
  hint?: string;
  error?: string;
  success?: string;
  required?: boolean;
  optional?: boolean;
  maxLength?: number;
  count?: number;
  render?: (props: {
    id: string;
    disabled?: boolean;
    "aria-describedby": string;
    "aria-invalid": boolean;
  }) => React.ReactNode;
};
export function FormField({
  label,
  value,
  defaultValue,
  onChange,
  disabled,
  hint,
  error,
  success,
  required,
  optional,
  maxLength,
  count,
  render,
}: FormFieldProps) {
  const [v, set] = useBound(value, defaultValue ?? "", onChange),
    id = useId();
  const props = {
    id,
    disabled,
    "aria-describedby": id + "-info",
    "aria-invalid": !!error,
  };
  return (
    <div className={s.root}>
      <Field
        id={id}
        label={
          label + (required ? " · Required" : optional ? " · Optional" : "")
        }
        error={error}
        hint={success || hint}
      >
        {render ? (
          render(props)
        ) : (
          <input
            {...props}
            className={s.field}
            value={v}
            required={required}
            maxLength={maxLength}
            onChange={(e) => set(e.target.value)}
          />
        )}
      </Field>
      {maxLength != null && (
        <small>
          <Flip>{count ?? v.length}</Flip> / {maxLength}
        </small>
      )}
    </div>
  );
}
