"use client";
import * as motionBase from "../../motion";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { AnimatePresence, animate, motion, useMotionValue } from "motion/react";
import { X } from "lucide-react";
import { useReducedMotion } from "../../use-reduced-motion";
import { presets, durations, easeOut } from "../../motion";
import "../foundation.css";
import styles from "./drawer.module.css";

export type DrawerSide = "left" | "right" | "top" | "bottom";

interface DrawerContextValue {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  openedAtRef: React.MutableRefObject<number>;
}

const DrawerContext = React.createContext<DrawerContextValue | null>(null);

export interface DrawerProps extends React.ComponentPropsWithoutRef<
  typeof DialogPrimitive.Root
> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function Drawer({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  children,
  ...props
}: DrawerProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const openedAtRef = React.useRef(0);
  const open = controlledOpen !== undefined ? controlledOpen : uncontrolledOpen;

  const handleOpenChange = React.useCallback(
    (next: boolean) => {
      if (next) openedAtRef.current = performance.now();
      if (controlledOpen === undefined) setUncontrolledOpen(next);
      onOpenChange?.(next);
    },
    [controlledOpen, onOpenChange],
  );

  return (
    <DrawerContext.Provider
      value={{ open, onOpenChange: handleOpenChange, openedAtRef }}
    >
      <DialogPrimitive.Root
        open={open}
        onOpenChange={handleOpenChange}
        {...props}
      >
        {children}
      </DialogPrimitive.Root>
    </DrawerContext.Provider>
  );
}

export const DrawerTrigger = DialogPrimitive.Trigger;
export const DrawerClose = DialogPrimitive.Close;

export interface DrawerContentProps extends Omit<
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>,
  "title"
> {
  /** Rendered as the dialog title. A new title rises in while open. */
  title: string;
  /** Rendered as the dialog description under the title. */
  description?: string;
  /** Edge the panel attaches to and slides from. */
  side?: DrawerSide;
  /** Optional portal container to anchor the drawer inside a scoped surface. */
  container?: HTMLElement | null;
  /** Body content. */
  children: React.ReactNode;
}

function getAxisConfig(side: DrawerSide) {
  switch (side) {
    case "left":
      return { axis: "x" as const, sign: -1, hidden: "-100%" };
    case "right":
      return { axis: "x" as const, sign: 1, hidden: "100%" };
    case "top":
      return { axis: "y" as const, sign: -1, hidden: "-100%" };
    case "bottom":
      return { axis: "y" as const, sign: 1, hidden: "100%" };
  }
}

