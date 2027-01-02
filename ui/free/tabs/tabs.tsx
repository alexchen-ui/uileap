"use client";
import * as Nav from "@radix-ui/react-tabs";
import { LayoutGroup, motion } from "motion/react";
import {
  createContext,
  useContext,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
} from "react";
import { useReducedMotion } from "../../use-reduced-motion";
import { durations, presets } from "../../motion";
import "../foundation.css";
import styles from "./tabs.module.css";
const Active = createContext({ key: "", direction: 1 });
export function Tabs({
  value,
  defaultValue = "",
  onValueChange,
  children,
  className = "",
  ...props
}: ComponentProps<typeof Nav.Root>) {
  const [local, update] = useState(defaultValue);
  const key = value ?? local;
  const root = useRef<HTMLDivElement>(null);
  const id = useId();
  const previous = useRef({ key, order: [] as string[] });
  const { key: from, order } = previous.current;
  const direction = order.indexOf(key) < order.indexOf(from) ? -1 : 1;
  useLayoutEffect(() => {
    const list = root.current?.querySelector('[role="tablist"]');
    previous.current = {
      key,
      order: Array.from(list?.querySelectorAll<HTMLElement>('[role="tab"]') ?? [],
        (button) => button.dataset.key ?? ""),
    };
  });
  function change(next: string) {
    update(next);
    onValueChange?.(next);
  }
  return (
    <Active.Provider value={{ key, direction }}>
      <LayoutGroup id={id}>
        <Nav.Root
          {...props}
          ref={root}
          value={key}
          onValueChange={change}
          className={"ms-format " + styles.tabs + " " + className}
        >
          {children}
        </Nav.Root>
      </LayoutGroup>
    </Active.Provider>
  );
}
export function TabsList({
  className = "",
  ...props
}: ComponentProps<typeof Nav.List>) {
  return <Nav.List {...props} className={styles.rail + " " + className} />;
}
export function TabsTrigger({
  children,
  className = "",
  value,
  onFocus,
  ...props
}: ComponentProps<typeof Nav.Trigger>) {
  const { key } = useContext(Active);
  const reduced = useReducedMotion();
  return (
    <Nav.Trigger
      {...props}
      value={value}
      data-key={value}
      className={styles.tab + " " + className}
      onFocus={(event) => {
        event.currentTarget.scrollIntoView({
          block: "nearest",
          inline: "nearest",
          behavior: "instant",
        });
        onFocus?.(event);
      }}
    >
      {key === value && (
        <motion.span
          layoutId="pill"
          aria-hidden
          transition={reduced ? { duration: 0 } : presets.morph}
          className={styles.pill}
        />
      )}
      <span className={styles.caption}>{children}</span>
    </Nav.Trigger>
  );
}
export function TabsContent({
  children,
  className = "",
  ...props
}: ComponentProps<typeof Nav.Content>) {
  const { direction } = useContext(Active),
    reduced = useReducedMotion();
  return (
    <Nav.Content {...props} className={styles.panel + " " + className}>
      <motion.div
        initial={reduced ? false : { opacity: 0, x: direction * 10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: reduced ? 0 : durations.standard }}
      >
        {children}
      </motion.div>
    </Nav.Content>
  );
}
