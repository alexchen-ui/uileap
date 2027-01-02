"use client";
import { useEffect, useState } from "react";
import "../foundation.css";
import s from "../controls.module.css";

export type KbdProps = {
  keys: string[];
  mac?: boolean;
  listen?: boolean;
  pressed?: boolean;
  onTrigger?: () => void;
  size?: "sm" | "md";
};
export function Kbd({ keys, mac, listen, pressed, onTrigger, size }: KbdProps) {
  const [down, hold] = useState<string[]>([]);
  const names = keys.map((x) =>
    x === "Mod"
      ? mac
        ? "Meta"
        : "Control"
      : x === "Ctrl"
        ? "Control"
        : x === "Cmd"
          ? "Meta"
          : x,
  );
  useEffect(() => {
    if (!listen && !onTrigger) return;
    function reset() {
      hold([]);
    }
    function handle(e: KeyboardEvent) {
      if (
        e.isComposing || e.keyCode === 229 || (e.type === "keydown" && e.defaultPrevented) ||
        (e.target instanceof HTMLElement &&
          (e.target.isContentEditable ||
            e.target.matches("input,textarea,select")))
      )
        {
          if (e.type === "keyup") reset();
          return;
        }
      const v = [
        e.shiftKey && "Shift",
        e.ctrlKey && "Control",
        e.metaKey && "Meta",
        e.altKey && "Alt",
        e.type === "keydown" && (e.key === " " ? "Space" : e.key),
      ]
        .filter(Boolean)
        .map((x) => String(x).toLowerCase());
      hold(v);
      if (
        e.type === "keydown" &&
        onTrigger && names.length > 0 &&
        names.every((k) => v.includes(k.toLowerCase())) &&
        v.every((k) => names.some((x) => x.toLowerCase() === k))
      ) {
        e.preventDefault();
        if (!e.repeat) onTrigger();
      }
    }
    window.addEventListener("keydown", handle);
    window.addEventListener("keyup", handle);
    window.addEventListener("blur", reset);
    document.addEventListener("visibilitychange", reset);
    return () => {
      window.removeEventListener("keydown", handle);
      window.removeEventListener("keyup", handle);
      window.removeEventListener("blur", reset);
      document.removeEventListener("visibilitychange", reset);
    };
  }, [listen, onTrigger, mac, keys.join("+")]);
  return (
    <span className={s.root} style={{ width: "fit-content" }}>
      <span className={s.cap} role="img" aria-label={names.join(" plus ")}>
        {names.map((n, i) => (
          <kbd
            key={i}
            style={{ padding: size === "sm" ? "1px 5px" : undefined }}
            data-down={pressed || down.includes(n.toLowerCase())}
          >
            {mac
              ? ((
                  { Meta: "⌘", Shift: "⇧", Control: "⌃", Alt: "⌥" } as Record<
                    string,
                    string
                  >
                )[n] ?? n)
              : n === "Control"
                ? "Ctrl"
                : n}
          </kbd>
        ))}
      </span>
    </span>
  );
}
