"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "../../use-reduced-motion";
import { easeOut, instant, presets, timing } from "../../motion";
import "../foundation.css";
import styles from "./code-block.module.css";

export interface CodeBlockProps {
  /** Source text displayed and copied to the clipboard. */
  code: string;
  /** Optional filename shown in the header. Defaults to `"Source code"`. */
  filename?: string;
  /** Header language badge and lightweight syntax highlighter mode. Defaults to `"tsx"`. */
  language?: string;
  /** Collapse longer sources to this many lines with an animated Show all toggle. */
  maxLines?: number;
  /** Optional root class name. */
  className?: string;
}

interface Token {
  type: "plain" | "keyword" | "string" | "comment" | "tag" | "attr" | "number";
  text: string;
}

const TOKEN_RE =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|<\/?[A-Za-z][A-Za-z0-9.-]*|\b(?:import|export|from|return|const|let|var|function|type|interface|async|await|if|else|true|false|null|undefined|new|default)\b|\b\d+(?:\.\d+)?\b|\b[a-zA-Z_-]+(?==))/g;

function tokenizeLine(line: string): Token[] {
  const tokens: Token[] = [];
  let lastIndex = 0;
  TOKEN_RE.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = TOKEN_RE.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: "plain", text: line.slice(lastIndex, match.index) });
    }
    const text = match[0];
    let type: Token["type"] = "plain";
    if (text.startsWith("//") || text.startsWith("/*")) type = "comment";
    else if (
      text.startsWith('"') ||
      text.startsWith("'") ||
      text.startsWith("`")
    )
      type = "string";
    else if (text.startsWith("<")) type = "tag";
    else if (/^\d/.test(text)) type = "number";
    else if (
      /^(import|export|from|return|const|let|var|function|type|interface|async|await|if|else|true|false|null|undefined|new|default)$/.test(
        text,
      )
    ) {
      type = "keyword";
    } else {
      type = "attr";
    }
    tokens.push({ type, text });
    lastIndex = match.index + text.length;
  }
  if (lastIndex < line.length) {
    tokens.push({ type: "plain", text: line.slice(lastIndex) });
  }
  return tokens;
}

export function CodeBlock({
  code,
  filename = "Source code",
  language = "tsx",
  maxLines,
  className,
}: CodeBlockProps) {
  const reduced = useReducedMotion();
  const codeId = React.useId();
  const [copied, setCopied] = React.useState(false);
  const [expanded, setExpanded] = React.useState(false);

  const lines = React.useMemo(
    () => code.replace(/\n$/, "").split("\n"),
    [code],
  );
  const limit = maxLines !== undefined && Number.isFinite(maxLines) && maxLines > 0
    ? Math.max(1, Math.floor(maxLines))
    : lines.length;
  const isCollapsible = lines.length > limit;
  const visibleLines =
    isCollapsible && !expanded ? lines.slice(0, limit) : lines;

  const [failed, setFailed] = React.useState(false);
  const attempt = React.useRef(0);
  const timer = React.useRef<number | undefined>(undefined);
  React.useEffect(() => {
    setExpanded(false);
    setCopied(false);
    setFailed(false);
    return () => {
      attempt.current++;
      window.clearTimeout(timer.current);
    };
  }, [code]);
  const handleCopy = async () => {
    const id = ++attempt.current;
    window.clearTimeout(timer.current);
    let success = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
        success = true;
      } else {
        const node = document.createElement("textarea");
        const trigger = document.activeElement;
        node.value = code;
        node.style.position = "fixed";
        node.style.opacity = "0";
        document.body.appendChild(node);
        try {
          node.select();
          success = document.execCommand("copy");
        } finally {
          node.remove();
          if (trigger instanceof HTMLElement)
            trigger.focus({ preventScroll: true });
        }
      }
    } catch {
      success = false;
    }
    if (attempt.current !== id) return;
    setFailed(!success);
    setCopied(success);
    timer.current = window.setTimeout(() => {
      setFailed(false);
      setCopied(false);
    }, 1600);
  };

  return (
    <section
      className={[styles.block, className ?? ""].filter(Boolean).join(" ")}
      aria-label={`${filename} source code`}
    >
      <header className={styles.header}>
        <div className={styles.file}>
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M4 2.5h5.2L12.5 5.8V13.5h-8.5V2.5Z"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <path
              d="M9 2.5V6h3.5"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          </svg>
          <span className={styles.filename}>{filename}</span>
          {language ? (
            <>
              <span className={styles.sep} aria-hidden="true">
                &middot;
              </span>
              <span className={styles.lang}>{language}</span>
            </>
          ) : null}
        </div>

        <button
          type="button"
          className={styles.copyButton}
          onClick={handleCopy}
          aria-label={
            failed
              ? "Copy failed. Retry"
              : copied
                ? "Copied to clipboard"
                : `Copy ${filename}`
          }
        >
          {failed ? (
            "!"
          ) : copied ? (
            <svg
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M3.5 8.5l3 3 6-6.5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : (
            <svg
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <rect
                x="5.5"
                y="5.5"
                width="7.5"
                height="8"
                rx="1.6"
                stroke="currentColor"
                strokeWidth="1.4"
              />
              <path
                d="M3.5 10.5V3.8A1.3 1.3 0 0 1 4.8 2.5h5.7"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
          )}
        </button>
        <span className={styles.live} role="status">
          {failed ? "Copy failed" : copied ? "Copied" : ""}
        </span>
      </header>

      <motion.div
        className={styles.viewport}
        layout={reduced ? false : "size"}
        transition={reduced ? instant : presets.smooth}
      >
        <pre
          aria-label="Selectable source code"
          id={codeId}
          className={styles.pre}
          tabIndex={0}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.code
              key={code}
              className={styles.code}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={
                reduced
                  ? { duration: timing.fade }
                  : { duration: timing.enter, ease: easeOut }
              }
            >
              {visibleLines.map((line, lineIdx) => (
                <span key={lineIdx} className={styles.line}>
                  {tokenizeLine(line).map((tok, tokIdx) => (
                    <span key={tokIdx} className={styles[`tok_${tok.type}`]}>
                      {tok.text}
                    </span>
                  ))}
                  {lineIdx < visibleLines.length - 1 ? "\n" : ""}
                </span>
              ))}
            </motion.code>
          </AnimatePresence>
        </pre>

        {isCollapsible ? (
          <div className={styles.footer}>
            <button
              type="button"
              className={styles.expandButton}
              aria-expanded={expanded}
              aria-controls={codeId}
              onClick={() => setExpanded((prev) => !prev)}
            >
              <span>
                {expanded ? "Show less" : `Show all ${lines.length} lines`}
              </span>
              <svg
                width="13"
                height="13"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
                className={styles.chevron}
                data-expanded={expanded ? "true" : "false"}
              >
                <path
                  d="M4 6l4 4 4-4"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        ) : null}
      </motion.div>
    </section>
  );
}
