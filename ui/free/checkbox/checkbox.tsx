"use client";
import * as Check from "@radix-ui/react-checkbox";
import { useId, type ComponentProps } from "react";
import "../foundation.css";
import styles from "./checkbox.module.css";
export function Checkbox({
  label,
  description,
  id,
  className = "",
  ...input
}: ComponentProps<typeof Check.Root> & {
  label?: string;
  description?: string;
}) {
  const uid = useId(),
    field = id ?? uid;
  return (
    <div className={"ms-format " + styles.row}>
      <Check.Root
        {...input}
        id={field}
        aria-describedby={
          [input["aria-describedby"], description && uid + "-help"].filter(Boolean).join(" ") || undefined
        }
        className={styles.target + " " + className}
      >
        <span className={styles.box}>
          <Check.Indicator className={styles.mark}>
            <svg
              viewBox="0 0 16 16"
              width="16"
              height="16"
              aria-hidden
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
            >
              <path pathLength="1" d="M3 8l3 3 7-7" />
              <path d="M4 8h8" />
            </svg>
          </Check.Indicator>
        </span>
      </Check.Root>
      <div>
        {label && <label htmlFor={field}>{label}</label>}
        {description && <div id={uid + "-help"}>{description}</div>}
      </div>
    </div>
  );
}
