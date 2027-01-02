"use client";
import { useLayoutEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { presets, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import { useNavigation } from "../interaction";
import { ChevronDown } from "lucide-react";
import "../foundation.css";
import s from "../controls.module.css";

export type TimelineProps = {
  label: string;
  events: {
    id: string;
    title: string;
    time: string;
    actor?: string;
    detail?: string;
    at?: string;
    avatar?: string;
  }[];
  locale?: string;
  timeZone?: string;
  maxHeight?: number;
  scrollToNew?: boolean;
  defaultExpanded?: string[];
};
export function Timeline({
  label,
  events,
  locale,
  timeZone,
  maxHeight,
  scrollToNew,
  defaultExpanded,
}: TimelineProps) {
  const ref = useRef<HTMLOListElement>(null),
    prior = useRef({ id: "", height: 0 }),
    [v, set] = useState(defaultExpanded ?? []),
    nav = useNavigation(),
    reduce = useReducedMotion();
  useLayoutEffect(() => {
    const el = ref.current!,
      id = events[0]?.id ?? "";
    if (id !== prior.current.id && prior.current.id) {
      if (scrollToNew) el.scrollTop = 0;
      else if (el.scrollTop > 0)
        el.scrollTop += el.scrollHeight - prior.current.height;
    }
    prior.current = { id, height: el.scrollHeight };
  }, [events, scrollToNew]);
  let fmt: Intl.DateTimeFormat;
  try {
    fmt = new Intl.DateTimeFormat(locale ?? "en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone,
    });
  } catch {
    fmt = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });
  }
  function day(t?: string) {
    return t && Number.isFinite(Date.parse(t)) ? fmt.format(new Date(t)) : "";
  }
  return (
    <section className={s.root}>
      <strong>{label}</strong>
      <ol
        ref={ref}
        aria-label={label}
        tabIndex={0}
        className={s.card}
        onKeyDown={nav.move}
        style={{
          overflowWrap: "anywhere",
          maxHeight: maxHeight ?? 260,
          overflowY: "auto",
          overflowAnchor: "none",
          margin: 0,
          listStyle: "none",
        }}
      >
        <AnimatePresence initial={false}>
          {events.map((e, i) => {
            const expanded = v.includes(e.id);
            return (
              <motion.li
                layout={reduce ? false : "position"}
                initial={{ opacity: 0, y: reduce ? 0 : -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={reduce ? instant : presets.smooth}
                key={e.id}
              >
                {day(e.at) && day(e.at) !== day(events[i - 1]?.at) && (
                  <small>{day(e.at)}</small>
                )}
                <div
                  style={{
                    borderLeft: "2px solid var(--line)",
                    paddingLeft: 10,
                  }}
                >
                  {e.actor && <small>{e.actor}</small>}
                  {e.detail ? (
                    <button
                      type="button"
                      data-nav
                      aria-expanded={expanded}
                      className={s.item}
                      onClick={() =>
                        set(
                          expanded ? v.filter((y) => y !== e.id) : [...v, e.id],
                        )
                      }
                    >
                      {e.title}
                      <ChevronDown size={14} />
                    </button>
                  ) : (
                    e.title
                  )}
                  <small>{e.time}</small>
                  <AnimatePresence>
                    {expanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={reduce ? instant : presets.smooth}
                        style={{ overflow: "hidden" }}
                      >
                        {e.detail}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ol>
    </section>
  );
}
