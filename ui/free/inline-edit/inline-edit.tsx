"use client";
import { useState, useRef, useId } from "react";
import { motion } from "motion/react";
import { presets } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import { Field } from "../field";
import { useBound, Flip } from "../interaction";
import { Pencil } from "lucide-react";
import "../foundation.css";
import s from "../controls.module.css";

export type InlineEditProps = {
  translate?: (s: string) => string;
  label: string;
  value?: string;
  defaultValue?: string;
  onChange?: (next: string) => void;
  disabled?: boolean;
  onSave?: (text: string) => Promise<void> | void;
  validate?: (text: string) => string | undefined;
  multiline?: boolean;
  placeholder?: string;
};
export function InlineEdit({
  translate = (s) => s,
  label,
  value,
  defaultValue,
  onChange,
  disabled,
  onSave,
  validate,
  multiline,
  placeholder,
}: InlineEditProps) {
  const [v, set] = useBound(value, defaultValue ?? "", onChange),
    [draft, edit] = useState<string | null>(null),
    [err, warn] = useState(""),
    [busy, wait] = useState(false),
    trigger = useRef<HTMLButtonElement>(null),
    saving = useRef(false),
    id = useId(),
    reduce = useReducedMotion();
  function finish(focus = true) {
    edit(null);
    warn("");
    if (focus) requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
  }
  async function save(focus = true) {
    if (draft === null || saving.current) return;
    const next = draft.trim();
    const issue = validate?.(next) || (!next ? translate("Enter a value") : "");
    if (issue) {
      warn(issue);
      return;
    }
    if (next === v) {
      finish(focus);
      return;
    }
    wait(true);
    saving.current = true;
    try {
      await onSave?.(next);
      set(next);
      finish(focus);
    } catch (e) {
      warn(e instanceof Error ? e.message : translate("Could not save. Try again."));
    } finally {
      wait(false);
      saving.current = false;
    }
  }
  const props = {
    id,
    autoFocus: true,
    readOnly: busy,
    value: draft ?? "",
    className: s.field,
    "aria-invalid": !!err,
    "aria-describedby": id + "-info",
    onChange: (
      e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => {
      edit(e.target.value);
      warn("");
    },
    onKeyDown: (e: React.KeyboardEvent) => {
      if (busy || e.defaultPrevented || e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229) return;
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        finish();
      }
      if (e.key === "Enter" && !(multiline && e.shiftKey)) {
        e.preventDefault();
        e.stopPropagation();
        void save();
      }
    },
  };
  return (
    <motion.div
      layout={reduce ? false : "size"}
      transition={presets.smooth}
      className={s.root}
      onBlur={(e) => {
        if (
          draft !== null &&
          !e.currentTarget.contains(e.relatedTarget) &&
          !saving.current
        )
          void save(false);
      }}
    >
      {draft === null ? (
        <>
          {label}
          <button
            ref={trigger}
            type="button"
            className={s.item}
            disabled={disabled}
            onClick={() => edit(v)}
          >
            <Flip>{v || placeholder || translate("Add text")}</Flip>
            <Pencil size={14} />
          </button>
        </>
      ) : (
        <>
          <Field id={id} label={label} error={err}>
            {multiline ? <textarea {...props} /> : <input {...props} />}
          </Field>
          <div className={s.row}>
            <button type="button" disabled={busy} onClick={() => finish()}>
              {translate("Cancel")}
            </button>
            <button
              type="button"
              className={s.primary}
              disabled={busy}
              onClick={() => save()}
            >
              {translate(busy ? "Saving…" : err ? "Retry" : "Save")}
            </button>
          </div>
        </>
      )}
    </motion.div>
  );
}
