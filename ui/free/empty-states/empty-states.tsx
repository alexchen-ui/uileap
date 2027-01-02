"use client";
import { useId, useState, useRef, useEffect } from "react";
import { motion, useMotionValue } from "motion/react";
import { presets, durations, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import s from "./empty-states.module.css";
function cycle(
  e: React.KeyboardEvent<HTMLButtonElement>,
  i: number,
  count: number,
  go: (n: number) => void,
) {
  if (e.defaultPrevented || e.nativeEvent.isComposing || e.altKey || e.ctrlKey || e.metaKey) return;
  const n = (
    {
      Home: 0,
      End: count - 1,
      ArrowRight: (i + 1) % count,
      ArrowDown: (i + 1) % count,
      ArrowLeft: (i + count - 1) % count,
      ArrowUp: (i + count - 1) % count,
    } as Record<string, number>
  )[e.key];
  if (typeof n === "number") {
    e.preventDefault();
    e.currentTarget.parentElement?.querySelectorAll("button")[n]?.focus();
    go(n);
  }
}
type Scene = "search" | "offline" | "inbox" | "missing";
export type EmptyStatesProps = {
  initialScene?: Scene;
  results?: string[];
  onAction?: (scene: Scene) => void | Promise<void>;
  onSceneChange?: (scene: Scene) => void;
};
const items: Scene[] = ["search", "offline", "inbox", "missing"];
const views = [
  [
    "No results",
    "No results for “Q3 roadmap”",
    "Only archived projects are visible.",
    "Clear filters",
    "Matching projects",
    "Showing active and archived projects.",
    "Restore filters",
    "Loading projects…",
  ],
  [
    "Offline",
    "You are offline",
    "Your changes will sync when you reconnect.",
    "Try again",
    "Back online",
    "Three edits are now in sync.",
    "Go offline",
    "Reconnecting…",
  ],
  [
    "Caught up",
    "All caught up",
    "You have no unread messages.",
    "Check for mail",
    "Still all caught up",
    "Checked just now. Nothing new.",
    "Check again",
    "Checking for mail…",
  ],
  [
    "Not found",
    "Page not found",
    "The project roadmap may have moved.",
    "Find the page",
    "Found it in Archive",
    "The roadmap is now in the project archive.",
    "Show broken link",
    "Searching projects…",
  ],
];
const silhouettes = [
  "M44 26 C44 18 50 14 58 14 C87 14 132 14 162 14 C170 14 176 19 176 27 C176 45 176 77 176 97 C176 105 171 110 163 110 C130 110 92 110 57 110 C50 110 44 105 44 97 C44 73 44 47 44 26 Z",
  "M48 57 C36 38 56 23 72 31 C79 5 110 4 121 24 C142 10 164 21 162 41 C189 39 191 74 166 74 C144 74 128 74 111 74 C93 74 70 74 53 74 C44 74 36 68 36 61 C36 54 39 50 48 57 Z",
  "M53 74 C57 64 68 42 75 29 C78 24 84 22 92 22 C108 22 120 22 135 22 C141 22 146 25 149 31 C157 45 165 61 169 74 C172 85 171 95 167 103 C149 108 75 108 54 103 C49 97 48 84 53 74 Z",
  "M41 35 C53 30 72 22 88 16 C104 22 119 27 133 32 C148 26 165 20 180 15 C180 44 180 71 180 96 C165 102 150 108 133 113 C118 107 102 102 88 97 C72 103 56 109 41 114 C41 89 41 61 41 35 Z",
];
function Artwork({
  scene,
  ready,
  busy,
}: {
  scene: number;
  ready: boolean;
  busy: boolean;
}) {
  const reduce = useReducedMotion(),
    x = useMotionValue(0),
    y = useMotionValue(0);
  const spring = reduce ? instant : presets.smooth;
  return (
    <svg
      className={s.art}
      viewBox="0 0 220 145"
      role="img"
      aria-label={
        ["Search results", "Cloud connection", "Inbox", "Project map"][scene]
      }
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      onPointerMove={(e) => {
        if (
          reduce ||
          e.pointerType !== "mouse" ||
          !matchMedia("(hover:hover) and (pointer:fine)").matches
        )
          return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set(((e.clientX - r.left) / r.width - 0.5) * 9);
        y.set(((e.clientY - r.top) / r.height - 0.5) * 9);
      }}
      onPointerCancel={() => {
        x.set(0);
        y.set(0);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      <motion.path
        initial={false}
        animate={{ d: silhouettes[scene] }}
        transition={reduce ? instant : presets.morph}
        fill="var(--ms-free-surface-muted)"
      />
      <motion.g style={{ x: reduce ? 0 : x, y: reduce ? 0 : y }}>
        <motion.g
          key={scene}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={spring}
        >
          {scene === 0 ? (
            <>
              {[35, 57, 79].map((n, i) => (
                <motion.rect
                  key={n}
                  x="59"
                  y={n}
                  rx="5"
                  height="12"
                  animate={{ width: ready ? 90 - i * 16 : 101 }}
                  transition={spring}
                  opacity=".45"
                />
              ))}
              <motion.g
                animate={{ x: ready ? 16 : 0, y: ready ? -43 : 0 }}
                transition={spring}
              >
                <circle cx="151" cy="81" r="23" fill="var(--ms-free-surface)" />
                <path d="M168 98l20 20" />
              </motion.g>
            </>
          ) : scene === 1 ? (
            <>
              <path d="M110 74v8m0 19v7" />
              <motion.path
                d="M110 82v19"
                strokeDasharray={ready ? "none" : "3 4"}
                animate={{ opacity: ready || busy ? 1 : 0.15 }}
                transition={spring}
              />
              <rect x="88" y="108" width="44" height="29" rx="6" />
            </>
          ) : scene === 2 ? (
            <>
              <path d="M54 74h35q4 14 21 14t21-14h37" />
              <path opacity=".3" d="M63 115h94M71 123h78" />
            </>
          ) : (
            <>
              <path d="M88 16v81m45-65v81" />
              <path strokeDasharray="3 5" d="M53 83C72 38 125 106 157 49" />
              <circle cx="157" cy="49" r="9" fill="var(--ms-free-surface)" />
            </>
          )}
        </motion.g>
        <motion.g
          initial={false}
          animate={{
            x: [151, 110, 110, 157][scene] + (ready && !scene ? 16 : 0),
            y: [81, 122, 52, 49][scene] - (ready && !scene ? 43 : 0),
          }}
          transition={spring}
        >
          {busy ? (
            <motion.circle
              r="9"
              strokeDasharray="32 26"
              animate={{ rotate: reduce ? 0 : 360 }}
              transition={
                reduce
                  ? instant
                  : {
                      duration: durations.spin,
                      repeat: Infinity,
                      ease: "linear",
                    }
              }
            />
          ) : ready || scene === 2 ? (
            <motion.path
              d="M-8 0l5 5 11-11"
              strokeWidth="2.4"
              initial={{ pathLength: reduce ? 1 : 0 }}
              animate={{ pathLength: 1 }}
              transition={spring}
            />
          ) : scene === 3 ? (
            <path d="M-4-4l8 8m0-8l-8 8" />
          ) : null}
        </motion.g>
      </motion.g>
    </svg>
  );
}
export function EmptyStates({
  initialScene = "search",
  results = [
    "Q3 roadmap · Mobile",
    "Q3 roadmap · Web",
    "Q3 roadmap · Platform",
  ],
  onAction,
  onSceneChange,
}: EmptyStatesProps) {
  const [scene, set] = useState(Math.max(0, items.indexOf(initialScene))),
    [phase, update] = useState<"idle" | "busy" | "ready" | "error">("idle");
  const version = useRef(0),
    id = useId(),
    reduce = useReducedMotion(),
    transition = reduce ? instant : presets.smooth;
  const view = views[scene],
    busy = phase === "busy",
    ready = phase === "ready";
  function go(i: number) {
    if (i === scene) return;
    version.current++;
    set(i);
    update("idle");
    onSceneChange?.(items[i]);
  }
  useEffect(
    () => () => {
      version.current++;
    },
    [],
  );
  async function act() {
    if (busy) return;
    if (ready && scene !== 2) {
      update("idle");
      return;
    }
    const key = ++version.current;
    update("busy");
    try {
      if (onAction) await onAction(items[scene]);
      else if (scene) await new Promise((resolve) => setTimeout(resolve, 600));
      if (key === version.current) update("ready");
    } catch {
      if (key === version.current) update("error");
    }
  }
  return (
    <section className={s.root} aria-label="Empty states">
      <div className={s.scenes} role="tablist" aria-label="Scenario">
        {views.map(([label], i) => (
          <button
            role="tab"
            id={id + i}
            key={label}
            type="button"
            aria-selected={scene === i}
            aria-controls={id + "panel"}
            tabIndex={scene === i ? 0 : -1}
            onClick={() => go(i)}
            onKeyDown={(e) => cycle(e, i, views.length, go)}
          >
            {scene === i && (
              <motion.span
                className={s.active}
                layoutId={id + "selected"}
                transition={transition}
              />
            )}
            <span>{label}</span>
          </button>
        ))}
      </div>
      <div role="tabpanel" id={id + "panel"} aria-labelledby={id + scene}>
        <Artwork scene={scene} ready={ready} busy={busy} />
        <motion.div
          layout={reduce ? false : "size"}
          transition={transition}
          role="status"
          aria-atomic="true"
        >
          <motion.div
            key={scene + phase}
            initial={{ opacity: 0, y: reduce ? 0 : 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={transition}
          >
            <h2 className={s.heading}>
              {ready && scene === 0
                ? results.length + (results.length === 1 ? " matching project" : " matching projects")
                : view[ready ? 4 : 1]}
            </h2>
            <p className={s.caption}>
              {busy
                ? view[7]
                : phase === "error"
                  ? "This action failed. Try again."
                  : view[ready ? 5 : 2]}
            </p>
          </motion.div>
        </motion.div>
        {ready && scene === 0 && (
          <ul>
            {results.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        )}
        <motion.button
          layout={reduce ? false : "position"}
          transition={transition}
          className={s.primary}
          type="button"
          aria-disabled={busy}
          aria-busy={busy}
          onClick={() => void act()}
        >
          {busy ? view[7] : view[ready ? 6 : 3]}
        </motion.button>
      </div>
    </section>
  );
}
export function EmptyStatesPreview() {
  return (
    <div className={s.frame}>
      <EmptyStates />
    </div>
  );
}
