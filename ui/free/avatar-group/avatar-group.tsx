"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { durations, easeOut, instant, presets, timing } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import { useAnchoredPanel } from "../use-anchored-panel";
import { Avatar, type AvatarStatus } from "../avatar/avatar";
import "../foundation.css";
import styles from "./avatar-group.module.css";

export type AvatarGroupSize = "sm" | "md" | "lg";

export interface AvatarGroupMember {
  /** Unique member name used as key and tooltip/ARIA label. */
  name: string;
  /** Optional avatar image URL. */
  src?: string;
  /** Optional presence status indicator. */
  status?: AvatarStatus;
  /** Optional secondary subtitle shown in overflow popover when enabled. */
  role?: string;
}

export interface AvatarGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Ordered list of members to display. Names must be unique. */
  members: AvatarGroupMember[];
  /** Maximum visible avatars before folding remaining into the +N badge. Defaults to 4. */
  max?: number;
  /** Size passed to every avatar and the overflow badge. Defaults to "md". */
  size?: AvatarGroupSize;
  /** Accessible name for the group and overflow badge. Defaults to "Team members". */
  label?: string;
  /** Gently fans out overlapping avatars on pointer hover. Defaults to false. */
  expandOnHover?: boolean;
  /** Allows clicking the +N overflow badge to inspect hidden members in a popover. */
  interactiveOverflow?: boolean;
}

const SLOT_WIDTH: Record<AvatarGroupSize, number> = {
  sm: 22,
  md: 30,
  lg: 40,
};

const AVATAR_DIAMETER: Record<AvatarGroupSize, number> = {
  sm: 28,
  md: 36,
  lg: 48,
};

