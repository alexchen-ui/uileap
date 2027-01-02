"use client";
import { useState, useEffect, useRef } from "react";
import {
  Sun,
  Moon,
  Eclipse,
  MoonStar,
  Contrast,
  Sunrise,
  Sunset,
} from "lucide-react";
import { motion } from "motion/react";
import { Button } from "../button/button";
import { presets, instant, timing } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import s from "./theme-switch.module.css";
export type Theme = "light" | "dark";
export type ThemeSwitchVariant = "reveal" | "eclipse" | "split" | "rise";
export type ThemeSwitchProps = {
  theme: Theme;
  onThemeChange: (
    next: Theme,
    variant: ThemeSwitchVariant,
    trigger: HTMLElement,
  ) => void;
  variant?: ThemeSwitchVariant;
  iconOnly?: boolean;
  label?: string;
  disabled?: boolean;
};
const faces = {
  reveal: [Sun, Moon],
  eclipse: [Eclipse, MoonStar],
  split: [Contrast, MoonStar],
  rise: [Sunrise, Sunset],
};
export function ThemeSwitch({
  theme,
  onThemeChange,
  variant = "reveal",
  label,
  iconOnly,
  disabled,
}: ThemeSwitchProps) {
  const reduced = useReducedMotion(),
    [ready, setReady] = useState(false),
    dark = theme === "dark",
    next = dark ? "light" : "dark";
  useEffect(() => {
    let id = requestAnimationFrame(() => {
      id = requestAnimationFrame(() => setReady(true));
    });
    return () => cancelAnimationFrame(id);
  }, []);
  return (
    <Button
      variant="secondary"
      className={s.toggle}
      size={iconOnly ? "md" : "sm"}
      disabled={disabled}
      iconOnly={iconOnly}
      aria-pressed={dark}
      aria-label={label ?? "Switch to " + next + " mode"}
      onClick={(e) => onThemeChange(next, variant, e.currentTarget)}
    >
      <span className={s.content}>
        <span className={s.icon} aria-hidden>
          {faces[variant].map((Icon, i) => {
            const visible = dark === !!i,
              off = visible || reduced ? 0 : i ? 1 : -1;
            return (
              <motion.span
                key={i}
                initial={false}
                animate={{
                  opacity: visible ? 1 : 0,
                  rotate: variant === "reveal" ? off * 35 : 0,
                  x: variant === "eclipse" ? off * 6 : 0,
                  y: variant === "rise" ? off * 7 : 0,
                  scaleX: off ? (variant === "split" ? 0.3 : 0.76) : 1,
                  scaleY: off ? 0.8 : 1,
                  filter: off ? "blur(3px)" : "blur(0px)",
                }}
                transition={!ready || reduced ? instant : presets.snappy}
              >
                <Icon size={16} />
              </motion.span>
            );
          })}
        </span>
        {!iconOnly && "Switch theme"}
      </span>
    </Button>
  );
}
const pref = "uileap.theme-switch.preview";
export function ThemeSwitchPreview() {
  const [theme, set] = useState<Theme>("light"),
    [variant, pick] = useState<ThemeSwitchVariant>("reveal"),
    root = useRef<HTMLDivElement>(null),
    overlay = useRef<HTMLSpanElement>(null),
    reduced = useReducedMotion();
  useEffect(() => {
    const layer = overlay.current;
    if (!layer) return;
    const clear = () => {
      layer.getAnimations?.().forEach((animation) => animation.cancel());
      layer.style.backgroundColor = "";
    };
    clear();
    return clear;
  }, [variant, reduced]);
  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(pref);
    } catch {}
    set(
      (saved === "dark" || saved === "light" ? saved : document.documentElement.dataset.theme) === "dark"
        ? "dark"
        : "light",
    );
  }, []);
  return (
    <div ref={root} className={s.panel} data-mode={theme}>
      <ThemeSwitch
        theme={theme}
        variant={variant}
        onThemeChange={(next, v, target) => {
          const el = root.current!,
            r = el.getBoundingClientRect(),
            b = target.getBoundingClientRect(),
            layer = overlay.current!;
          layer.getAnimations?.().forEach((a) => a.cancel());
          layer.style.backgroundColor = "";
          if (!reduced && typeof layer.animate === "function") {
            layer.style.backgroundColor = getComputedStyle(el).backgroundColor;
            const origin =
              b.left +
              b.width / 2 -
              r.left +
              "px " +
              (b.top + b.height / 2 - r.top) +
              "px";
            const masks = {
              reveal: [
                "circle(120% at " + origin + ")",
                "circle(0% at " + origin + ")",
              ],
              rise: ["inset(0 0 0 0)", "inset(0 0 100% 0)"],
              split: ["inset(0% 0%)", "inset(0% 50%)"],
              eclipse: ["circle(120% at 50% 50%)", "circle(0% at 100% 50%)"],
            };
            const anim = layer.animate(
              { clipPath: masks[v] },
              { duration: timing.unfold * 1000, easing: "ease-out" },
            );
            anim.oncancel = anim.onfinish = () => {
              if (!layer.getAnimations().length)
                layer.style.backgroundColor = "";
            };
          }
          set(next);
          try {
            localStorage.setItem(pref, next);
          } catch {}
        }}
      />
      <div className={s.options}>
        {(Object.keys(faces) as ThemeSwitchVariant[]).map((v) => (
          <button
            type="button"
            aria-pressed={v === variant}
            onClick={() => pick(v)}
            key={v}
          >
            {v}
          </button>
        ))}
      </div>
      <span ref={overlay} aria-hidden className={s.overlay} />
    </div>
  );
}
