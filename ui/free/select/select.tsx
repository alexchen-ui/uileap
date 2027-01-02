"use client";
import * as Pick from "@radix-ui/react-select";
import { useId, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { Field, type ListProps } from "../field";
import css from "../field.module.css";
import styles from "./select.module.css";
export function Select({
  options,
  label,
  value,
  defaultValue,
  placeholder = "Choose",
  onValueChange,
  ...form
}: ListProps) {
  const id = useId(),
    [local, set] = useState(defaultValue),
    [up, rise] = useState(true);
  const key = value ?? local;
  const index = options.findIndex((o) => o.value === key);
  const current = options[index];
  return (
    <Field label={label} id={id}>
      <Pick.Root
        {...form}
        value={current?.value ?? ""}
        onValueChange={(v) => {
          if (!v || !options.some((o) => o.value === v && !o.disabled)) return;
          rise(options.findIndex((o) => o.value === v) > index);
          set(v);
          onValueChange?.(v);
        }}
      >
        <Pick.Trigger id={id} className={css.control + " " + styles.trigger}>
          <Pick.Value placeholder={placeholder}>
            <span key={key} data-up={up}>
              {current?.icon}
              {current?.label}
            </span>
          </Pick.Value>
          <ChevronDown size={16} aria-hidden />
        </Pick.Trigger>
        <Pick.Portal>
          <Pick.Content
            position="popper"
            sideOffset={6}
            collisionPadding={10}
            className={"ms-format " + styles.menu}
          >
            <Pick.Viewport>
              {options.map((o) => (
                <Pick.Item
                  className={css.option}
                  key={o.value}
                  value={o.value}
                  disabled={o.disabled}
                >
                  {o.icon}
                  <Pick.ItemText>{o.label}</Pick.ItemText>
                  <Pick.ItemIndicator asChild>
                    <Check size={15} />
                  </Pick.ItemIndicator>
                </Pick.Item>
              ))}
            </Pick.Viewport>
          </Pick.Content>
        </Pick.Portal>
      </Pick.Root>
    </Field>
  );
}