export const AvatarGroup = React.forwardRef<HTMLDivElement, AvatarGroupProps>(
  function AvatarGroup(
    {
      members,
      max = 4,
      size = "md",
      label = "Team members",
      expandOnHover = false,
      interactiveOverflow = false,
      className,
      ...rest
    },
    ref,
  ) {
    const reduced = useReducedMotion();
    const safeMax = Number.isFinite(max) ? Math.max(1, Math.floor(max)) : 4;
    const visible = members.slice(0, safeMax);
    const hidden = members.slice(safeMax);
    const overflowCount = hidden.length;

    const prevOverflowRef = React.useRef<number>(overflowCount);
    const overflowDirection: 1 | -1 =
      overflowCount >= prevOverflowRef.current ? 1 : -1;

    React.useEffect(() => {
      prevOverflowRef.current = overflowCount;
    }, [overflowCount]);

    const [hoveredName, setHoveredName] = React.useState<string | null>(null);
    const [popoverOpen, setPopoverOpen] = React.useState<boolean>(false);
    const overflowWrapRef = React.useRef<HTMLDivElement | null>(null);

    const panel = useAnchoredPanel(popoverOpen && interactiveOverflow, overflowWrapRef);
    React.useEffect(() => {
      if ((!interactiveOverflow || overflowCount === 0) && popoverOpen) {
        setPopoverOpen(false);
      }
    }, [overflowCount, popoverOpen, interactiveOverflow]);

    React.useEffect(() => {
      if (!popoverOpen) return;
      const onPointerDown = (e: Event) => {
        if (
          overflowWrapRef.current &&
          !overflowWrapRef.current.contains(e.target as Node)
        ) {
          setPopoverOpen(false);
        }
      };
      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key !== "Escape" || e.defaultPrevented) return;
        e.preventDefault();
        setPopoverOpen(false);
        overflowWrapRef.current?.querySelector("button")?.focus({ preventScroll: true });
      };
      document.addEventListener("pointerdown", onPointerDown);
      document.addEventListener("focusin", onPointerDown);
      document.addEventListener("keydown", onKeyDown);
      return () => {
        document.removeEventListener("pointerdown", onPointerDown);
        document.removeEventListener("focusin", onPointerDown);
        document.removeEventListener("keydown", onKeyDown);
      };
    }, [popoverOpen]);

    const slotWidth = SLOT_WIDTH[size];
    const diameter = AVATAR_DIAMETER[size];
    const slotTransition = reduced ? instant : presets.snappy;

    const overflowAriaLabel = `${overflowCount} more ${label.toLowerCase()}`;

    return (
      <div
        ref={ref}
        role="group"
        aria-label={label}
        data-size={size}
        data-expand={expandOnHover ? "true" : "false"}
        className={[styles.root, className].filter(Boolean).join(" ")}
        {...rest}
      >
        <AnimatePresence initial={false}>
          {visible.map((member, index) => {
            const isLastVisible =
              index === visible.length - 1 && overflowCount === 0;
            const targetWidth = isLastVisible ? diameter : slotWidth;
            const isActive = hoveredName === member.name;

            return (
              <motion.div
                key={member.name}
                className={styles.slot}
                data-active={isActive ? "true" : "false"}
                initial={
                  reduced
                    ? { opacity: 1, width: targetWidth }
                    : { opacity: 0, scale: 0.72, width: 0 }
                }
                animate={{ opacity: 1, scale: 1, width: targetWidth }}
                exit={
                  reduced
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.72, width: 0 }
                }
                transition={slotTransition}
                onMouseEnter={() => setHoveredName(member.name)}
                onMouseLeave={() =>
                  setHoveredName((curr) => (curr === member.name ? null : curr))
                }
                onFocus={() => setHoveredName(member.name)}
                onBlur={() =>
                  setHoveredName((curr) => (curr === member.name ? null : curr))
                }
                tabIndex={0}
              >
                <div className={styles.ringWrap}>
                  <Avatar
                    name={member.name}
                    src={member.src}
                    size={size}
                    status={member.status}
                  />
                </div>

                <AnimatePresence>
                  {isActive ? (
                    <motion.span
                      key="tooltip"
                      role="tooltip"
                      className={styles.tooltip}
                      initial={
                        reduced
                          ? { opacity: 1 }
                          : { opacity: 0, y: 4, scale: 0.94 }
                      }
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={
                        reduced
                          ? { opacity: 0 }
                          : { opacity: 0, y: 2, scale: 0.96 }
                      }
                      transition={
                        reduced
                          ? instant
                          : { duration: durations.fast, ease: easeOut }
                      }
                    >
                      {member.name}
                    </motion.span>
                  ) : null}
                </AnimatePresence>
              </motion.div>
            );
          })}

          {overflowCount > 0 ? (
            <motion.div
              key="overflow-slot"
              ref={overflowWrapRef}
              className={styles.overflowSlot}
              initial={
                reduced
                  ? { opacity: 1, width: diameter }
                  : { opacity: 0, scale: 0.72, width: 0 }
              }
              animate={{ opacity: 1, scale: 1, width: diameter }}
              exit={
                reduced ? { opacity: 0 } : { opacity: 0, scale: 0.72, width: 0 }
              }
              transition={slotTransition}
            >
              {interactiveOverflow ? (
                <button
                  type="button"
                  className={[
                    styles.overflowBadge,
                    styles.overflowInteractive,
                  ].join(" ")}
                  aria-label={overflowAriaLabel}
                  aria-expanded={popoverOpen}
                  aria-haspopup="dialog"
                  onClick={() => setPopoverOpen((o) => !o)}
                >
                  <span className={styles.overflowPlus} aria-hidden="true">
                    +
                  </span>
                  <span className={styles.countViewport} aria-hidden="true">
                    <AnimatePresence
                      initial={false}
                      mode="popLayout"
                      custom={overflowDirection}
                    >
                      <motion.span
                        key={overflowCount}
                        className={styles.countDigit}
                        initial={
                          reduced
                            ? { opacity: 0 }
                            : {
                                opacity: 0,
                                y: overflowDirection > 0 ? "85%" : "-85%",
                              }
                        }
                        animate={{ opacity: 1, y: "0%" }}
                        exit={
                          reduced
                            ? { opacity: 0 }
                            : {
                                opacity: 0,
                                y: overflowDirection > 0 ? "-85%" : "85%",
                              }
                        }
                        transition={
                          reduced
                            ? instant
                            : { duration: durations.fast, ease: easeOut }
                        }
                      >
                        {overflowCount}
                      </motion.span>
                    </AnimatePresence>
                  </span>
                </button>
              ) : (
                <span
                  role="img"
                  aria-label={overflowAriaLabel}
                  className={styles.overflowBadge}
                >
                  <span className={styles.overflowPlus} aria-hidden="true">
                    +
                  </span>
                  <span className={styles.countViewport} aria-hidden="true">
                    <AnimatePresence
                      initial={false}
                      mode="popLayout"
                      custom={overflowDirection}
                    >
                      <motion.span
                        key={overflowCount}
                        className={styles.countDigit}
                        initial={
                          reduced
                            ? { opacity: 0 }
                            : {
                                opacity: 0,
                                y: overflowDirection > 0 ? "85%" : "-85%",
                              }
                        }
                        animate={{ opacity: 1, y: "0%" }}
                        exit={
                          reduced
                            ? { opacity: 0 }
                            : {
                                opacity: 0,
                                y: overflowDirection > 0 ? "-85%" : "85%",
                              }
                        }
                        transition={
                          reduced
                            ? instant
                            : { duration: durations.fast, ease: easeOut }
                        }
                      >
                        {overflowCount}
                      </motion.span>
                    </AnimatePresence>
                  </span>
                </span>
              )}

              <AnimatePresence>
                {interactiveOverflow && popoverOpen ? (
                  <motion.div
                    ref={panel}
                    tabIndex={0}
                    key="overflow-popover"
                    role="dialog"
                    aria-label={overflowAriaLabel}
                    className={styles.popover}
                    initial={
                      reduced
                        ? { opacity: 1 }
                        : { opacity: 0, y: 6, scale: 0.96 }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={
                      reduced
                        ? { opacity: 0 }
                        : { opacity: 0, y: 4, scale: 0.96 }
                    }
                    transition={reduced ? instant : presets.snappy}
                  >
                    <div className={styles.popoverHeader}>
                      {overflowCount} more {label.toLowerCase()}
                    </div>
                    <ul className={styles.popoverList}>
                      {hidden.map((m) => (
                        <li key={m.name} className={styles.popoverItem}>
                          <Avatar
                            name={m.name}
                            src={m.src}
                            size="sm"
                            status={m.status}
                          />
                          <div className={styles.popoverInfo}>
                            <span className={styles.popoverName}>{m.name}</span>
                            {m.role ? (
                              <span className={styles.popoverRole}>
                                {m.role}
                              </span>
                            ) : null}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    );
  },
);
