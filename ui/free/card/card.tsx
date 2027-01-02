"use client";
import * as motionBase from "../../motion";

import * as React from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useReducedMotion } from "../../use-reduced-motion";
import { easeOut, instant, presets, timing } from "../../motion";
import "../foundation.css";
import styles from "./card.module.css";

export type CardMediaAspect = "3/2" | "16/9" | "4/3";

export interface CardProps extends Omit<
  React.HTMLAttributes<HTMLElement>,
  "title"
> {
  /** Primary heading displayed in the card header. Becomes the Quick Look trigger when `details` is provided. */
  title: React.ReactNode;
  /** Secondary summary line beneath the title. */
  description?: React.ReactNode;
  /** Edge-to-edge top media slot (typically an `<img>` or `<picture>`). */
  media?: React.ReactNode;
  /** Interactive trailing action rendered in the footer (remains independently focusable). */
  action?: React.ReactNode;
  /** Leading avatar rendered beside `meta` and `status` in the footer. */
  avatar?: React.ReactNode;
  /** Primary byline or author label in the footer. */
  meta?: React.ReactNode;
  /** Live status line in the footer; rolls word-by-word inside `role="status"` when updated. */
  status?: string;
  /** Expanded content revealed inside the Quick Look dialog when the title is activated. */
  details?: React.ReactNode;
  /** Controlled open state for the Quick Look dialog. */
  open?: boolean;
  /** Initial uncontrolled open state for the Quick Look dialog. Defaults to `false`. */
  defaultOpen?: boolean;
  /** Callback fired when the Quick Look dialog requests an open/close change. */
  onOpenChange?: (open: boolean) => void;
  /** Optional UILeap surface elevation enhancement. Defaults to `false`. */
  elevated?: boolean;
  /** Optional UILeap media aspect ratio preset. Defaults to `"3/2"`. */
  mediaAspect?: CardMediaAspect;
  /** Optional body content rendered between description and footer. */
  children?: React.ReactNode;
}

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

interface RollingStatusProps {
  text: string;
  reduced: boolean;
}

