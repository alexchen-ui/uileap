"use client";
import * as Sheet from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { motion, useMotionValue, useTransform, animate } from "motion/react";
import { useLayoutEffect, useState, useRef, type ReactElement, type ReactNode } from "react";
import { presets } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import css from "./bottom-sheet.module.css";
export const BottomSheetClose = Sheet.Close;
export function BottomSheet({
  trigger,
  title,
  description,
  children,
  container,
  open,
  defaultOpen = false,
  onOpenChange,
}: {
  trigger: ReactElement;
  title: string;
  description?: string;
  children: ReactNode;
  container?: HTMLElement | null;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (visible: boolean) => void;
}) {
  const [local, set] = useState(defaultOpen),
    [tall, expand] = useState(false);
  const reduce = useReducedMotion(),
    y = useMotionValue(0),
    drag = useRef(false);
  const surface = useRef<HTMLDivElement>(null);
  const start = useRef({ height: 0, low: 0, high: 0 });
  const shade = useTransform(y, [0, 300], [1, 0.12]);
  const visible = open ?? local;
  useLayoutEffect(() => {
    if (visible) {
      drag.current = false;
      expand(false);
      y.jump(0);
    }
  }, [visible, y]);
  function change(next: boolean) {
    if (open === undefined) set(next);
    onOpenChange?.(next);
  }
  return (
    <Sheet.Root open={visible} onOpenChange={change}>
      <Sheet.Trigger asChild>{trigger}</Sheet.Trigger>
      <Sheet.Portal container={container}>
        <Sheet.Overlay asChild>
          <motion.div
            className={"ms-format " + css.scrim}
            data-contained={!!container}
            style={{ opacity: shade }}
          />
        </Sheet.Overlay>
        <Sheet.Content
          asChild
          {...(!description ? { "aria-describedby": undefined } : {})}
        >
          <motion.div
            className={"ms-format " + css.sheet}
            data-contained={!!container}
            ref={surface}
            data-expanded={tall}
            style={{ y }}
          >
            <motion.button
              type="button"
              className={css.grip}
              aria-expanded={tall}
              aria-label={tall ? "Collapse sheet" : "Expand sheet"}
              drag="y"
              dragMomentum={false}
              dragElastic={0}
              dragConstraints={{ top: 0, bottom: 0 }}
              onDragStart={() => {
                drag.current = true;
                const el = surface.current!;
                const room =
                  container?.clientHeight ??
                  document.documentElement.clientHeight;
                start.current = {
                  height: el.offsetHeight - y.get(),
                  low: room * 0.45,
                  high: room * 0.92,
                };
                y.stop();
                el.style.transition = "none";
              }}
              onDrag={(_, info) => {
                const el = surface.current;
                if (!el) return;
                const { height, low, high } = start.current;
                const next = height - info.offset.y;
                el.style.height = Math.min(high, Math.max(low, next)) + "px";
                y.set(Math.max(0, low - next));
              }}
              onDragEnd={(event, i) => {
                const el = surface.current;
                if (!el) return;
                const cancelled = event.type === "pointercancel";
                const travel = cancelled ? 0 : i.offset.y + i.velocity.y * 0.14;
                el.style.removeProperty("transition");
                el.style.removeProperty("height");
                if (travel > 90 && !tall) {
                  change(false);
                  animate(y, 0, reduce ? { duration: 0 } : presets.smooth);
                }
                else {
                  if (Math.abs(travel) > 40) expand(travel < 0);
                  animate(y, 0, reduce ? { duration: 0 } : presets.smooth);
                }
                requestAnimationFrame(() => {
                  drag.current = false;
                });
              }}
              onClick={() => {
                if (!drag.current) expand(!tall);
              }}
            >
              <span />
            </motion.button>
            <Sheet.Close className={css.close} aria-label="Close sheet">
              <X size={16} />
            </Sheet.Close>
            <Sheet.Title className={css.title}>{title}</Sheet.Title>
            {description && (
              <Sheet.Description className={css.description}>
                {description}
              </Sheet.Description>
            )}
            <div className={css.body}>{children}</div>
          </motion.div>
        </Sheet.Content>
      </Sheet.Portal>
    </Sheet.Root>
  );
}
