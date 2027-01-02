"use client";
import * as motionBase from "../../motion";

import * as React from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useTransform,
  type PanInfo,
} from "motion/react";
import { useReducedMotion } from "../../use-reduced-motion";
import { easeOut, instant, presets, timing } from "../../motion";
import "../foundation.css";
import styles from "./card-stack.module.css";

export type CardStackDecision = "left" | "right";

export interface CardStackLabels {
  left: string;
  right: string;
}

export interface CardStackProps<T> {
  /** Cards in order from top to bottom. */
  items: T[];
  /** Stable unique key extractor per item. */
  getKey: (item: T) => string;
  /** Short accessible name for labels and announcements (e.g. "Lisbon"). */
  getLabel: (item: T) => string;
  /** Render function for each card's inner content. */
  renderCard: (item: T) => React.ReactNode;
  /** Called when a card is swiped or decided via button or keyboard. */
  onDecide?: (item: T, decision: CardStackDecision) => void;
  /** Called when the most recent decision is undone. */
  onUndo?: (item: T, decision: CardStackDecision) => void;
  /** Called when the deck is reset and all cards return. */
  onReset?: () => void;
  /** Button and drag stamp labels. Defaults to `{ left: "Pass", right: "Keep" }`. */
  labels?: CardStackLabels;
  /** Past-tense outcome words for screen reader announcements (e.g. `{ left: "skipped", right: "shortlisted" }`). */
  outcomes?: CardStackLabels;
  /** Accessible name for the stack region. Defaults to `"Cards"`. */
  label?: string;
  /** Custom empty-state renderer once all cards are decided. Defaults to a Start over button. */
  renderEmpty?: (reset: () => void) => React.ReactNode;
  /** Optional UILeap horizontal swipe commit threshold in pixels. Defaults to `90`. */
  swipeThreshold?: number;
  /** Optional UILeap compact progress counter badge. Defaults to `false`. */
  showProgress?: boolean;
  /** Optional root class name. */
  className?: string;
}

interface HistoryEntry<T> {
  item: T;
  decision: CardStackDecision;
}

const VISIBLE_SLOTS = 4;
const THROW_DISTANCE = 440;
const VELOCITY_THRESHOLD = 460;

interface StackCardProps<T> {
  item: T;
  depth: number;
  isTop: boolean;
  indexInDeck: number;
  total: number;
  itemLabel: string;
  labels: CardStackLabels;
  swipeThreshold: number;
  reduced: boolean;
  exitDirection: CardStackDecision | null;
  undoDirection: CardStackDecision | null;
  onCommit: (direction: CardStackDecision) => void;
  renderCard: (item: T) => React.ReactNode;
}

