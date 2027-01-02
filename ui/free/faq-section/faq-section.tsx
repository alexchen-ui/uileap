"use client";
import { useId, useState, useRef, type ReactNode } from "react";
import { motion } from "motion/react";
import { presets, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import s from "./faq-section.module.css";
import { Field } from "../field";
function useBound<T>(
  value: T | undefined,
  initial: T,
  notify?: (v: T) => void,
) {
  const [state, set] = useState(initial);
  return [
    value ?? state,
    (next: T) => {
      if (value === undefined) set(next);
      notify?.(next);
    },
  ] as const;
}
export type FaqItem = {
  id?: string;
  question: string;
  answer: string;
  category?: string;
};
export type FaqSectionProps = {
  items?: FaqItem[];
  title?: string;
  description?: string;
  variant?: "accordion" | "columns" | "search";
  multiple?: boolean;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (keys: string[]) => void;
  category?: string;
  onCategoryChange?: (category: string) => void;
  query?: string;
  onQueryChange?: (query: string) => void;
  contact?: {
    label: string;
    description?: string;
    action?: string;
    href?: string;
    onClick?: () => void;
  } | null;
  className?: string;
};
const samples = [
  [
    "General",
    "What is UILeap?",
    "A collection of editable components for React and React Native.",
  ],
  [
    "General",
    "Can I use my own theme?",
    "Map your design tokens to the shared CSS variables.",
  ],
  [
    "General",
    "Is reduced motion supported?",
    "Yes. Your system preference switches animations to instant updates.",
  ],
  [
    "Technical",
    "How do I install a component?",
    "Copy the shadcn command from the component page and run it in your project.",
  ],
  [
    "Technical",
    "Do I need a framework?",
    "Web components run in React apps with CSS module support.",
  ],
  [
    "Technical",
    "How do I update?",
    "Review the latest source against your local changes before replacing files.",
  ],
  [
    "Licensing",
    "Can I ship a client project?",
    "Check the license included with your selected component.",
  ],
  [
    "Licensing",
    "Where are the terms?",
    "See the license file in your download.",
  ],
].map(([category, question, answer]) => ({ category, question, answer }));
function keyOf(x: FaqItem) {
  return x.id ?? x.question;
}
function group(x: FaqItem) {
  return x.category ?? "General";
}
function highlight(text: string, q: string) {
  if (!q) return text;
  const parts: ReactNode[] = [];
  let i = 0,
    pos = text.toLowerCase().indexOf(q);
  while (pos >= 0) {
    parts.push(
      text.slice(i, pos),
      <mark key={pos}>{text.slice(pos, pos + q.length)}</mark>,
    );
    i = pos + q.length;
    pos = text.toLowerCase().indexOf(q, i);
  }
  return [...parts, text.slice(i)];
}
export function FaqSection({
  title = "Frequently asked questions",
  items = samples,
  variant = "accordion",
  multiple = false,
  description,
  contact,
  className = "",
  ...props
}: FaqSectionProps) {
  const id = useId(),
    input = useRef<HTMLInputElement>(null),
    reduce = useReducedMotion();
  const groups = Array.from(new Set(items.map(group)));
  const [active, choose] = useBound(
    props.category,
    groups[0] ?? "",
    props.onCategoryChange,
  );
  const [query, search] = useBound(props.query, "", props.onQueryChange);
  const [open, set] = useBound(
    props.value,
    props.defaultValue ?? (items.length ? [keyOf(items[0])] : []),
    props.onValueChange,
  );
  const current = groups.includes(active) ? active : groups[0];
  const q = variant === "search" ? query.trim().toLowerCase() : "";
  const results = items.filter(
    (x) =>
      (variant !== "columns" || group(x) === current) &&
      [x.question, x.answer].some((t) => t.toLowerCase().includes(q)),
  );
  const spring = reduce ? instant : presets.smooth;
  return (
    <section className={s.root + " " + className} aria-labelledby={id}>
      <header>
        <h2 className={s.title} id={id}>
          {title}
        </h2>
        {description && <span className={s.caption}>{description}</span>}
      </header>
      {variant === "search" && (
        <div className={s.search}>
          <Field inline label="Search questions and answers" id={id + "q"}>
            <input
              type="search"
              ref={input}
              id={id + "q"}
              placeholder="Search questions"
              value={query}
              onChange={(e) => search(e.target.value)}
              onKeyDown={(e) => {
                if (e.nativeEvent.isComposing || e.defaultPrevented || e.key !== "Escape" || !query) return;
                e.preventDefault();
                e.stopPropagation();
                search("");
              }}
            />
          </Field>
          <span role="status" className={s.caption}>
            {results.length} {results.length === 1 ? "result" : "results"}
          </span>
        </div>
      )}
      <div className={variant === "columns" ? s.columns : undefined}>
        {variant === "columns" && (
          <div className={s.filters}>
            {groups.map((g) => (
              <button
                key={g}
                type="button"
                aria-pressed={current === g}
                onClick={() => choose(g)}
              >
                {g}{" "}
                <span className={s.caption}>
                  {items.filter((x) => group(x) === g).length}
                </span>
              </button>
            ))}
          </div>
        )}
        <div
          className={s.questions}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
            const list = Array.from(
              e.currentTarget.querySelectorAll<HTMLButtonElement>(
                "button[aria-expanded]",
              ),
            );
            const i = list.indexOf(e.target as HTMLButtonElement);
            if (i < 0) return;
            const dest: Record<string, number> = {
              Home: 0,
              End: list.length - 1,
              ArrowUp: (i + list.length - 1) % list.length,
              ArrowDown: (i + 1) % list.length,
            };
            if (Object.hasOwn(dest, e.key)) {
              e.preventDefault();
              list[dest[e.key]].focus();
            }
          }}
        >
          {results.map((x) => {
            const key = keyOf(x),
              expanded = open.includes(key),
              panel = id + "-" + items.indexOf(x);
            const pos = x.answer.toLowerCase().indexOf(q),
              start = Math.max(0, pos - 25);
            return (
              <motion.div
                key={key}
                layout={reduce ? false : "position"}
                transition={spring}
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                className={s.row}
              >
                <h3 className={s.title}>
                  <button
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={panel}
                    onClick={() =>
                      set(
                        expanded
                          ? open.filter((y) => y !== key)
                          : multiple
                            ? [...open, key]
                            : [key],
                      )
                    }
                  >
                    <span>{highlight(x.question, q)}</span>
                    <motion.svg
                      aria-hidden
                      width="16"
                      height="16"
                      viewBox="0 0 16 16"
                      transition={spring}
                      initial={false}
                      animate={{ rotate: expanded ? 45 : 0 }}
                    >
                      <path d="M1 8h14M8 1v14" stroke="currentColor" />
                    </motion.svg>
                  </button>
                </h3>
                {!expanded && q && !x.question.toLowerCase().includes(q) && (
                  <p className={s.caption}>
                    {start > 0 ? "…" : ""}
                    {highlight(x.answer.slice(start, pos + q.length + 40), q)}
                    {x.answer.length > pos + q.length + 40 ? "…" : ""}
                  </p>
                )}
                <motion.div
                  id={panel}
                  aria-hidden={!expanded}
                  style={{ overflow: "hidden" }}
                  initial={false}
                  transition={spring}
                  animate={{
                    height: expanded ? "auto" : 0,
                    opacity: expanded ? 1 : 0,
                  }}
                >
                  <p>{highlight(x.answer, q)}</p>
                </motion.div>
              </motion.div>
            );
          })}
          {!results.length && (
            <div>
              No matching questions.{" "}
              {q && (
                <button
                  type="button"
                  onClick={() => {
                    search("");
                    input.current?.focus();
                  }}
                >
                  Clear search
                </button>
              )}
            </div>
          )}
        </div>
      </div>
      {contact && (
        <footer>
          <div>
            {contact.label}
            <div className={s.caption}>{contact.description}</div>
          </div>
          {contact.href ? (
            <a href={contact.href} onClick={contact.onClick}>
              {contact.action ?? "Contact us"}
            </a>
          ) : (
            contact.onClick && (
              <button type="button" onClick={contact.onClick}>
                {contact.action ?? "Contact us"}
              </button>
            )
          )}
        </footer>
      )}
    </section>
  );
}
export function FaqSectionPreview() {
  const [mode, change] = useState(0),
    [asked, ask] = useState(false);
  return (
    <div className={s.frame}>
      <div className={s.modes}>
        {["Accordion", "Two column", "Searchable"].map((label, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={mode === i}
            onClick={() => change(i)}
          >
            {label}
          </button>
        ))}
      </div>
      <FaqSection
        key={mode}
        variant={mode === 0 ? "accordion" : mode === 1 ? "columns" : "search"}
        items={
          mode ? samples : samples.filter((_, i) => ![4, 5, 7].includes(i))
        }
        description="Setup, customization and licensing."
        contact={{
          label: "Still have a question?",
          description: "Our team can help.",
          action: asked ? "Demo only" : "Contact us",
          onClick: () => ask(true),
        }}
      />
    </div>
  );
}
