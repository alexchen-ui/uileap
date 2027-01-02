"use client";
import { useState, useRef, useId } from "react";
import { motion, AnimatePresence } from "motion/react";
import { presets, instant, durations } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import { Field } from "../field";
import { useBound } from "../interaction";
import { X } from "lucide-react";
import "../foundation.css";
import s from "../controls.module.css";

export type TagInputProps = {
  translate?: (s: string) => string;
  label: string;
  value?: string[];
  defaultValue?: string[];
  onChange?: (next: string[]) => void;
  disabled?: boolean;
  placeholder?: string;
  description?: string;
};
export function TagInput({
  translate = (s) => s,
  label,
  value,
  defaultValue,
  onChange,
  disabled,
  placeholder,
  description,
}: TagInputProps) {
  const [tags, set] = useBound(value, defaultValue ?? [], onChange),
    [text, edit] = useState(""),
    [picked, pick] = useState(-1),
    [duplicate, pulse] = useState(""),
    id = useId(),
    ref = useRef<HTMLInputElement>(null),
    reduce = useReducedMotion();
  function add(raw: string) {
    const next = [...tags];
    for (const x of raw
      .split(/[,;\n]/)
      .map((x) => x.trim())
      .filter(Boolean)) {
      const found = next.find((y) => y.toLowerCase() === x.toLowerCase());
      if (found) pulse(found);
      else next.push(x);
    }
    set(next);
    edit("");
    pick(-1);
  }
  function remove(i: number) {
    set(tags.filter((_, j) => i !== j));
    pick(-1);
    ref.current?.focus();
  }
  return (
    <div className={s.root}>
      {label}
      <motion.div
        layout={reduce ? false : "size"}
        transition={presets.smooth}
        className={s.shell}
        style={{ flexWrap: "wrap" }}
      >
        <AnimatePresence initial={false}>
          {tags.map((x, i) => (
            <motion.button
              type="button"
              key={x}
              disabled={disabled}
              layout={!reduce}
              className={s.chip}
              aria-pressed={picked === i}
              aria-label={translate("Remove {tag}").replace("{tag}", () => x)}
              initial={{ opacity: 0 }}
              animate={{
                opacity: 1,
                scale: x === duplicate && !reduce ? [1, 1.1, 1] : 1,
              }}
              exit={{ opacity: 0, scale: reduce ? 1 : 0.8 }}
              transition={reduce ? instant : { duration: durations.swap }}
              onAnimationComplete={() => {
                if (x === duplicate) pulse("");
              }}
              onClick={() => remove(i)}
            >
              {x}
              <X size={13} />
            </motion.button>
          ))}
        </AnimatePresence>
        <Field inline label={label} id={id}>
          <input
            ref={ref}
            id={id}
            className={s.plain}
            style={{ minWidth: 70 }}
            disabled={disabled}
            placeholder={placeholder ?? translate("Add a tag")}
            value={text}
            onChange={(e) => {
              edit(e.target.value);
              pick(-1);
            }}
            onBlur={() => pick(-1)}
            onPaste={(e) => {
              const t = e.clipboardData.getData("text");
              if (/[,;\n]/.test(t)) {
                e.preventDefault();
                e.stopPropagation();
                const { selectionStart, selectionEnd } = e.currentTarget;
                add(text.slice(0, selectionStart ?? text.length) + t + text.slice(selectionEnd ?? text.length));
              }
            }}
            onKeyDown={(e) => {
              if (e.defaultPrevented || e.nativeEvent.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
              if (e.shiftKey) return;
              if (["Enter", ","].includes(e.key)) {
                e.preventDefault();
                e.stopPropagation();
                add(text);
              } else if (e.key === "Escape" && picked >= 0) {
                e.stopPropagation();
                pick(-1);
              }
              else if (
                e.currentTarget.selectionStart === 0 &&
                e.currentTarget.selectionEnd === 0
              ) {
                if (e.key === "Backspace" && tags.length) {
                  e.preventDefault();
                  e.stopPropagation();
                  if (!e.repeat) picked < 0 ? pick(tags.length - 1) : remove(picked);
                }
                if (e.key === "Delete" && picked >= 0) {
                  e.preventDefault();
                  e.stopPropagation();
                  remove(picked);
                }
                if (e.key === "ArrowLeft" && tags.length) {
                  e.preventDefault();
                  e.stopPropagation();
                  pick(picked < 0 ? tags.length - 1 : Math.max(0, picked - 1));
                } else if (e.key === "ArrowRight" && picked >= 0) {
                  e.preventDefault();
                  e.stopPropagation();
                  pick(picked + 1 < tags.length ? picked + 1 : -1);
                }
              }
            }}
          />
        </Field>
      </motion.div>
      <small role="status">
        {picked >= 0
          ? translate("{tag} selected").replace("{tag}", () => tags[picked])
          : (description ?? translate("Enter to add · Backspace twice to remove"))}
      </small>
    </div>
  );
}
