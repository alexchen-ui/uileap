"use client";
import { useId, useState, useRef, type ReactNode } from "react";
import { motion } from "motion/react";
import { presets, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import s from "./blog-grid.module.css";
import { Field } from "../field";
export type JournalPost = {
  id: string;
  title: string;
  category: string;
  excerpt: string;
  date: string;
  author: string;
  body: string[];
  cover?: ReactNode;
  href?: string;
};
export type BlogGridProps = {
  posts: JournalPost[];
  title?: string;
  pageSize?: number;
  onPostOpen?: (post: JournalPost) => void;
  onPageChange?: (page: number) => void;
  onCategoryChange?: (category: string) => void;
};
export function BlogGrid({
  posts,
  title = "Journal",
  pageSize = 3,
  onPostOpen,
  onPageChange,
  onCategoryChange,
}: BlogGridProps) {
  const [tag, filter] = useState("All"),
    [page, set] = useState(1),
    [post, read] = useState<JournalPost>(),
    [query, search] = useState(""),
    [dir, move] = useState(0),
    id = useId(),
    reduce = useReducedMotion(),
    spring = reduce ? instant : presets.smooth,
    root = useRef<HTMLElement>(null),
    links = useRef(new Map<string, HTMLAnchorElement>());
  const all = posts.filter(
      (x) =>
        (tag === "All" || x.category === tag) &&
        (x.title + " " + x.excerpt)
          .toLowerCase()
          .includes(query.toLowerCase().trim()),
    ),
    size = Number.isFinite(pageSize) ? Math.max(1, Math.floor(pageSize)) : 3,
    pages = Math.max(1, Math.ceil(all.length / size)),
    now = Math.min(pages, page),
    shown = all.slice((now - 1) * size, now * size);
  function jump(n: number) {
    move(Math.sign(n - now));
    set(n);
    onPageChange?.(n);
  }
  function back() {
    if (!post) return;
    read(undefined);
    requestAnimationFrame(() => {
      if (document.activeElement === document.body)
        (links.current.get(post.id) ?? root.current?.querySelector("input"))?.focus();
    });
  }
  function cover(p: JournalPost) {
    return (
      p.cover && (
        <motion.div
          className={s.cover}
          layoutId={reduce ? undefined : id + p.id}
          transition={spring}
        >
          {p.cover}
        </motion.div>
      )
    );
  }
  return (
    <section
      ref={root}
      className={s.root}
      aria-label={title}
      onKeyDown={(e) => {
        if (post && e.key === "Escape" && !e.defaultPrevented && !e.nativeEvent.isComposing) {
          e.preventDefault();
          e.stopPropagation();
          back();
        }
      }}
    >
      {post ? (
        <article>
          <button type="button" autoFocus onClick={back}>
            ← All posts
          </button>
          <p className={s.caption}>
            {post.category} · {post.date}
          </p>
          <h2 className={s.heading}>{post.title}</h2>
          <p>{post.author}</p>
          {cover(post)}
          <p>{post.excerpt}</p>
          {post.body.map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </article>
      ) : (
        <>
          <header>
            <h2 className={s.heading}>{title}</h2>
            <Field inline label="Find posts" id={id}>
              <input
                id={id}
                type="search"
                className={s.entry}
                placeholder="Find posts"
                value={query}
                onChange={(e) => {
                  search(e.target.value);
                  jump(1);
                }}
              />
            </Field>
          </header>
          <div className={s.filters}>
            {Array.from(new Set(["All", ...posts.map((x) => x.category)])).map((t) => (
              <button
                type="button"
                aria-pressed={tag === t}
                key={t}
                onClick={() => {
                  filter(t);
                  jump(1);
                  onCategoryChange?.(t);
                }}
              >
                {t}
              </button>
            ))}
          </div>
          {!shown.length && (
            <div role="status">
              No matches.{" "}
              <button
                type="button"
                onClick={() => {
                  root.current?.querySelector("input")?.focus({ preventScroll: true });
                  search("");
                  filter("All");
                  jump(1);
                  onCategoryChange?.("All");
                }}
              >
                Clear filters
              </button>
            </div>
          )}
          <motion.div
            key={tag + now}
            className={s.grid}
            initial={
              reduce ? false : { opacity: 0, x: dir * 12, y: dir ? 0 : 6 }
            }
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={spring}
          >
            {shown.map((p) => (
              <a
                key={p.id}
                href={p.href ?? "#" + id + p.id}
                ref={(el) => {
                  if (el) links.current.set(p.id, el);
                  else links.current.delete(p.id);
                }}
                onClick={(e) => {
                  onPostOpen?.(p);
                  if (!p.href) {
                    e.preventDefault();
                    read(p);
                  }
                }}
              >
                {cover(p)}
                <span className={s.caption}>
                  {p.category} · {p.date}
                </span>
                <h3 className={s.title}>{p.title}</h3>
                <p>{p.excerpt}</p>
                <span className={s.caption}>{p.author}</span>
              </a>
            ))}
          </motion.div>
          {pages > 1 && (
            <nav aria-label="Pagination">
              <button
                type="button"
                aria-label="Previous page"
                disabled={now === 1}
                onClick={() => jump(now - 1)}
              >
                ←
              </button>
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <button
                  type="button"
                  aria-label={"Page " + n}
                  aria-current={n === now ? "page" : undefined}
                  key={n}
                  onClick={() => jump(n)}
                >
                  {n}
                </button>
              ))}
              <button
                type="button"
                aria-label="Next page"
                disabled={now === pages}
                onClick={() => jump(now + 1)}
              >
                →
              </button>
            </nav>
          )}
        </>
      )}
    </section>
  );
}
function Poster({ index }: { index: number }) {
  return (
    <svg
      viewBox="0 0 400 160"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <rect width="400" height="160" fill="currentColor" />
      <g
        fill="none"
        stroke="var(--ms-free-surface)"
        transform={"rotate(" + index * 27 + " 200 80)"}
      >
        {Array.from({ length: 35 }, (_, i) => (
          <ellipse
            key={i}
            cx={60 + i * 8}
            cy={80 + 35 * Math.sin(index + i * 0.15)}
            rx={40 + index * 3}
            ry="95"
            transform={"rotate(" + i * 3 + " " + (60 + i * 8) + " 80)"}
          />
        ))}
      </g>
    </svg>
  );
}
const stories = [
  [
    "Design",
    "Design for the second click",
    "Keep the next action near the first.",
    "Put Undo in the same region as Delete. Keyboard users should reach it without crossing the page.",
  ],
  [
    "Product",
    "Ship smaller updates",
    "Release a single useful change at a time.",
    "Give each update one example and a way to send feedback.",
  ],
  [
    "Engineering",
    "A safer retry",
    "Ignore responses from an earlier attempt.",
    "Tie each request to a controller and cancel it before starting over.",
  ],
  [
    "Design",
    "Make motion optional",
    "Keep the outcome clear without animation.",
    "Replace sliding panels with a direct swap when reduced motion is requested.",
  ],
  [
    "Design",
    "Preserve the draft",
    "A failed request should never erase an idea.",
    "Clear the field only after the server confirms the new comment.",
  ],
  [
    "Product",
    "What readers remember",
    "Lead with the change people can see.",
    "Replace implementation details with the task that just became easier.",
  ],
  [
    "Design",
    "Restore focus",
    "Send people back to the card they opened.",
    "Use a stable record ID so sorting does not change the destination.",
  ],
  [
    "Company",
    "A week in the studio",
    "How we review the work together.",
    "We start each review by trying the same task on a narrow screen.",
  ],
];
const posts = stories.map(([category, title, excerpt, line], i) => ({
  id: String(i),
  category,
  title,
  excerpt,
  author: ["May Lu", "Eli Park", "Sam Rao"][i % 3],
  date: "Sep " + (20 - i * 2),
  body: [line],
  cover: <Poster index={i} />,
}));
export function BlogGridPreview() {
  return (
    <div className={s.frame}>
      <BlogGrid posts={posts} />
    </div>
  );
}