function StackCard<T>({
  item,
  depth,
  isTop,
  indexInDeck,
  total,
  itemLabel,
  labels,
  swipeThreshold,
  reduced,
  exitDirection,
  undoDirection,
  onCommit,
  renderCard,
}: StackCardProps<T>) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 0, 220], [-14, 0, 14]);
  const rightStampOpacity = useTransform(x, [18, swipeThreshold], [0, 1]);
  const leftStampOpacity = useTransform(x, [-swipeThreshold, -18], [1, 0]);

  const yOffset = depth * 12;
  const scale = Math.max(0.85, 1 - depth * 0.05);
  const slotOpacity = depth >= VISIBLE_SLOTS - 1 ? 0 : 1;
  const shadeOpacity = depth === 0 ? 0 : depth === 1 ? 0.5 : 1;
  const zIndex = VISIBLE_SLOTS - depth;

  const initialProps = undoDirection
    ? reduced
      ? { opacity: 0, x: 0, y: 0, scale: 1, rotate: 0 }
      : {
          opacity: 0,
          x: undoDirection === "right" ? THROW_DISTANCE : -THROW_DISTANCE,
          y: -16,
          scale: 0.98,
          rotate: undoDirection === "right" ? 14 : -14,
        }
    : {
        opacity: slotOpacity,
        y: yOffset,
        scale,
        rotate: 0,
      };

  const exitProps = reduced
    ? {
        opacity: 0,
        transition: { duration: timing.fade, ease: easeOut },
      }
    : {
        x: exitDirection === "left" ? -THROW_DISTANCE : THROW_DISTANCE,
        y: -14,
        rotate: exitDirection === "left" ? -15 : 15,
        opacity: 0,
        transition: {
          duration: motionBase.durations.considered,
          ease: easeOut,
        },
      };

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
  ) => {
    if (!isTop || _event.type.endsWith("cancel")) return;
    const offset = info.offset.x;
    const velocity = info.velocity.x;
    if (offset > swipeThreshold || velocity > VELOCITY_THRESHOLD) {
      onCommit("right");
    } else if (offset < -swipeThreshold || velocity < -VELOCITY_THRESHOLD) {
      onCommit("left");
    }
  };

  return (
    <motion.div
      className={styles.card}
      data-top={isTop ? "true" : undefined}
      aria-label={
        isTop ? `${itemLabel}, ${indexInDeck + 1} of ${total}` : undefined
      }
      aria-hidden={!isTop}
      style={{
        zIndex,
        x: isTop ? x : 0,
        rotate: isTop && !reduced ? rotate : 0,
      }}
      initial={initialProps}
      animate={{
        opacity: slotOpacity,
        x: 0,
        y: yOffset,
        scale,
        rotate: 0,
      }}
      exit={exitProps}
      transition={reduced ? instant : presets.responsive}
      drag={isTop ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.85}
      onDragEnd={handleDragEnd}
    >
      <div className={styles.face}>
        {renderCard(item)}

        {isTop ? (
          <>
            <motion.div
              className={[styles.stamp, styles.stampRight].join(" ")}
              style={{
                opacity:
                  exitDirection === "right" || undoDirection === "right"
                    ? 1
                    : rightStampOpacity,
              }}
              aria-hidden="true"
            >
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
                <path
                  d="M3.5 8.5l3 3 6-6.5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>{labels.right}</span>
            </motion.div>
            <motion.div
              className={[styles.stamp, styles.stampLeft].join(" ")}
              style={{
                opacity:
                  exitDirection === "left" || undoDirection === "left"
                    ? 1
                    : leftStampOpacity,
              }}
              aria-hidden="true"
            >
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
                <path
                  d="M4.5 4.5l7 7M11.5 4.5l-7 7"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              <span>{labels.left}</span>
            </motion.div>
          </>
        ) : null}

        <div
          className={styles.shade}
          style={{ opacity: shadeOpacity }}
          aria-hidden="true"
        />
      </div>
    </motion.div>
  );
}

