"use client";
import * as Pop from "@radix-ui/react-popover";
import type { ComponentProps } from "react";
import "../foundation.css";
import css from "./popover.module.css";
export const Popover = Pop.Root;
export const PopoverTrigger = Pop.Trigger;
export const PopoverClose = Pop.Close;
export function PopoverContent({
  className = "",
  align = "start",
  ...props
}: ComponentProps<typeof Pop.Content>) {
  return (
    <Pop.Portal>
      <Pop.Content
        align={align}
        sideOffset={6}
        collisionPadding={10}
        className={"ms-format " + css.panel + " " + className}
        {...props}
      />
    </Pop.Portal>
  );
}