export const DrawerContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  DrawerContentProps
>(function DrawerContent(
  {
    title,
    description,
    side = "right",
    container,
    children,
    className,
    onInteractOutside,
    ...props
  },
  ref,
) {
  const ctx = React.useContext(DrawerContext);
  const reduced = useReducedMotion();
  const panelRef = React.useRef<HTMLDivElement | null>(null);
  const offset = useMotionValue(0);
  const dragStateRef = React.useRef({
    active: false,
    pointerId: -1,
    start: 0,
    lastPos: 0,
    lastTime: 0,
    velocity: 0,
  });

  const { axis, sign, hidden } = getAxisConfig(side);
  const isContained = Boolean(container);
  const isOpen = ctx?.open ?? false;

  React.useEffect(() => {
    if (isOpen) offset.set(0);
  }, [isOpen, offset]);

  const handleHeaderPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isOpen || !e.isPrimary || e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    if (
      target?.closest("button, a, input, select, textarea, [role='button']")
    ) {
      return;
    }
    const coord = axis === "x" ? e.clientX : e.clientY;
    offset.stop();
    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      start: coord - offset.get(),
      lastPos: coord,
      lastTime: performance.now(),
      velocity: 0,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleHeaderPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragStateRef.current;
    if (!st.active || e.pointerId !== st.pointerId) return;
    const coord = axis === "x" ? e.clientX : e.clientY;
    const now = performance.now();
    const dt = Math.max(1, now - st.lastTime);
    st.velocity = ((coord - st.lastPos) / dt) * 1000;
    st.lastPos = coord;
    st.lastTime = now;

    const raw = coord - st.start;
    const toward = raw * sign;
    const next = toward >= 0 ? raw : -Math.sqrt(-toward) * 3.5 * sign;
    offset.set(next);
  };

  const handleHeaderPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragStateRef.current;
    if (!st.active || e.pointerId !== st.pointerId) return;
    st.active = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    const el = panelRef.current;
    const size = el ? (axis === "x" ? el.offsetWidth : el.offsetHeight) : 352;
    const toward = offset.get() * sign;
    const flingVel = performance.now() - st.lastTime < 100 ? st.velocity * sign : 0;

    if (e.type === "pointerup" && flingVel >= 0 && (toward > size / 3 || (toward > 8 && flingVel > 500))) {
      ctx?.onOpenChange(false);
    } else {
      animate(offset, 0, reduced ? { duration: 0 } : presets.snappy);
    }
  };

  const initialTransform = reduced
    ? { opacity: 0 }
    : axis === "x"
      ? { x: hidden, opacity: 1 }
      : { y: hidden, opacity: 1 };

  const animateTransform = reduced
    ? { opacity: 1 }
    : axis === "x"
      ? { x: 0, opacity: 1 }
      : { y: 0, opacity: 1 };

  const exitTransform = reduced
    ? { opacity: 0 }
    : axis === "x"
      ? { x: hidden, opacity: [1, 1, 0] }
      : { y: hidden, opacity: [1, 1, 0] };

  return (
    <AnimatePresence>
      {isOpen && (
        <DialogPrimitive.Portal forceMount container={container ?? undefined}>
          <DialogPrimitive.Overlay forceMount asChild>
            <motion.div
              className={styles.overlay}
              data-contained={isContained ? "true" : "false"}
              initial={{ opacity: 0 }}
              animate={{
                opacity: 1,
                transition: {
                  duration: reduced ? 0 : (durations?.standard ?? 0.18),
                  ease: easeOut,
                },
              }}
              exit={{
                opacity: 0,
                transition: {
                  duration: reduced ? 0 : (durations?.fast ?? 0.14),
                  ease: easeOut,
                },
              }}
            />
          </DialogPrimitive.Overlay>

          <DialogPrimitive.Content
            ref={(node) => {
              panelRef.current = node;
              if (typeof ref === "function") ref(node);
              else if (ref) ref.current = node;
            }}
            forceMount
            asChild
            onInteractOutside={(event) => {
              const origTs = (
                event.detail as { originalEvent?: { timeStamp?: number } }
              )?.originalEvent?.timeStamp;
              if (
                typeof origTs === "number" &&
                ctx &&
                origTs < ctx.openedAtRef.current
              ) {
                event.preventDefault();
                return;
              }
              onInteractOutside?.(event);
            }}
            {...props}
          >
            <motion.div
              className={[styles.content, className ?? ""]
                .filter(Boolean)
                .join(" ")}
              data-side={side}
              data-contained={isContained ? "true" : "false"}
              style={axis === "x" ? { x: offset } : { y: offset }}
              initial={initialTransform}
              animate={{
                ...animateTransform,
                transition: reduced ? { duration: 0 } : presets.smooth,
              }}
              exit={{
                ...exitTransform,
                transition: reduced
                  ? { duration: 0 }
                  : {
                      duration: durations?.standard ?? 0.19,
                      ease: easeOut,
                      opacity: { times: [0, 0.65, 1], ease: "linear" },
                    },
              }}
            >
              <div
                className={styles.header}
                onPointerDown={handleHeaderPointerDown}
                onPointerMove={handleHeaderPointerMove}
                onPointerUp={handleHeaderPointerEnd}
                onPointerCancel={handleHeaderPointerEnd}
                onLostPointerCapture={handleHeaderPointerEnd}
              >
                <div className={styles.heading}>
                  <AnimatePresence mode="popLayout" initial={false}>
                    <DialogPrimitive.Title asChild key={title}>
                      <motion.h2
                        className={styles.title}
                        initial={reduced ? false : { opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduced ? undefined : { opacity: 0, y: -4 }}
                        transition={{
                          duration: reduced ? 0 : motionBase.durations.snappy,
                        }}
                      >
                        {title}
                      </motion.h2>
                    </DialogPrimitive.Title>
                  </AnimatePresence>

                  {description && (
                    <DialogPrimitive.Description className={styles.description}>
                      {description}
                    </DialogPrimitive.Description>
                  )}
                </div>

                <DialogPrimitive.Close asChild>
                  <button
                    type="button"
                    className={styles.close}
                    aria-label="Close drawer"
                  >
                    <X size={16} strokeWidth={1.75} aria-hidden="true" />
                  </button>
                </DialogPrimitive.Close>
              </div>

              <div className={styles.body}>{children}</div>
            </motion.div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      )}
    </AnimatePresence>
  );
});
