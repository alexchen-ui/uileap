"use client";

import {
  Fragment,
  useMemo,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "../../use-reduced-motion";
import { blur, easeOut, presets, timing } from "../../motion";
import "../foundation.css";
import styles from "./breadcrumb.module.css";

export interface BreadcrumbItem {
  /** Optional stable key; falls back to label + index. */
  id?: string;
  /** Visible segment text. */
  label: string;
  /** Renders as an anchor link when provided (except on the current page). */
  href?: string;
  /** Click handler; renders as a button when href is omitted. */
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  /** Optional leading icon rendered beside the label. */
  icon?: ReactNode;
}

export type BreadcrumbSeparator = "chevron" | "slash" | "dot" | ReactNode;

export interface BreadcrumbProps {
  /** Ordered path from root to the current page. */
  items: readonly BreadcrumbItem[];
  /** Accessible name for the <nav> landmark. Defaults to "Breadcrumb". */
  ariaLabel?: string;
  /** Visual divider between segments. Defaults to "chevron". */
  separator?: BreadcrumbSeparator;
  /** Text and spacing scale. Defaults to "md". */
  size?: "sm" | "md";
  /** Optional threshold above which middle ancestors collapse into an expandable ellipsis. */
  maxItems?: number;
  /** Optional extra className on the <nav> root. */
  className?: string;
}

const INSTANT_TRANSITION = { duration: 0 };

function DefaultChevron() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={styles.sepIcon}
    >
      <path
        d="M6 3.5L10.5 8L6 12.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function renderSeparator(separator: BreadcrumbSeparator) {
  if (separator === "chevron") return <DefaultChevron />;
  if (separator === "slash") return <span className={styles.sepGlyph}>/</span>;
  if (separator === "dot")
    return <span className={styles.sepGlyph}>&bull;</span>;
  return separator;
}

export function Breadcrumb({
  items,
  ariaLabel = "Breadcrumb",
  separator = "chevron",
  size = "md",
  maxItems,
  className,
}: BreadcrumbProps) {
  const reduced = useReducedMotion();
  const [expanded, setExpanded] = useState(false);
  const nav = useRef<HTMLElement>(null);
  const focusNew = useRef(false);
  const path = JSON.stringify(items.map((item) => item.id ?? [item.href, item.label]));
  useLayoutEffect(() => {
    setExpanded(false);
  }, [path, maxItems]);
  useLayoutEffect(() => {
    if (!expanded || !focusNew.current) return;
    focusNew.current = false;
    nav.current?.querySelector<HTMLElement>("[data-revealed]")?.focus({ preventScroll: true });
  }, [expanded]);

  const shouldCollapse =
    typeof maxItems === "number" &&
    maxItems >= 2 &&
    items.length > maxItems &&
    !expanded;

  const visibleEntries = useMemo(() => {
    const keyed = items.map((item, idx) => ({
      kind: "item" as const,
      key: item.id ?? `${item.label}-${idx}`,
      item,
      isLast: idx === items.length - 1,
    }));

    if (!shouldCollapse || !maxItems) {
      return keyed;
    }

    const tailCount = Math.max(1, maxItems - 1);
    const head = keyed.slice(0, 1);
    const hiddenCount = keyed.length - 1 - tailCount;
    const tail = keyed.slice(keyed.length - tailCount);

    return [
      ...head,
      {
        kind: "ellipsis" as const,
        key: "__uileap-breadcrumb-ellipsis__",
        hiddenCount,
      },
      ...tail,
    ];
  }, [items, maxItems, shouldCollapse]);

  const enterTransition = reduced
    ? INSTANT_TRANSITION
    : { duration: timing.enter + 0.04, ease: easeOut };

  const exitTransition = reduced
    ? INSTANT_TRANSITION
    : { duration: timing.exit, ease: easeOut };

  const layoutTransition = reduced ? INSTANT_TRANSITION : presets.smooth;

  const rootClassName = [
    styles.nav,
    size === "sm" ? styles.sizeSm : styles.sizeMd,
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <nav ref={nav} aria-label={ariaLabel} className={rootClassName}>
      <ol className={styles.list}>
        <AnimatePresence initial={false} mode="popLayout">
          {visibleEntries.map((entry, idx) => {
            const showSep = idx > 0;

            return (
              <motion.li
                key={entry.key}
                layout={reduced ? false : "position"}
                initial={
                  reduced
                    ? false
                    : {
                        opacity: 0,
                        x: -8,
                        filter: `blur(${blur.soft}px)`,
                      }
                }
                animate={{
                  opacity: 1,
                  x: 0,
                  filter: "blur(0px)",
                }}
                exit={
                  reduced
                    ? undefined
                    : {
                        opacity: 0,
                        x: -6,
                        filter: "blur(3px)",
                        transition: exitTransition,
                      }
                }
                transition={{
                  layout: layoutTransition,
                  opacity: enterTransition,
                  x: enterTransition,
                  filter: enterTransition,
                }}
                className={styles.item}
              >
                {showSep && (
                  <span className={styles.separator} aria-hidden="true">
                    {renderSeparator(separator)}
                  </span>
                )}

                {entry.kind === "ellipsis" ? (
                  <button
                    type="button"
                    className={styles.ellipsisBtn}
                    aria-label={`Show ${entry.hiddenCount} hidden path segment${entry.hiddenCount === 1 ? "" : "s"}`}
                    onClick={(e) => {
                      focusNew.current = e.detail === 0;
                      setExpanded(true);
                    }}
                  >
                    <span aria-hidden="true">&hellip;</span>
                  </button>
                ) : entry.isLast ? (
                  <span aria-current="page" className={styles.current}>
                    {entry.item.icon && (
                      <span className={styles.itemIcon} aria-hidden="true">
                        {entry.item.icon}
                      </span>
                    )}
                    <span>{entry.item.label}</span>
                  </span>
                ) : entry.item.href ? (
                  <a
                    href={entry.item.href}
                    onClick={entry.item.onClick}
                    data-revealed={expanded && idx > 0 ? "" : undefined}
                    className={styles.link}
                  >
                    {entry.item.icon && (
                      <span className={styles.itemIcon} aria-hidden="true">
                        {entry.item.icon}
                      </span>
                    )}
                    <span>{entry.item.label}</span>
                  </a>
                ) : entry.item.onClick ? (
                  <button
                    type="button"
                    onClick={entry.item.onClick}
                    data-revealed={expanded && idx > 0 ? "" : undefined}
                    className={styles.link}
                  >
                    {entry.item.icon && (
                      <span className={styles.itemIcon} aria-hidden="true">
                        {entry.item.icon}
                      </span>
                    )}
                    <span>{entry.item.label}</span>
                  </button>
                ) : (
                  <Fragment>
                    <span className={styles.staticAncestor}>
                      {entry.item.icon && (
                        <span className={styles.itemIcon} aria-hidden="true">
                          {entry.item.icon}
                        </span>
                      )}
                      <span>{entry.item.label}</span>
                    </span>
                  </Fragment>
                )}
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ol>
    </nav>
  );
}
