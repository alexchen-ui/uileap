"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, LoaderCircle } from "lucide-react";
import { Button, type ButtonProps } from "../button/button";
import styles from "./action-button.module.css";
export type ActionButtonProps = Omit<
  ButtonProps,
  "onClick" | "loading" | "children"
> & {
  label: string;
  pendingLabel?: string;
  successLabel?: string;
  resetAfterMs?: number;
  onAction: () => void | Promise<void>;
  onActionError?: (error: unknown) => void;
};
export function ActionButton({
  label,
  pendingLabel = "Saving",
  successLabel = "Saved",
  resetAfterMs = 2400,
  onAction,
  onActionError,
  ...props
}: ActionButtonProps) {
  const [stage, show] = useState<"idle" | "pending" | "success">("idle");
  const active = useRef(false);
  useEffect(() => {
    if (stage !== "success" || resetAfterMs <= 0) return;
    const timer = setTimeout(() => show("idle"), resetAfterMs);
    return () => clearTimeout(timer);
  }, [stage, resetAfterMs]);
  async function run() {
    if (active.current) return;
    active.current = true;
    show("pending");
    try {
      await onAction();
      show("success");
    } catch (error) {
      show("idle");
      onActionError?.(error);
    } finally {
      active.current = false;
    }
  }
  const waiting = stage === "pending";
  const Glyph = waiting
    ? LoaderCircle
    : stage === "success"
      ? Check
      : ArrowRight;
  return (
    <Button
      {...props}
      data-state={stage}
      aria-live="polite"
      aria-disabled={waiting || props["aria-disabled"]}
      aria-busy={waiting}
      onClick={run}
    >
      {waiting ? pendingLabel : stage === "success" ? successLabel : label}
      <Glyph
        aria-hidden
        size={16}
        className={waiting ? styles.spin : undefined}
      />
    </Button>
  );
}
