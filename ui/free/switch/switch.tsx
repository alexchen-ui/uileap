"use client";
import * as Toggle from "@radix-ui/react-switch";
import type { ComponentProps } from "react";
import "../foundation.css";
import styles from "./switch.module.css";
export function Switch({
  label,
  className = "",
  ...settings
}: ComponentProps<typeof Toggle.Root> & { label?: string }) {
  return (
    <Toggle.Root
      {...settings}
      aria-label={settings["aria-label"] ?? label}
      className={`ms-format ${styles.toggle} ${className}`}
    >
      <span className={styles.track}>
        <Toggle.Thumb className={styles.dot} />
      </span>
      {label}
    </Toggle.Root>
  );
}
