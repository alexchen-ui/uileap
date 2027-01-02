"use client";
import { type CSSProperties } from "react";
import { durations, timing, blur } from "../../motion";
import "../foundation.css";
import s from "./text-reveal.module.css";
export type TextRevealProps = {
  text: string;
  as?: "h1" | "h2" | "h3" | "p";
  delay?: number;
  className?: string;
  id?: string;
};
export function TextReveal({
  text,
  as: Tag = "h2",
  delay = 0,
  className,
  id,
}: TextRevealProps) {
  const start = Number.isFinite(delay) ? Math.max(delay, 0) : 0;
  const copy = text.replace(/\s+/g, " ").trim(),
    paragraph = Tag === "p",
    tokens = text.split(/(\s+)/u).flatMap((word) =>
      /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(word) &&
      typeof Intl.Segmenter === "function"
        ? Array.from(new Intl.Segmenter(undefined, { granularity: "word" }).segment(word), (part) => part.segment)
        : [word],
    );
  let idx = 0;
  const gap = Math.min(
    timing.stagger,
    (durations.instant * 0.8) / Math.max(1, tokens.filter((part) => part.trim()).length),
  );
  return (
    <Tag
      className={[s.title, className].filter(Boolean).join(" ")}
      id={id}
      aria-label={paragraph ? undefined : copy}
      style={
        {
          "--softness": (paragraph ? blur.soft / 3 : blur.soft / 2) + "px",
        } as CSSProperties
      }
    >
      {paragraph && <span className={s.hidden}>{copy}</span>}
      <span aria-hidden key={text}>
        {tokens.map((token, i) =>
          !token || /^\s/.test(token) ? (
            token
          ) : (
            <span className={s.cut} key={i}>
              <span
                className={s.word}
                style={{
                  animationDelay: start + gap * idx++ + "s",
                }}
              >
                {token}
              </span>
            </span>
          ),
        )}
      </span>
    </Tag>
  );
}