function RollingStatus({ text, reduced }: RollingStatusProps) {
  const words = React.useMemo(
    () => text.trim().split(/\s+/).filter(Boolean),
    [text],
  );

  return (
    <div
      className={styles.status}
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={text}
          className={styles.statusLine}
          initial={reduced ? { opacity: 0 } : undefined}
          animate={reduced ? { opacity: 1 } : undefined}
          exit={reduced ? { opacity: 0 } : undefined}
          transition={reduced ? { duration: timing.fade } : undefined}
        >
          {words.map((word, index) => (
            <span key={`${index}-${word}`} className={styles.statusWordMask}>
              <motion.span
                className={styles.statusWord}
                initial={reduced ? false : { y: "100%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                exit={reduced ? undefined : { y: "-100%", opacity: 0 }}
                transition={
                  reduced
                    ? instant
                    : {
                        duration: timing.enter,
                        delay: Math.min(index * 0.028, 0.14),
                        ease: easeOut,
                      }
                }
              >
                {word}
              </motion.span>
            </span>
          ))}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

export const Card = React.forwardRef<HTMLElement, CardProps>(function Card(
  {
    title,
    description,
    media,
    action,
    avatar,
    meta,
    status,
    details,
    open: controlledOpen,
    defaultOpen = false,
    onOpenChange,
    elevated = false,
    mediaAspect = "3/2",
    children,
    className,
    ...rest
  },
  forwardedRef,
) {
  const reduced = useReducedMotion();
  const instanceId = React.useId();
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const [mounted, setMounted] = React.useState(false);

  const isControlled = controlledOpen !== undefined;
  const isOpen =
    Boolean(details) && (isControlled ? controlledOpen : uncontrolledOpen);

  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const dialogRef = React.useRef<HTMLDivElement | null>(null);
  const closeButtonRef = React.useRef<HTMLButtonElement | null>(null);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!details && next) return;
      if (!isControlled) {
        setUncontrolledOpen(next);
      }
      onOpenChange?.(next);
    },
    [details, isControlled, onOpenChange],
  );

  const handleClose = () => setOpen(false);
  const closeRef = React.useRef(handleClose);
  closeRef.current = handleClose;

  React.useEffect(() => {
    if (!isOpen || !mounted) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusFrame = requestAnimationFrame(() => {
      closeButtonRef.current?.focus({ preventScroll: true });
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing ||
          !dialogRef.current?.contains(document.activeElement)) return;
      if (event.key === "Escape") {
        event.preventDefault();
        closeRef.current();
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      triggerRef.current?.focus({ preventScroll: true });
    };
  }, [isOpen, mounted]);

  const titleId = `${instanceId}-title`;
  const descriptionId = `${instanceId}-description`;
  const hasFooter = Boolean(avatar || meta || status || action);
  const hasQuickLook = Boolean(details);

  const aspectClass =
    mediaAspect === "16/9"
      ? styles.mediaWide
      : mediaAspect === "4/3"
        ? styles.mediaFourThree
        : styles.mediaDefault;

  const springTransition = reduced ? instant : presets.morph;

  const renderFooter = (inDialog: boolean) => {
    if (!hasFooter) return null;
    return (
      <motion.footer
        className={styles.footer}
        layout={reduced ? false : "position"}
        layoutId={
          reduced
            ? undefined
            : `${instanceId}-footer-${inDialog ? "shared" : "shared"}`
        }
        transition={springTransition}
      >
        <div className={styles.byline}>
          {avatar ? <div className={styles.avatar}>{avatar}</div> : null}
          {meta || status ? (
            <div className={styles.metaGroup}>
              {meta ? <div className={styles.meta}>{meta}</div> : null}
              {status ? (
                <RollingStatus text={status} reduced={reduced} />
              ) : null}
            </div>
          ) : null}
        </div>
        {action ? <div className={styles.action}>{action}</div> : null}
      </motion.footer>
    );
  };

  return (
    <LayoutGroup id={instanceId}>
      <article
        ref={forwardedRef}
        className={[
          styles.root,
          elevated ? styles.elevated : "",
          isOpen ? styles.placeholderHidden : "",
          className ?? "",
        ]
          .filter(Boolean)
          .join(" ")}
        data-quick-look={hasQuickLook ? "true" : "false"}
        data-open={isOpen ? "true" : "false"}
        {...rest}
      >
        <motion.div
          className={styles.surface}
          layoutId={reduced ? undefined : `${instanceId}-surface`}
          transition={springTransition}
        >
          {media ? (
            <motion.div
              className={[styles.media, aspectClass].join(" ")}
              layoutId={reduced ? undefined : `${instanceId}-media`}
              transition={springTransition}
            >
              <div className={styles.mediaInner}>{media}</div>
            </motion.div>
          ) : null}

          <div className={styles.body}>
            <motion.div
              className={styles.header}
              layout={reduced ? false : "position"}
              layoutId={reduced ? undefined : `${instanceId}-header`}
              transition={springTransition}
            >
              <h3 id={titleId} className={styles.title}>
                {hasQuickLook ? (
                  <button
                    ref={triggerRef}
                    type="button"
                    className={styles.titleTrigger}
                    aria-haspopup="dialog"
                    aria-expanded={isOpen}
                    onClick={() => setOpen(true)}
                  >
                    <span className={styles.titleText}>{title}</span>
                  </button>
                ) : (
                  <span className={styles.titleText}>{title}</span>
                )}
              </h3>
              {description ? (
                <p id={descriptionId} className={styles.description}>
                  {description}
                </p>
              ) : null}
            </motion.div>

            {children ? <div className={styles.extra}>{children}</div> : null}

            {renderFooter(false)}
          </div>
        </motion.div>
      </article>

      {mounted && hasQuickLook
        ? createPortal(
            <AnimatePresence>
              {isOpen ? (
                <div className={styles.portal}>
                  <motion.div
                    className={styles.backdrop}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={
                      reduced
                        ? { duration: timing.fade }
                        : { duration: timing.enter, ease: easeOut }
                    }
                    onClick={handleClose}
                    aria-hidden="true"
                  />

                  <div className={styles.dialogPositioner}>
                    <motion.div
                      ref={dialogRef}
                      role="dialog"
                      aria-modal="true"
                      aria-labelledby={`${titleId}-dialog`}
                      aria-describedby={
                        description ? `${descriptionId}-dialog` : undefined
                      }
                      className={styles.dialog}
                      layoutId={reduced ? undefined : `${instanceId}-surface`}
                      initial={reduced ? { opacity: 0 } : undefined}
                      animate={reduced ? { opacity: 1 } : undefined}
                      exit={reduced ? { opacity: 0 } : undefined}
                      transition={
                        reduced ? { duration: timing.fade } : springTransition
                      }
                    >
                      <button
                        ref={closeButtonRef}
                        type="button"
                        className={styles.closeButton}
                        onClick={handleClose}
                        aria-label="Close Quick Look"
                      >
                        <svg
                          width="15"
                          height="15"
                          viewBox="0 0 16 16"
                          fill="none"
                          aria-hidden="true"
                        >
                          <path
                            d="M4 4l8 8M12 4l-8 8"
                            stroke="currentColor"
                            strokeWidth="1.75"
                            strokeLinecap="round"
                          />
                        </svg>
                      </button>

                      {media ? (
                        <motion.div
                          className={[
                            styles.media,
                            styles.dialogMedia,
                            aspectClass,
                          ].join(" ")}
                          layoutId={reduced ? undefined : `${instanceId}-media`}
                          transition={springTransition}
                        >
                          <div className={styles.mediaInner}>{media}</div>
                        </motion.div>
                      ) : null}

                      <div className={styles.dialogBody}>
                        <motion.div
                          className={styles.header}
                          layout={reduced ? false : "position"}
                          layoutId={
                            reduced ? undefined : `${instanceId}-header`
                          }
                          transition={springTransition}
                        >
                          <h3
                            id={`${titleId}-dialog`}
                            className={[styles.title, styles.dialogTitle].join(
                              " ",
                            )}
                          >
                            {title}
                          </h3>
                          {description ? (
                            <p
                              id={`${descriptionId}-dialog`}
                              className={styles.description}
                            >
                              {description}
                            </p>
                          ) : null}
                        </motion.div>

                        {children ? (
                          <div className={styles.extra}>{children}</div>
                        ) : null}

                        {renderFooter(true)}

                        <motion.div
                          className={styles.details}
                          initial={
                            reduced ? { opacity: 0 } : { opacity: 0, y: 8 }
                          }
                          animate={{ opacity: 1, y: 0 }}
                          exit={reduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
                          transition={
                            reduced
                              ? { duration: timing.fade }
                              : {
                                  duration: timing.enter,
                                  delay: motionBase.timing.stagger,
                                  ease: easeOut,
                                }
                          }
                        >
                          {details}
                        </motion.div>
                      </div>
                    </motion.div>
                  </div>
                </div>
              ) : null}
            </AnimatePresence>,
            document.body,
          )
        : null}
    </LayoutGroup>
  );
});
