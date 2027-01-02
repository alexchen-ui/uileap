"use client";
import { useState } from "react";
import { motion } from "motion/react";
import { presets, instant, durations } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import { useBound } from "../interaction";
import { X, RotateCcw } from "lucide-react";
import "../foundation.css";
import s from "../controls.module.css";

export type ShortcutRecorderProps = {
  translate?: (s: string) => string;
  label: string;
  value?: string;
  defaultValue?: string;
  onChange?: (next: string) => void;
  disabled?: boolean;
  bindings?: Record<string, string>;
  resetValue?: string;
  mac?: boolean;
};
export function ShortcutRecorder({
  translate = (s) => s,
  label,
  value,
  defaultValue,
  onChange,
  disabled,
  bindings,
  resetValue,
  mac,
}: ShortcutRecorderProps) {
  const [v, set] = useBound(value, defaultValue ?? "", onChange),
    [active, listen] = useState(false),
    [held, hold] = useState(""),
    [warning, warn] = useState(""),
    reduce = useReducedMotion();
  function end() {
    listen(false);
    hold("");
  }
  function save(x: string) {
    const clash = Object.keys(bindings ?? {}).find(
      (k) => bindings?.[k].toLowerCase() === x.toLowerCase(),
    );
    warn(clash ? translate("Already used by {action}").replace("{action}", () => clash) : "");
    if (!clash) set(x);
    end();
  }
  const display = active ? held || translate("Press keys") : v || translate("Unassigned");
  return (
    <div className={s.root}>
      {label}
      <div className={s.shell}>
        <button
          type="button"
          disabled={disabled}
          className={s.flat}
          style={{ flex: 1, justifyContent: "start", flexWrap: "wrap" }}
          aria-label={label + " " + display}
          aria-pressed={active}
          onBlur={end}
          onClick={() => {
            warn("");
            active ? end() : listen(true);
          }}
          onKeyUp={(e) => {
            if (active && !e.altKey && !e.metaKey && !e.ctrlKey && !e.shiftKey)
              hold("");
          }}
          onKeyDown={(e) => {
            if (e.defaultPrevented || e.nativeEvent.isComposing || e.key === "Process" || e.key === "Dead") return;
            if (e.key === "Tab") {
              end();
              return;
            }
            if (!e.metaKey && !e.altKey && !e.ctrlKey && !e.shiftKey && (e.key === "Backspace" || e.key === "Delete")) {
              e.preventDefault();
              e.stopPropagation();
              save("");
              return;
            }
            if (!active) return;
            e.preventDefault();
            e.stopPropagation();
            if (e.key === "Escape") {
              end();
              return;
            }
            const parts = [
              e.metaKey && "Cmd",
              e.ctrlKey && "Ctrl",
              e.altKey && "Alt",
              e.shiftKey && "Shift",
            ].filter(Boolean);
            if (["Meta", "Control", "Alt", "Shift"].includes(e.key))
              hold(parts.join(" + "));
            else
              save(
                [
                  ...parts,
                  e.key === " "
                    ? "Space"
                    : e.key.length === 1
                      ? e.key.toUpperCase()
                      : e.key,
                ].join(" + "),
              );
          }}
        >
          {active && (
            <motion.span
              className={s.swatch}
              style={{ background: "currentColor" }}
              animate={{ opacity: reduce ? 1 : [1, 0.3, 1] }}
              transition={{ duration: durations.spin, repeat: Infinity }}
            />
          )}
          {display.split(" + ").map((x, i) => (
            <motion.kbd
              key={i + x}
              initial={{ opacity: 0, scale: reduce ? 1 : 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={reduce ? instant : presets.snappy}
            >
              {mac
                ? ((
                    { Ctrl: "⌃", Alt: "⌥", Cmd: "⌘", Shift: "⇧" } as Record<
                      string,
                      string
                    >
                  )[x] ?? x)
                : x}
            </motion.kbd>
          ))}
        </button>
        {resetValue && v !== resetValue && (
          <button
            type="button"
            disabled={disabled}
            className={s.flat}
            aria-label={translate("Reset shortcut")}
            onClick={() => save(resetValue)}
          >
            <RotateCcw size={14} />
          </button>
        )}
        <button
          type="button"
          className={s.flat}
          disabled={disabled || !v}
          aria-label={translate("Clear shortcut")}
          onClick={() => save("")}
        >
          <X size={14} />
        </button>
      </div>
      <small role="status">{warning || (active ? translate("Esc to cancel") : "")}</small>
    </div>
  );
}
