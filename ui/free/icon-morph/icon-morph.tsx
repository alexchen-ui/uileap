"use client";
import { type SVGProps, useState, useEffect, useRef } from "react";
import { motion, MotionConfig } from "motion/react";
import { useReducedMotion } from "../../use-reduced-motion";
import { durations, instant, presets } from "../../motion";
import "../foundation.css";
import s from "./icon-morph.module.css";
const types = [
  "menu",
  "play",
  "plus",
  "copy",
  "theme",
  "chevron",
  "bell",
  "heart",
] as const;
export type IconMorphName = (typeof types)[number];
export type IconMorphIconProps = Omit<
  SVGProps<SVGSVGElement>,
  "children" | "ref" | "name"
> & { state?: boolean; size?: number };
export type ChevronIconProps = IconMorphIconProps & {
  turn?: number;
  pointing?: "down" | "right";
};
export type IconMorphProps = ChevronIconProps & { name: IconMorphName };
export function IconMorph({
  name,
  state = false,
  size = 24,
  strokeWidth = 1.75,
  turn = 180,
  pointing = "down",
  ...props
}: IconMorphProps) {
  const quiet = useReducedMotion(),
    on = state,
    was = useRef(on),
    [pulse, burst] = useState(0);
  useEffect(() => {
    if (on && !was.current && !quiet) burst((i) => i + 1);
    was.current = on;
  }, [on, quiet]);
  const tick = (
    <motion.path
      initial={false}
      animate={{ pathLength: on ? 1 : 0, opacity: on ? 1 : 0 }}
      d="M5 12l4.5 4.5L19 7"
    />
  );
  const dots = Array.from({ length: 8 }, (_, i) => i * 45);
  return (
    <MotionConfig transition={quiet ? instant : presets.responsive}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        {...props}
        aria-hidden
        focusable="false"
      >
        {name === "menu" ? (
          [-1, 0, 1].map((i) => (
            <motion.path
              key={i}
              initial={false}
              d="M4 12H20"
              animate={{
                y: on ? 0 : i * 6,
                rotate: on ? i * 45 : 0,
                opacity: on && !i ? 0 : 1,
              }}
            />
          ))
        ) : name === "chevron" ? (
          <motion.path
            initial={false}
            animate={{
              rotate: (pointing === "right" ? -90 : 0) + (on ? turn : 0),
            }}
            d="M5 9l7 7 7-7"
          />
        ) : name === "play" ? (
          [0, 1].map((i) => (
            <motion.path
              key={i}
              fill="currentColor"
              stroke="none"
              initial={false}
              animate={{
                d: on
                  ? i
                    ? "M14 4L18 4L18 20L14 20Z"
                    : "M6 4L10 4L10 20L6 20Z"
                  : i
                    ? "M12 7.5L20 12L20 12L12 16.5Z"
                    : "M6 4L12 7.5L12 16.5L6 20Z",
              }}
            />
          ))
        ) : name === "plus" ? (
          <motion.path
            initial={false}
            animate={{
              d: on ? "M5 12L9 16M9 16L19 6" : "M4 12L20 12M12 4L12 20",
            }}
          />
        ) : name === "copy" ? (
          <>
            <motion.g
              initial={false}
              animate={{ opacity: on ? 0 : 1, scale: on ? 0.6 : 1 }}
            >
              <rect x="9" y="9" width="12" height="12" rx="2" />
              <path d="M6 15H5Q3 15 3 13V5Q3 3 5 3H13Q15 3 15 5V6" />
            </motion.g>
            {tick}
          </>
        ) : name === "theme" ? (
          <>
            <motion.g
              initial={false}
              animate={{
                rotate: on ? 60 : 0,
                scale: on ? 0.5 : 1,
                opacity: on ? 0 : 1,
              }}
            >
              <circle cx="12" cy="12" r="4" />
              {dots.map((d) => (
                <path
                  key={d}
                  transform={"rotate(" + d + " 12 12)"}
                  d="M12 2v2"
                />
              ))}
            </motion.g>
            <motion.path
              initial={false}
              animate={{ opacity: on ? 1 : 0, scale: on ? 1 : 0.3 }}
              d="M10 3A9 9 0 1 0 21 14 8 8 0 0 1 10 3Z"
            />
          </>
        ) : name === "bell" ? (
          <>
            <motion.g
              key={pulse}
              initial={{ rotate: 0 }}
              animate={{
                rotate: on && pulse && !quiet ? [0, 19, -17, 11, -7, 0] : 0,
              }}
              transition={quiet ? instant : { duration: durations.considered }}
            >
              <path d="M4 17q2-3 2-7a6 6 0 1 1 12 0q0 4 2 7ZM10 20q2 2 4 0" />
            </motion.g>
            <motion.path
              initial={false}
              animate={{ pathLength: on ? 0 : 1, opacity: on ? 0 : 1 }}
              d="M3 3l18 18"
            />
          </>
        ) : (
          <>
            <motion.path
              fill="currentColor"
              d="M12 21C10 19 2 14 2 8A5.5 5.5 0 0 1 12 5 5.5 5.5 0 0 1 22 8C22 14 14 19 12 21Z"
              initial={false}
              animate={{ fillOpacity: on ? 1 : 0, scale: on ? 1.04 : 1 }}
            />
            {on &&
              !!pulse &&
              !quiet &&
              dots.map((d) => (
                <g key={pulse + "-" + d} transform={"rotate(" + d + " 12 12)"}>
                  <motion.circle
                    stroke="none"
                    fill="currentColor"
                    cx={12}
                    r={1}
                    initial={{ cy: 7, opacity: 1 }}
                    animate={{ cy: 0, opacity: 0 }}
                    transition={{ duration: durations.considered }}
                  />
                </g>
              ))}
          </>
        )}
      </svg>
    </MotionConfig>
  );
}
export function MenuIcon(props: IconMorphIconProps) {
  return <IconMorph {...props} name="menu" />;
}
export function PlayPauseIcon(props: IconMorphIconProps) {
  return <IconMorph {...props} name="play" />;
}
export function PlusCheckIcon(props: IconMorphIconProps) {
  return <IconMorph {...props} name="plus" />;
}
export function CopyCheckIcon(props: IconMorphIconProps) {
  return <IconMorph {...props} name="copy" />;
}
export function SunMoonIcon(props: IconMorphIconProps) {
  return <IconMorph {...props} name="theme" />;
}
export function ChevronIcon(props: ChevronIconProps) {
  return <IconMorph {...props} name="chevron" />;
}
export function BellIcon(props: IconMorphIconProps) {
  return <IconMorph {...props} name="bell" />;
}
export function HeartIcon(props: IconMorphIconProps) {
  return <IconMorph {...props} name="heart" />;
}
export function IconMorphPreview() {
  const [values, set] = useState(types.map((t) => t === "bell")),
    [message, note] = useState(""),
    timer = useRef<number>(undefined);
  const request = useRef(0);
  useEffect(() => () => {
    request.current++;
    clearTimeout(timer.current);
  }, []);
  const names = [
    ["Menu", "Menu open"],
    ["Paused", "Playing"],
    ["Add to list", "Added"],
    ["Copy", "Copied"],
    ["Light", "Dark"],
    ["Show details", "Hide details"],
    ["Alerts off", "Alerts on"],
    ["128 likes", "129 likes"],
  ];
  const labels = [
    ["Open menu", "Close menu"],
    ["Play", "Pause"],
    ["Add to list", "Remove from list"],
    ["Copy install command", "Copy again"],
    ["Switch tile to dark", "Switch tile to light"],
    names[5],
    ["Turn alerts on", "Turn alerts off"],
    ["Like", "Unlike"],
  ];
  async function change(i: number) {
    if (i === 3) {
      const id = ++request.current;
      clearTimeout(timer.current);
      try {
        await navigator.clipboard.writeText(
          "npx shadcn@latest add https://uileap.dev/r/icon-morph.json",
        );
        if (id !== request.current) return;
        note("Copied install command");
        set((a) => a.map((v, j) => j === 3 || v));
      } catch {
        if (id !== request.current) return;
        note("Copy failed. Try again.");
        set((a) => a.map((v, j) => (j === 3 ? false : v)));
      }
      timer.current = window.setTimeout(() => {
        set((a) => a.map((v, j) => (j === 3 ? false : v)));
        note("");
      }, 1800);
    } else set((a) => a.map((v, j) => (j === i ? !v : v)));
  }
  return (
    <div className={s.panel}>
      {types.map((name, i) => (
        <button
          type="button"
          data-invert={i === 4 && values[i]}
          aria-label={labels[i][+values[i]]}
          aria-pressed={i === 3 ? undefined : values[i]}
          key={name}
          onClick={() => change(i)}
        >
          <IconMorph name={name} size={20} state={values[i]} />
          {names[i][+values[i]]}
        </button>
      ))}
      <span role="status">{message}</span>
    </div>
  );
}
