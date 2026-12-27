"use client";
import * as Menu from "@radix-ui/react-dropdown-menu";
import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "../button/button";
import styles from "./split-button.module.css";

export interface SplitButtonAction {
  id?: string;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
  destructive?: boolean;
  onSelect?: () => void;
}

export interface SplitButtonProps {
  label: string;
  icon?: ReactNode;
  actions: readonly SplitButtonAction[];
  onClick?: () => void;
  variant?: "primary" | "secondary";
  disabled?: boolean;
  menuLabel?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function SplitButton({
  label, icon, actions, onClick, variant = "primary", disabled,
  menuLabel = label + " more actions", open, defaultOpen, onOpenChange,
}: SplitButtonProps) {
  const locked = disabled || actions.length === 0;
  return (
    <span className={styles.pair} data-variant={variant}>
      <Button variant={variant} disabled={disabled} onClick={onClick}
        aria-live="polite" className={styles.main}>
        {icon && <span aria-hidden className={styles.icon}>{icon}</span>}
        {label}
      </Button>
      <Menu.Root key={locked ? "locked" : "ready"} open={locked ? false : open}
        defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
        <Menu.Trigger asChild disabled={locked}>
          <Button variant={variant} iconOnly aria-label={menuLabel} className={styles.more}>
            <ChevronDown size={16} aria-hidden />
          </Button>
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Content className={styles.panel} loop align="end" sideOffset={4}
            collisionPadding={12} aria-label={menuLabel}>
            {actions.map(action => (
              <Menu.Item key={action.id ?? action.label} disabled={action.disabled}
                className={styles.row} data-danger={action.destructive}
                onSelect={() => action.onSelect?.()}>
                {action.icon && <span aria-hidden className={styles.icon}>{action.icon}</span>}
                {action.label}
              </Menu.Item>
            ))}
          </Menu.Content>
        </Menu.Portal>
      </Menu.Root>
    </span>
  );
}
