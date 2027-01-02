"use client";
import {useId, type ComponentProps} from "react";
import {LayoutGroup} from "motion/react";
import {pressScale, presets as pressPresets, instant as pressInstant} from "../../motion";
import {useReducedMotion as useMotionPreference} from "../../use-reduced-motion";
import "../foundation.css";
import "./storage-cleanup.css";
import { useState } from "react";
import { motion, MotionConfig } from "motion/react";
import { Check, Undo2, FileArchive, Copy, Film } from "lucide-react";
import { presets } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";

const files = [
  ["Video exports", 18, Film],
  ["Duplicate files", 9, Copy],
  ["Old archives", 6, FileArchive],
] as const;
function Button({type="button", ...props}: ComponentProps<typeof motion.button>) {
  const reduced = useMotionPreference();
  return <motion.button type={type} {...props} whileTap={reduced || props.disabled ? undefined : {scale:pressScale}}
    transition={reduced ? pressInstant : pressPresets.snappy}/>;
}

export type StorageCleanupProps = {
  initialSelection?: [boolean, boolean, boolean];
  onPreview?: (gb: number) => void;
};

export function StorageCleanup(props: StorageCleanupProps) {
  const id=useId();
  const [chosen, pick] = useState<boolean[]>(() => props.initialSelection?.slice() ?? [false, true, true]),
    [cleaned, apply] = useState(false),
    reduced = useReducedMotion();
  const size = files.reduce((sum, [, n], i) => (chosen[i] ? sum + n : sum), 0);
  const used = 86 - (cleaned ? size : 0);
  return (
    <MotionConfig reducedMotion="user"><LayoutGroup id={id}><div className="ul-storage-cleanup"><div data-ul-draft="metric">
    <div
      className="ul-storage-cleanup-uld-shell"
      role="group"
      aria-label="Storage cleanup simulation"
    >
      <div className="ul-storage-cleanup-amount" role="status">
        {used} <small>of 100 GB used</small>
      </div>
      <div className="ul-storage-cleanup-bars" aria-hidden>
        {Array.from({ length: 100 }, (_, i) => {
          const selected = i >= 86 - size && i < used;
          return (
            <motion.i
              key={i}
              initial={false}
              className={i >= used ? "" : selected ? "ul-storage-cleanup-pending" : "ul-storage-cleanup-solid"}
              animate={{ height: i >= used ? 14 : selected ? 25 : 36 }}
              transition={
                reduced
                  ? { duration: 0 }
                  : { ...presets.snappy, delay: i * 0.001 }
              }
            />
          );
        })}
      </div>
      <div>
        {files.map(([label, n, Icon], i) => (
          <Button
            key={label}
            className="ul-storage-cleanup-file"
            disabled={cleaned}
            aria-pressed={chosen[i]}
            aria-label={label + ", " + n + " GB"}
            onClick={() => pick(chosen.map((v, j) => (i === j ? !v : v)))}
          >
            <Icon />
            <span>{label}</span>
            <small>{n} GB</small>
            <i>{chosen[i] && <Check />}</i>
          </Button>
        ))}
      </div>
      <Button
        className="ul-storage-cleanup-primary"
        disabled={!size}
        onClick={() => {apply(!cleaned);props.onPreview?.(cleaned ? 0 : size)}}
      >
        {cleaned ? (
          <>
            <Undo2 />
            Undo cleanup
          </>
        ) : size ? (
          "Free up " + size + " GB"
        ) : (
          "Select files"
        )}
      </Button>
    </div>
</div></div></LayoutGroup></MotionConfig>
  );
}
