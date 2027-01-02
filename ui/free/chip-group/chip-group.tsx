"use client";

import * as React from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useReducedMotion } from "../../use-reduced-motion";
import { easeOut, instant, presets, timing } from "../../motion";
import "../foundation.css";
import styles from "./chip-group.module.css";

export interface ChipOption {
  value: string;
  label: string;
}

export interface ChipGroupProps {
  /** Ordered list of selectable chips. */
  options: ChipOption[];
  /** Currently selected chip values. */
  value: string[];
  /** Called with the updated selection in option order. */
  onValueChange: (value: string[]) => void;
  /** Accessible name of the chip group (e.g. "Topics"). */
  label: string;
  /** Allow multiple chips to be selected. Single mode still allows clearing the active chip. Defaults to `true`. */
  multiple?: boolean;
  /** Maximum number of chips shown before folding the rest behind a "+N more" toggle. Selected chips always stay visible. */
  maxVisible?: number;
  /** Optional root class name. */
  className?: string;
}

export function ChipGroup({
  options,
  value,
  onValueChange,
  label,
  multiple = true,
  maxVisible = Infinity,
  className,
}: ChipGroupProps) {
  const reduced = useReducedMotion();
  const groupId = React.useId();
  const [expanded, setExpanded] = React.useState(false);
  const [focusedIndex, setFocusedIndex] = React.useState<number | "more">(0);
  const buttonRefs = React.useRef<(HTMLButtonElement | null)[]>([]);

  const selectedSet = React.useMemo(() => new Set(value), [value]);

  const { visibleOptions, hiddenCount } = React.useMemo(() => {
    if (
      expanded ||
      !Number.isFinite(maxVisible) ||
      maxVisible >= options.length
    ) {
      return { visibleOptions: options, hiddenCount: 0 };
    }
    const base = options.slice(0, Math.max(0, maxVisible));
    const baseSet = new Set(base.map((o) => o.value));
    const pinnedSelected = options.filter(
      (o) => selectedSet.has(o.value) && !baseSet.has(o.value),
    );
    const combined = [...base, ...pinnedSelected];
    const hidden = Math.max(0, options.length - combined.length);
    return { visibleOptions: combined, hiddenCount: hidden };
  }, [expanded, maxVisible, options, selectedSet]);

  const showOverflowToggle =
    Number.isFinite(maxVisible) &&
    maxVisible < options.length &&
    (hiddenCount > 0 || expanded);

  const toggleValue = React.useCallback(
    (optionValue: string) => {
      if (multiple) {
        const nextSet = new Set(selectedSet);
        if (nextSet.has(optionValue)) nextSet.delete(optionValue);
        else nextSet.add(optionValue);
        const ordered = options
          .filter((o) => nextSet.has(o.value))
          .map((o) => o.value);
        onValueChange(ordered);
      } else {
        if (selectedSet.has(optionValue)) {
          onValueChange([]);
        } else {
          onValueChange([optionValue]);
        }
      }
    },
    [multiple, selectedSet, options, onValueChange],
  );

  const totalButtons = visibleOptions.length + (showOverflowToggle ? 1 : 0);

  const tabStop = focusedIndex === "more" ? totalButtons - 1 : Math.min(focusedIndex, totalButtons - 1);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!totalButtons || event.defaultPrevented || event.nativeEvent.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;
    let nextIndex = tabStop;

    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      nextIndex = (tabStop + 1) % totalButtons;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      nextIndex = (tabStop - 1 + totalButtons) % totalButtons;
    } else if (event.key === "Home") {
      event.preventDefault();
      nextIndex = 0;
    } else if (event.key === "End") {
      event.preventDefault();
      nextIndex = totalButtons - 1;
    } else {
      return;
    }

    event.stopPropagation();
    setFocusedIndex(nextIndex);
    buttonRefs.current[nextIndex]?.focus();
  };

  const springTransition = reduced ? instant : presets.snappy;

  return (
    <LayoutGroup id={groupId}>
      <motion.div
        layout={reduced ? false : "size"}
        role="group"
        aria-label={label}
        className={[styles.group, className ?? ""].filter(Boolean).join(" ")}
        onKeyDown={handleKeyDown}
        transition={springTransition}
      >
        <AnimatePresence initial={false} mode="popLayout">
          {visibleOptions.map((option, idx) => {
            const selected = selectedSet.has(option.value);
            const staggerDelay = reduced
              ? 0
              : Math.min(
                  Math.max(
                    0,
                    idx - (Number.isFinite(maxVisible) ? maxVisible : 0),
                  ) * 0.03,
                  0.3,
                );

            return (
              <motion.button
                key={option.value}
                ref={(el) => {
                  buttonRefs.current[idx] = el;
                }}
                type="button"
                layout={reduced ? false : "position"}
                aria-pressed={selected}
                tabIndex={tabStop === idx ? 0 : -1}
                className={styles.chip}
                data-selected={selected ? "true" : "false"}
                initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
                transition={{
                  layout: springTransition,
                  opacity: {
                    duration: timing.enter,
                    delay: staggerDelay,
                    ease: easeOut,
                  },
                  scale: {
                    duration: timing.enter,
                    delay: staggerDelay,
                    ease: easeOut,
                  },
                }}
                onFocus={() => setFocusedIndex(idx)}
                onClick={() => toggleValue(option.value)}
              >
                <span className={styles.surface} aria-hidden="true" />
                <span className={styles.body}>
                  <AnimatePresence initial={false}>
                    {selected ? (
                      <motion.span
                        className={styles.check}
                        aria-hidden="true"
                        initial={
                          reduced
                            ? { opacity: 0 }
                            : { width: 0, opacity: 0, scale: 0.5 }
                        }
                        animate={{ width: 14, opacity: 1, scale: 1 }}
                        exit={
                          reduced
                            ? { opacity: 0 }
                            : { width: 0, opacity: 0, scale: 0.5 }
                        }
                        transition={
                          reduced ? { duration: timing.fade } : springTransition
                        }
                      >
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 16 16"
                          fill="none"
                        >
                          <path
                            d="M3.5 8.5l3 3 6-6.5"
                            stroke="currentColor"
                            strokeWidth="1.9"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </motion.span>
                    ) : null}
                  </AnimatePresence>
                  <span className={styles.label}>{option.label}</span>
                </span>
              </motion.button>
            );
          })}
        </AnimatePresence>

        {showOverflowToggle ? (
          <motion.button
            ref={(el) => {
              buttonRefs.current[visibleOptions.length] = el;
            }}
            type="button"
            layout={reduced ? false : "position"}
            aria-expanded={expanded}
            tabIndex={tabStop === visibleOptions.length ? 0 : -1}
            className={[styles.chip, styles.moreChip].join(" ")}
            transition={springTransition}
            onFocus={() => setFocusedIndex("more")}
            onClick={() => setExpanded((prev) => !prev)}
          >
            <span className={styles.surface} aria-hidden="true" />
            <span className={styles.body}>
              <span className={styles.label}>
                {expanded ? "Show less" : `+${hiddenCount} more`}
              </span>
            </span>
          </motion.button>
        ) : null}
      </motion.div>
    </LayoutGroup>
  );
}
