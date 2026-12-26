"use client";
import * as Menu from "@radix-ui/react-dropdown-menu";
import { Fragment, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "../button/button";
import styles from "./dropdown-menu.module.css";
export interface DropdownItem {
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
  destructive?: boolean;
  separatorBefore?: boolean;
  onSelect?: () => void;
}
export interface DropdownMenuProps {
  label: string;
  icon?: ReactNode;
  items: DropdownItem[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}
export function DropdownMenu({
  label,
  items,
  icon,
  open,
  defaultOpen,
  onOpenChange,
}: DropdownMenuProps) {
  return (
    <Menu.Root modal={false}
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
    >
      <Menu.Trigger asChild>
        <Button className={styles.handle} size="sm" variant="secondary">
          {icon}
          {label}
          <ChevronDown aria-hidden size={16} />
        </Button>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content
          sideOffset={6}
          align="end"
          collisionPadding={10}
          className={"ms-format " + styles.list}
        >
          {items.map(
            (
              { label, icon, disabled, destructive, separatorBefore, onSelect },
              index,
            ) => (
              <Fragment key={index}>
                {separatorBefore && <Menu.Separator className={styles.rule} />}
                <Menu.Item
                  disabled={disabled}
                  data-warning={destructive}
                  onSelect={onSelect}
                  className={styles.entry}
                >
                  {icon}
                  {label}
                </Menu.Item>
              </Fragment>
            ),
          )}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}
