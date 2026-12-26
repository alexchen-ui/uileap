"use client";
import * as Hint from "@radix-ui/react-tooltip";
import { useState, type ReactElement, type ReactNode } from "react";
import "../foundation.css";
import styles from "./tooltip.module.css";
let lastDismissal = 0;
export function Tooltip({
  content,
  children,
  side = "top",
  open: controlled,
  defaultOpen = false,
  onOpenChange,
}: {
  children: ReactElement;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  content: ReactNode;
  side?: "top" | "left" | "bottom" | "right";
}) {
  const [local, setLocal] = useState(defaultOpen),
    open = controlled ?? local;
  function toggle(v: boolean) {
    if (controlled === undefined) setLocal(v);
    onOpenChange?.(v);
  }
  const [delay, wait] = useState(180);
  return (
    <Hint.Provider>
      <Hint.Root
        delayDuration={delay}
        open={open}
        onOpenChange={(v) => {
          if (!v) lastDismissal = Date.now();
          toggle(v);
        }}
      >
        <Hint.Trigger
          asChild
          onPointerEnter={() =>
            wait(Date.now() - lastDismissal < 300 ? 0 : 180)
          }
          onPointerUp={(e) => {
            if (
              e.pointerType === "touch" &&
              !e.currentTarget.matches("button,a")
            )
              toggle(true);
          }}
        >
          {children}
        </Hint.Trigger>
        <Hint.Portal>
          <Hint.Content
            side={side}
            sideOffset={8}
            collisionPadding={10}
            className={"ms-format " + styles.note}
          >
            {content}
          </Hint.Content>
        </Hint.Portal>
      </Hint.Root>
    </Hint.Provider>
  );
}
