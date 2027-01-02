"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { blur, easeOut, instant, presets, timing } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import styles from "./avatar.module.css";

export type AvatarSize = "sm" | "md" | "lg" | "xl";
export type AvatarStatus = "online" | "offline" | "busy" | "away";
export type AvatarShape = "circle" | "rounded";
export type AvatarFallbackTone = "tinted" | "neutral";

export interface AvatarProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Full name used for the accessible label and fallback initials. */
  name: string;
  /** Optional image URL. Falls back to initials when omitted or on load error. */
  src?: string;
  /** Diameter preset: sm (28px), md (36px), lg (48px), or xl (88px). Defaults to "md". */
  size?: AvatarSize;
  /** Optional presence indicator rendered at the bottom-right edge. */
  status?: AvatarStatus;
  /** Outer silhouette geometry. Defaults to "circle". */
  shape?: AvatarShape;
  /** Background style for initials fallback. Defaults to "tinted". */
  fallbackTone?: AvatarFallbackTone;
  /** Optional custom image component (e.g. next/image). */
  imageComponent?: React.ElementType;
}

const SIZE_PX: Record<AvatarSize, number> = {
  sm: 28,
  md: 36,
  lg: 48,
  xl: 88,
};

const TINT_COUNT = 5;

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const segmenter = typeof Intl.Segmenter === "function" ? new Intl.Segmenter() : null;
  const first = (word: string, count = 1) =>
    (segmenter ? Array.from(segmenter.segment(word), part => part.segment) : Array.from(word))
      .slice(0, count).join("");
  return (parts.length === 1 ? first(parts[0], 2) : first(parts[0]) + first(parts[parts.length - 1])).toUpperCase();
}

function getTintIndex(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return hash % TINT_COUNT;
}

export const Avatar = React.forwardRef<HTMLSpanElement, AvatarProps>(
  function Avatar(
    {
      name,
      src,
      size = "md",
      status,
      shape = "circle",
      fallbackTone = "tinted",
      imageComponent,
      className,
      "aria-label": ariaLabelProp,
      ...rest
    },
    ref,
  ) {
    const reduced = useReducedMotion();
    const imgRef = React.useRef<HTMLImageElement | null>(null);
    const [loadState, setLoadState] = React.useState<
      "loading" | "loaded" | "error"
    >(src ? "loading" : "error");
    const [wasCached, setWasCached] = React.useState<boolean>(false);

    React.useLayoutEffect(() => {
      if (!src) {
        setLoadState("error");
        setWasCached(false);
        return;
      }
      const node = imgRef.current;
      if (node && node.complete && node.naturalWidth > 0) {
        setWasCached(true);
        setLoadState("loaded");
        return;
      }
      setWasCached(false);
      setLoadState("loading");
    }, [src]);

    const initials = React.useMemo(() => getInitials(name), [name]);
    const tintIndex = React.useMemo(() => getTintIndex(name), [name]);
    const accessibleLabel =
      ariaLabelProp ?? (status ? `${name}, ${status}` : name);
    const px = SIZE_PX[size];

    const showImage = Boolean(src) && loadState !== "error";
    const imageReady = loadState === "loaded";
    const ImageTag = imageComponent ?? "img";

    return (
      <span
        ref={ref}
        role="img"
        aria-label={accessibleLabel}
        data-size={size}
        data-shape={shape}
        data-fallback-tone={fallbackTone}
        data-tint={fallbackTone === "tinted" ? String(tintIndex) : undefined}
        className={[styles.root, className].filter(Boolean).join(" ")}
        {...rest}
      >
        <span className={styles.frame} aria-hidden="true">
          <span className={styles.fallback}>{initials}</span>

          {showImage ? (
            <motion.span
              key={src}
              className={styles.imageLayer}
              initial={
                reduced || wasCached
                  ? { opacity: 1, filter: "blur(0px)" }
                  : { opacity: 0, filter: `blur(${blur.soft}px)` }
              }
              animate={
                imageReady
                  ? { opacity: 1, filter: "blur(0px)" }
                  : { opacity: 0, filter: `blur(${blur.soft}px)` }
              }
              transition={
                reduced || wasCached
                  ? instant
                  : { duration: timing.enter, ease: easeOut }
              }
            >
              <ImageTag
                ref={imageComponent ? undefined : imgRef}
                src={src}
                alt=""
                width={px}
                height={px}
                sizes={`${px}px`}
                loading="lazy"
                decoding="async"
                className={styles.image}
                onLoad={() => setLoadState("loaded")}
                onError={() => setLoadState("error")}
              />
            </motion.span>
          ) : null}
        </span>

        <AnimatePresence initial={false}>
          {status ? (
            <motion.span
              key="presence-dot"
              aria-hidden="true"
              data-status={status}
              className={styles.status}
              initial={
                reduced ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.4 }
              }
              animate={{ opacity: 1, scale: 1 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.4 }}
              transition={reduced ? instant : presets.snappy}
            />
          ) : null}
        </AnimatePresence>
      </span>
    );
  },
);