export function CardStack<T>({
  items,
  getKey,
  getLabel,
  renderCard,
  onDecide,
  onUndo,
  onReset,
  labels = { left: "Pass", right: "Keep" },
  outcomes,
  label = "Cards",
  renderEmpty,
  swipeThreshold = 90,
  showProgress = false,
  className,
}: CardStackProps<T>) {
  const reduced = useReducedMotion();
  const [cursor, setCursor] = React.useState(0);
  const [history, setHistory] = React.useState<HistoryEntry<T>[]>([]);
  const [exitDirections, setExitDirections] = React.useState<
    Record<string, CardStackDecision>
  >({});
  const [undoEntry, setUndoEntry] = React.useState<{
    key: string;
    direction: CardStackDecision;
  } | null>(null);
  const [announcement, setAnnouncement] = React.useState("");

  const remaining = items.slice(cursor);
  const visible = remaining.slice(0, VISIBLE_SLOTS);
  const topItem = remaining[0];

  const decide = React.useCallback(
    (direction: CardStackDecision) => {
      if (!topItem) return;
      const key = getKey(topItem);
      const name = getLabel(topItem);

      setUndoEntry(null);
      setExitDirections((prev) => ({ ...prev, [key]: direction }));
      setHistory((prev) => [...prev, { item: topItem, decision: direction }]);
      setCursor((prev) => prev + 1);

      const outcomeWord =
        outcomes?.[direction] ??
        (direction === "right"
          ? labels.right.toLowerCase()
          : labels.left.toLowerCase());
      const leftCount = Math.max(0, items.length - (cursor + 1));
      setAnnouncement(
        leftCount > 0
          ? `${name} ${outcomeWord}. ${leftCount} remaining.`
          : `${name} ${outcomeWord}. All cards reviewed.`,
      );
      onDecide?.(topItem, direction);
    },
    [
      topItem,
      getKey,
      getLabel,
      outcomes,
      labels,
      items.length,
      cursor,
      onDecide,
    ],
  );

  const undo = React.useCallback(() => {
    if (history.length === 0) return;
    const last = history[history.length - 1];
    const key = getKey(last.item);
    const name = getLabel(last.item);

    setUndoEntry({ key, direction: last.decision });
    setHistory((prev) => prev.slice(0, -1));
    setCursor((prev) => Math.max(0, prev - 1));
    setAnnouncement(`${name} restored.`);
    onUndo?.(last.item, last.decision);
  }, [history, getKey, getLabel, onUndo]);

  const reset = React.useCallback(() => {
    setUndoEntry(null);
    setExitDirections({});
    setHistory([]);
    setCursor(0);
    setAnnouncement(`Deck reset. ${items.length} cards.`);
    onReset?.();
  }, [items.length, onReset]);

  const handleKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.defaultPrevented || event.nativeEvent.isComposing || event.repeat ||
          (event.target as Element).closest("input,textarea,select,[contenteditable]")) return;
      if ((event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) &&
          !(event.key.toLowerCase() === "z" && (event.metaKey || event.ctrlKey) && !event.shiftKey && !event.altKey)) return;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        decide("left");
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        decide("right");
      } else if (
        event.key === "Backspace" ||
        ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "z")
      ) {
        if (history.length > 0) {
          event.preventDefault();
          undo();
        }
      }
    },
    [decide, undo, history.length],
  );

  return (
    <div className={[styles.root, className ?? ""].filter(Boolean).join(" ")}>
      {showProgress && remaining.length > 0 ? (
        <div className={styles.progress} aria-hidden="true">
          {cursor + 1} / {items.length}
        </div>
      ) : null}

      <div
        className={styles.stage}
        role="group"
        aria-roledescription="card stack"
        aria-label={label}
        tabIndex={0}
        onKeyDown={handleKeyDown}
      >
        <span className={styles.srOnly}>
          Swipe left for {labels.left}, swipe right for {labels.right}, or use
          ArrowLeft, ArrowRight, and Backspace to undo.
        </span>

        <AnimatePresence initial={false}>
          {visible.map((item, depth) => {
            const key = getKey(item);
            return (
              <StackCard
                key={key}
                item={item}
                depth={depth}
                isTop={depth === 0}
                indexInDeck={cursor + depth}
                total={items.length}
                itemLabel={getLabel(item)}
                labels={labels}
                swipeThreshold={swipeThreshold}
                reduced={reduced}
                exitDirection={exitDirections[key] ?? null}
                undoDirection={
                  undoEntry?.key === key ? undoEntry.direction : null
                }
                onCommit={decide}
                renderCard={renderCard}
              />
            );
          })}
        </AnimatePresence>

        {remaining.length === 0 ? (
          <div className={styles.empty}>
            {renderEmpty ? (
              renderEmpty(reset)
            ) : (
              <div className={styles.emptyDefault}>
                <p className={styles.emptyTitle}>All cards reviewed</p>
                <button
                  type="button"
                  className={styles.resetButton}
                  onClick={reset}
                >
                  Start over
                </button>
              </div>
            )}
          </div>
        ) : null}
      </div>

      <div className={styles.controls}>
        <button
          type="button"
          className={[styles.button, styles.buttonSecondary].join(" ")}
          onClick={() => decide("left")}
          disabled={!topItem}
        >
          {labels.left}
        </button>

        <button
          type="button"
          className={[styles.button, styles.buttonGhost].join(" ")}
          onClick={undo}
          disabled={history.length === 0}
          aria-label="Undo last decision"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M3.5 6.5h6a3.5 3.5 0 1 1 0 7H7"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M6 4L3.5 6.5 6 9"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className={styles.undoLabel}>Undo</span>
        </button>

        <button
          type="button"
          className={[styles.button, styles.buttonPrimary].join(" ")}
          onClick={() => decide("right")}
          disabled={!topItem}
        >
          {labels.right}
        </button>
      </div>

      <div
        className={styles.srOnly}
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {announcement}
      </div>
    </div>
  );
}
