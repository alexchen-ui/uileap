"use client";
import { useRef, type PointerEvent } from "react";
import * as Notice from "@radix-ui/react-toast";
import { Check, X } from "lucide-react";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import css from "./toast.module.css";
export function Toast({
  open,
  onOpenChange,
  title,
  description,
  duration = 4000,
  inline = false,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  title: string;
  description?: string;
  duration?: number;
  inline?: boolean;
}) {
  const reduced = useReducedMotion();
  const drag = useRef<{
    id: number;
    origin: number;
    last: number;
    time: number;
    speed: number;
  } | null>(null);
  function end(e: PointerEvent<HTMLLIElement>, cancel = false) {
    const data = drag.current;
    if (!data || data.id !== e.pointerId) return;
    drag.current = null;
    const node = e.currentTarget;
    const dx = e.clientX - data.origin;
    const speed = e.timeStamp - data.time < 75 ? data.speed : 0;
    const flick = Math.abs(dx) > 12 && speed * Math.sign(dx) > 0.48;
    if (!cancel && ((Math.abs(dx) >= 80 && speed * Math.sign(dx) >= 0) || flick)) {
      node.style.setProperty("--throw", dx < 0 ? "-115%" : "115%");
      node.style.setProperty(
        "--flight",
        Math.max(
          120,
          Math.min(240, node.offsetWidth / Math.max(1, Math.abs(speed))),
        ) + "ms",
      );
      node.dataset.swipe = "end";
      onOpenChange(false);
    } else {
      node.dataset.swipe = "cancel";
      node.style.removeProperty("--drag");
    }
  }
  return (
    <Notice.Provider swipeThreshold={80}>
      <Notice.Root
        open={open}
        onOpenChange={onOpenChange}
        duration={duration}
        onPointerDown={(e) => {
          if (
            e.button !== 0 ||
            !e.isPrimary ||
            (e.target as Element).closest("button")
          )
            return;
          e.preventDefault();
          drag.current = {
            id: e.pointerId,
            origin: e.clientX,
            last: e.clientX,
            time: e.timeStamp,
            speed: 0,
          };
          e.currentTarget.setPointerCapture(e.pointerId);
          e.currentTarget.dataset.swipe = "move";
        }}
        onPointerMove={(e) => {
          const data = drag.current;
          if (!data || data.id !== e.pointerId) return;
          const elapsed = e.timeStamp - data.time;
          if (elapsed > 0) data.speed = (e.clientX - data.last) / elapsed;
          data.last = e.clientX;
          data.time = e.timeStamp;
          if (!reduced)
            e.currentTarget.style.setProperty(
              "--drag",
              e.clientX - data.origin + "px",
            );
        }}
        onPointerUp={(e) => end(e)}
        onPointerCancel={(e) => end(e, true)}
        onLostPointerCapture={(e) => end(e, true)}
        className={"ms-format " + css.card}
      >
        <Check size={15} aria-hidden />
        <div>
          <Notice.Title>{title}</Notice.Title>
          {description && (
            <Notice.Description className={css.detail}>
              {description}
            </Notice.Description>
          )}
        </div>
        <Notice.Close className={css.close} aria-label="Dismiss">
          <X size={16} />
        </Notice.Close>
      </Notice.Root>
      <Notice.Viewport className={css.place} data-inline={inline} />
    </Notice.Provider>
  );
}
