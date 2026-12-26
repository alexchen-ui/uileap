"use client";
import * as Disclosure from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";
import { motion } from "motion/react";
import { useState, type ReactNode } from "react";
import { useReducedMotion } from "../../use-reduced-motion";
import { durations, presets } from "../../motion";
import "../foundation.css";
import styles from "./accordion.module.css";
export type AccordionItem = { title: string; content: ReactNode };
export function Accordion({
  items,
  defaultOpen = 0,
  value,
  onValueChange,
  size = "md",
}: {
  items: AccordionItem[];
  defaultOpen?: number;
  value?: number | null;
  onValueChange?: (index: number | null) => void;
  size?: "md" | "lg";
}) {
  const [local, select] = useState(String(defaultOpen));
  const selection =
    value === undefined ? local : value === null ? "" : String(value);
  const reduced = useReducedMotion();
  return (
    <Disclosure.Root
      className={"ms-format " + styles.stack}
      data-size={size}
      value={selection}
      onValueChange={(key) => {
        if (value === undefined) select(key);
        onValueChange?.(key === "" ? null : Number(key));
      }}
      type="single"
      collapsible
    >
      {items.map(({ title, content }, index) => {
        const key = String(index),
          shown = key === selection;
        return (
          <Disclosure.Item key={key} value={key} className={styles.row}>
            <Disclosure.Header className={styles.heading}>
              <Disclosure.Trigger className={styles.prompt}>
                {title}
                <ChevronDown aria-hidden size={18} />
              </Disclosure.Trigger>
            </Disclosure.Header>
            <Disclosure.Content asChild forceMount>
              <motion.div
                initial={false}
                aria-hidden={!shown}
                inert={!shown}
                className={styles.clip}
                animate={{ height: shown ? "auto" : 0, opacity: shown ? 1 : 0 }}
                transition={
                  reduced
                    ? { duration: 0 }
                    : {
                        ...presets.smooth,
                        opacity: { duration: durations.fast },
                      }
                }
              >
                <motion.div
                  className={styles.answer}
                  initial={false}
                  animate={{
                    y: shown || reduced ? 0 : 6,
                    filter: shown || reduced ? "none" : "blur(2px)",
                  }}
                  transition={{ duration: reduced ? 0 : durations.standard }}
                >
                  {content}
                </motion.div>
              </motion.div>
            </Disclosure.Content>
          </Disclosure.Item>
        );
      })}
    </Disclosure.Root>
  );
}
