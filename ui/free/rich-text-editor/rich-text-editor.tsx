"use client";
import { useAnchoredPanel } from "../use-anchored-panel";
import { useId, useState, useRef, useEffect } from "react";
import { motion } from "motion/react";
import { presets, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import s from "./rich-text-editor.module.css";
import { Field } from "../field";
const sample =
  "<h2>Release notes</h2><p>Version 2.4 ships <strong>Thursday</strong>.</p><ul><li>Save custom filters</li><li>Share a workspace</li></ul>";
function safe(url: string) {
  try {
    return ["https:", "http:", "mailto:"].includes(new URL(url).protocol);
  } catch {
    return false;
  }
}
function serialize(n: Node, md: boolean): string {
  if (n.nodeType === 3) {
    const t = n.textContent ?? "";
    return md
      ? t.replace(/[\\*_\[\]`]/g, "\\$&")
      : t
          .replaceAll("&", "&amp;")
          .replaceAll("<", "&lt;")
          .replaceAll(">", "&gt;");
  }
  const tag = n.nodeName.toLowerCase(),
    body = Array.from(n.childNodes, (x) => serialize(x, md)).join(""),
    href = (n as Element).getAttribute("href") ?? "";
  if (tag === "a" && safe(href))
    return md
      ? "[" + body + "](" + encodeURI(href).replaceAll(")", "%29") + ")"
      : '<a href="' +
          href.replaceAll("&", "&amp;").replaceAll('"', "&quot;") +
          '">' +
          body +
          "</a>";
  if (tag === "br") return md ? "\n" : "<br>";
  if (
    !/^(h[123]|p|div|ul|ol|li|blockquote|pre|code|b|strong|i|em|u|strike|s)$/.test(
      tag,
    )
  )
    return body;
  if (!md) return "<" + tag + ">" + body + "</" + tag + ">";
  const m: Record<string, string> = {
    b: "**",
    strong: "**",
    i: "_",
    em: "_",
    s: "~~",
    strike: "~~",
    code: "`",
    u: "<u>",
  };
  if (tag === "u") return "<u>" + body + "</u>";
  if (m[tag]) return m[tag] + body + m[tag];
  if (tag === "li")
    return (
      (n.parentNode?.nodeName === "OL"
        ? String(Array.from(n.parentNode.children).indexOf(n as Element) + 1) +
          ". "
        : "- ") +
      body +
      "\n"
    );
  if (tag === "pre") return "```\n" + body + "\n```\n\n";
  return (
    (tag.startsWith("h")
      ? "#".repeat(Number(tag[1])) + " "
      : tag === "blockquote"
        ? "> "
        : "") +
    body +
    "\n\n"
  );
}
const tools = [
  ["Bold", "bold"],
  ["Italic", "italic"],
  ["Underline", "underline"],
  ["Strike", "strikeThrough"],
  ["Bullets", "insertUnorderedList"],
  ["Numbered", "insertOrderedList"],
  ["Clear", "removeFormat"],
];
const blocks = ["p", "h1", "h2", "h3", "blockquote", "pre"];
export type RichTextEditorProps = {
  initialText?: string;
  onChange?: (html: string, markdown: string) => void;
};
export function RichTextEditor({ initialText, onChange }: RichTextEditorProps) {
  const el = useRef<HTMLDivElement>(null),
    range = useRef<Range | null>(null),
    [info, report] = useState(""),
    [data, save] = useState({ html: "", markdown: "", words: 0 }),
    [html, mode] = useState(false),
    [panel, open] = useState(""),
    [url, set] = useState(""),
    reduce = useReducedMotion(),
    id = useId(),
    link = useRef<HTMLInputElement>(null);
  const toolsRef = useAnchoredPanel(panel, el, range);
  function sync(notify = true) {
    const node = el.current!,
      read = (md: boolean) =>
        Array.from(node.childNodes, (n) => serialize(n, md))
          .join("")
          .trim(),
      value = {
        html: read(false),
        markdown: read(true),
        words: node.innerText.match(/\S+/g)?.length ?? 0,
      };
    save(value);
    if (notify) onChange?.(value.html, value.markdown);
  }
  function reset(notify = true) {
    if (initialText == null) el.current!.innerHTML = sample;
    else el.current!.textContent = initialText;
    sync(notify);
    open("");
    report("");
  }
  useEffect(() => {
    reset(false);
  }, []);
  useEffect(() => {
    function track() {
      const sel = window.getSelection();
      if (
        sel?.rangeCount &&
        el.current?.contains(sel.anchorNode) &&
        el.current.contains(sel.focusNode)
      ) {
        range.current = sel.getRangeAt(0).cloneRange();
        open(sel.isCollapsed ? "" : "format");
      }
    }
    document.addEventListener("selectionchange", track);
    return () => document.removeEventListener("selectionchange", track);
  }, []);
  useEffect(() => {
    if (!panel) return;
    function outside(event: Event) {
      if (!el.current?.parentElement?.contains(event.target as Node)) open("");
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [panel]);
  function run(cmd: string, value = "") {
    const sel = window.getSelection();
    el.current?.focus();
    if (
      sel &&
      range.current &&
      el.current?.contains(range.current.commonAncestorContainer)
    ) {
      sel.removeAllRanges();
      sel.addRange(range.current);
    }
    document.execCommand(cmd, false, value);
    sync(false);
    open("");
    report(cmd === "undo" ? "Undone" : cmd === "redo" ? "Redone" : "Formatted");
  }
  const out = html ? data.html : data.markdown;
  return (
    <section className={s.root}>
      <header>
        {["Undo", "Redo", "Reset sample"].map((name, i) => (
          <button
            key={name}
            type="button"
            aria-label={name}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => (i === 2 ? reset() : run(name.toLowerCase()))}
          >
            {["↶", "↷", "↺"][i]}
          </button>
        ))}
        <span className={s.caption}>{data.words} words</span>
      </header>
      {panel && (
        <motion.div
          ref={toolsRef}
          className={s.tools}
          key={panel}
          initial={reduce ? false : { opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={reduce ? instant : presets.snappy}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              open("");
              el.current?.focus();
            }
          }}
        >
          {panel === "link" ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (safe(url)) run("createLink", url);
                else report("Use https, http or mailto.");
              }}
            >
              <Field inline id={id} label="Link address">
                <input
                  ref={link}
                  id={id}
                  className={s.entry}
                  value={url}
                  onChange={(e) => set(e.target.value)}
                  placeholder="https://"
                />
              </Field>
              <button type="submit">Apply</button>
            </form>
          ) : panel === "blocks" ? (
            blocks.map((tag) => (
              <button
                type="button"
                key={tag}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => run("formatBlock", tag)}
              >
                {tag}
              </button>
            ))
          ) : (
            <>
              {tools.map(([name, cmd]) => (
                <button
                  key={cmd}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => run(cmd)}
                >
                  {name}
                </button>
              ))}
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  set("");
                  open("link");
                  requestAnimationFrame(() => link.current?.focus({ preventScroll: true }));
                }}
              >
                Link
              </button>
            </>
          )}
        </motion.div>
      )}
      <div
        contentEditable
        role="textbox"
        aria-label="Document"
        aria-multiline="true"
        ref={el}
        className={s.edit}
        onInput={() => {
          report("");
          sync();
        }}
        onDrop={(e) => e.preventDefault()}
        onPaste={(e) => {
          e.preventDefault();
          document.execCommand(
            "insertText",
            false,
            e.clipboardData.getData("text/plain"),
          );
        }}
        onClick={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          if (e.defaultPrevented || e.nativeEvent.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
          if (panel && e.key === "Escape") {
            e.stopPropagation();
            e.preventDefault();
            open("");
          }
          if (
            e.key === "/" &&
            !window.getSelection()?.anchorNode?.textContent?.trim()
          ) {
            e.preventDefault();
            e.stopPropagation();
            open("blocks");
          }
        }}
      />
      <footer>
        <button type="button" aria-pressed={!html} onClick={() => mode(false)}>
          Markdown
        </button>
        <button type="button" aria-pressed={html} onClick={() => mode(true)}>
          HTML
        </button>
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(out);
              report("Copied");
            } catch {
              report("Select the output to copy.");
            }
          }}
        >
          Copy
        </button>
      </footer>
      <pre className={s.caption}>{out}</pre>
      <span role="status" className={s.caption}>
        {info}
      </span>
    </section>
  );
}
export function RichTextEditorPreview() {
  return (
    <div className={s.frame}>
      <RichTextEditor />
    </div>
  );
}
