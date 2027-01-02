"use client";
import { useId, useState, type ReactNode } from "react";
import { LayoutGroup, motion } from "motion/react";
import { presets } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import {
  DropdownMenu,
  type DropdownMenuProps,
} from "../dropdown-menu/dropdown-menu";
import "../foundation.css";
import styles from "./button-group.module.css";
export type ButtonGroupItem = {
  id: string;
  label: string;
  onSelect?: () => void;
  href?: string;
  icon?: ReactNode;
  iconOnly?: boolean;
  disabled?: boolean;
  reserve?: string[];
};
export type ButtonGroupMenu = DropdownMenuProps;
export interface ButtonGroupProps {
  items: ButtonGroupItem[];
  label: string;
  menu?: ButtonGroupMenu;
  orientation?: "horizontal" | "vertical";
  variant?: "outline" | "solid";
  size?: "sm" | "md";
  collapseLabels?: boolean;
  disabled?: boolean;
}
export function ButtonGroup({
  items,
  label,
  menu,
  orientation = "horizontal",
  variant = "outline",
  size = "md",
  collapseLabels = true,
  disabled,
}: ButtonGroupProps) {
  const [over, set] = useState<string>();
  const id = useId(),
    reduced = useReducedMotion();
  return (
    <LayoutGroup id={id}>
      <div
        className={"ms-format " + styles.bar}
        role="group"
        aria-label={label}
        data-flow={orientation}
        data-fill={variant}
        data-size={size}
        onPointerLeave={() => set(undefined)}
        onBlur={() => set(undefined)}
        onKeyDown={(e) => {
          if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
          if (!e.currentTarget.contains(e.target as Node)) return;
          const direction =
            orientation === "horizontal"
              ? ["ArrowLeft", "ArrowRight"]
              : ["ArrowUp", "ArrowDown"];
          const steps = direction.indexOf(e.key);
          if (steps < 0) return;
          const buttons = Array.from(
            e.currentTarget.querySelectorAll<HTMLElement>(
              "a[href],button:not(:disabled)",
            ),
          );
          if (!buttons.length) return;
          e.preventDefault();
          e.stopPropagation();
          buttons[
            (buttons.indexOf(e.target as HTMLElement) +
              buttons.length +
              (steps ? 1 : -1)) %
              buttons.length
          ].focus();
        }}
      >
        {items.map((item) => {
          const blocked = disabled || item.disabled;
          const control = {
            className: styles.action,
            "aria-label": item.label,
            "aria-disabled": blocked,
            onClick: blocked ? undefined : item.onSelect,
            onPointerEnter: () => set(blocked ? undefined : item.id),
            onFocus: () => set(item.id),
          };
          const body = (
            <>
              {over === item.id && (
                <motion.span
                  aria-hidden
                  className={styles.pointer}
                  layoutId="cursor"
                  transition={reduced ? { duration: 0 } : presets.morph}
                />
              )}
              <span key={item.label} className={styles.inner}>
                {item.icon}
                {!item.iconOnly && (
                  <span
                    className={styles.text}
                    data-collapse={!!item.icon && collapseLabels}
                  >
                    <b>{item.label}</b>
                    {item.reserve?.map((word) => (
                      <span aria-hidden key={word}>
                        {word}
                      </span>
                    ))}
                  </span>
                )}
              </span>
            </>
          );
          return item.href ? (
            <a
              key={item.id}
              {...control}
              href={blocked ? undefined : item.href}
            >
              {body}
            </a>
          ) : (
            <button type="button" key={item.id} {...control} disabled={blocked}>
              {body}
            </button>
          );
        })}
        {menu && (
          <fieldset disabled={disabled} className={styles.extra}>
            <DropdownMenu {...menu} />
          </fieldset>
        )}
      </div>
    </LayoutGroup>
  );
}
