"use client";
import { useAnchoredPanel } from "../use-anchored-panel";
import { useId, useState, useRef } from "react";
import { motion } from "motion/react";
import { presets, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import s from "./mention-input.module.css";
import { Field } from "../field";
export type MentionOption = { id: string; name: string; detail?: string };
export type MentionToken = MentionOption & {
  start: number;
  end: number;
  symbol: string;
};
export type MentionValue = { text: string; mentions: MentionToken[] };
export type MentionInputProps = {
  translate?: (s: string) => string;
  people: MentionOption[];
  channels?: MentionOption[];
  onChange?: (value: MentionValue) => void;
  onSubmit?: (value: MentionValue) => void;
};
const empty: MentionValue = { text: "", mentions: [] };
export function MentionInput({
  translate = (s) => s,
  people,
  channels = [],
  onChange,
  onSubmit,
}: MentionInputProps) {
  const [value, write] = useState(empty),
    [pos, move] = useState(-1),
    [index, select] = useState(0),
    box = useRef<HTMLTextAreaElement>(null),
    id = useId(),
    reduce = useReducedMotion();
  const { text, mentions } = value,
    match =
      pos < 0 ? null : /(?:^|\s)([@#])([^\s@#]*)$/.exec(text.slice(0, pos)),
    symbol = match?.[1],
    query = match?.[2].toLowerCase() ?? "",
    list = (symbol === "@" ? people : channels)
      .filter((x) =>
        (x.name + " " + (x.detail ?? "")).toLowerCase().includes(query),
      )
      .slice(0, 6),
    active = Math.min(index, list.length - 1);
  const panelRef = useAnchoredPanel(Boolean(match), box);
  function edit(
    start: number,
    end: number,
    replacement: string,
    item?: MentionOption,
  ) {
    const delta = replacement.length - end + start,
      kept = mentions
        .filter((t) => t.end <= start || t.start >= end)
        .map((t) =>
          t.end <= start
            ? t
            : { ...t, start: t.start + delta, end: t.end + delta },
        );
    if (item && symbol)
      kept.push({
        ...item,
        symbol,
        start,
        end: start + replacement.length - 1,
      });
    const next = {
      text: text.slice(0, start) + replacement + text.slice(end),
      mentions: kept.sort((a, b) => a.start - b.start),
    };
    write(next);
    onChange?.(next);
    select(0);
    move(item ? -1 : start + replacement.length);
  }
  function insert(t: string, person?: MentionOption) {
    const el = box.current!;
    const a = person ? pos - query.length - 1 : el.selectionStart,
      b = person ? pos : el.selectionEnd;
    if (!person && a && !/\s/.test(text[a - 1])) t = " " + t;
    edit(a, b, t, person);
    el.focus();
    requestAnimationFrame(() =>
      el.setSelectionRange(a + t.length, a + t.length),
    );
  }
  function choose(x: MentionOption) {
    insert(symbol + x.name + " ", x);
  }
  function post() {
    if (!text.trim()) return;
    onSubmit?.(value);
    write(empty);
    onChange?.(empty);
    move(-1);
    box.current?.focus();
  }
  return (
    <div
      className={s.root}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) move(-1);
      }}
    >
      <div className={s.pad}>
        <div aria-hidden="true" className={s.textareaMirror + " " + s.entry}>
          {mentions.map((t, i) => (
            <span key={t.start}>
              {text.slice(mentions[i - 1]?.end ?? 0, t.start)}
              <mark>{text.slice(t.start, t.end)}</mark>
            </span>
          ))}
          {text.slice(mentions.at(-1)?.end ?? 0)}
          {"\u200b"}
        </div>
        <Field inline label={translate("Update")} id={id}>
          <textarea
            placeholder={translate("Write an update…")}
            aria-label={translate("Update")}
            id={id}
            ref={box}
            rows={2}
            value={text}
            className={s.entry}
            aria-autocomplete="list"
            aria-controls={match ? id + "list" : undefined}
            aria-activedescendant={
              match && active >= 0 ? id + active : undefined
            }
            onClick={(e) => move(e.currentTarget.selectionStart)}
            onChange={(e) => {
              const el = e.currentTarget,
                n = el.value,
                b = el.selectionStart,
                end = text.length - (n.length - b);
              let a = 0;
              while (a < Math.min(b, end) && text[a] === n[a]) a++;
              edit(a, end, n.slice(a, b));
            }}
            onKeyDown={(e) => {
              if (e.defaultPrevented || e.nativeEvent.isComposing || e.altKey || e.shiftKey) return;
              if (e.ctrlKey || e.metaKey) {
                if (e.key === "Enter") {
                  e.preventDefault();
                  e.stopPropagation();
                  post();
                }
                return;
              }
              if (match && e.key === "Escape") {
                e.preventDefault();
                e.stopPropagation();
                move(-1);
                return;
              }
              if (
                match &&
                list.length &&
                ["ArrowUp", "ArrowDown", "Enter", "Tab"].includes(e.key)
              ) {
                e.preventDefault();
                e.stopPropagation();
                if (e.key.startsWith("Arrow"))
                  select(
                    (active + (e.key === "ArrowDown" ? 1 : -1) + list.length) %
                      list.length,
                  );
                else choose(list[active]);
                return;
              }
              const el = e.currentTarget,
                a = el.selectionStart,
                t = mentions.find(
                  (x) =>
                    x.end === a || (x.end + 1 === a && text[a - 1] === " "),
                );
              if (t && a === el.selectionEnd && e.key === "Backspace") {
                e.preventDefault();
                e.stopPropagation();
                edit(t.start, a, "");
                requestAnimationFrame(() =>
                  el.setSelectionRange(t.start, t.start),
                );
              }
            }}
          />
        </Field>
      </div>
      {match && (
        <motion.div
          ref={panelRef}
          role="listbox"
          aria-label={translate(symbol === "@" ? "People" : "Channels")}
          id={id + "list"}
          initial={reduce ? false : { opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={reduce ? instant : presets.snappy}
        >
          {list.map((x, i) => (
            <div
              role="option"
              key={x.id}
              id={id + i}
              aria-selected={active === i}
              onPointerMove={() => select(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(x)}
            >
              <strong>
                {symbol}
                {x.name}
              </strong>{" "}
              <span className={s.caption}>{x.detail}</span>
            </div>
          ))}
          <div role="status" className={s.caption}>
            {list.length ? translate("{count} matches").replace("{count}", String(list.length)) : translate("No matches")}
          </div>
        </motion.div>
      )}
      <footer>
        <button
          type="button"
          aria-label={translate("Mention someone")}
          onClick={() => insert("@")}
        >
          @
        </button>
        <button
          type="button"
          aria-label={translate("Add a channel")}
          onClick={() => insert("#")}
        >
          #
        </button>
        <button
          type="button"
          className={s.primary}
          onClick={post}
          disabled={!text.trim()}
        >
          {translate("Post")} ↑
        </button>
      </footer>
    </div>
  );
}
export function MentionInputPreview() {
  const [sent, save] = useState<MentionValue>();
  return (
    <div className={s.frame}>
      <MentionInput
        people={[
          { id: "a", name: "Sam Lee", detail: "Design" },
          { id: "b", name: "Sam Lee", detail: "Engineering" },
          { id: "c", name: "Luna Kim", detail: "Product" },
        ]}
        channels={[
          { id: "ship", name: "launch" },
          { id: "dev", name: "engineering" },
        ]}
        onSubmit={save}
      />
      {sent && (
        <p role="status" className={s.caption}>
          Posted · {sent.text} {sent.mentions.map((t) => t.detail).join(" ")}
        </p>
      )}
    </div>
  );
}
