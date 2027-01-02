"use client";
import {useId, type ComponentProps} from "react";
import {LayoutGroup} from "motion/react";
import {pressScale, presets as pressPresets, instant as pressInstant} from "../../motion";
import {useReducedMotion as useMotionPreference} from "../../use-reduced-motion";
import "../foundation.css";
import "./focus-timer.css";
import { useEffect, useRef, useState } from "react";
import { motion, MotionConfig } from "motion/react";
import { Play, Pause, RotateCcw } from "lucide-react";
import { presets } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";

function Button({type="button", ...props}: ComponentProps<typeof motion.button>) {
  const reduced = useMotionPreference();
  return <motion.button type={type} {...props} whileTap={reduced || props.disabled ? undefined : {scale:pressScale}}
    transition={reduced ? pressInstant : pressPresets.snappy}/>;
}

export type FocusTimerProps = {
  initialMinutes?: number;
  onComplete?: () => void;
};

export function FocusTimer(props: FocusTimerProps) {
  const id=useId();
  const initial = Number.isFinite(props.initialMinutes)
    ? Math.min(60, Math.max(1, Math.round(props.initialMinutes ?? 25)))
    : 25;
  const complete=useRef(props.onComplete);
  useEffect(()=>{complete.current=props.onComplete},[props.onComplete]);
  const [mins, duration] = useState([initial, 5]),
    [mode, select] = useState(0),
    [running, start] = useState(false),
    [remaining, set] = useState(initial*60);
  const until = useRef(0),
    minutes = mins[mode],
    done = remaining === 0,
    changed = remaining !== minutes * 60;
  const drag = useRef<{ pointer: number; minutes: number; remaining: number } | null>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!running) return;
    function update() {
      const s = Math.max(0, Math.ceil((until.current - Date.now()) / 1000));
      set(s);
      if (!s) { clearInterval(timer); start(false); complete.current?.(); }
    }
    const timer = setInterval(update, 150);
    return () => clearInterval(timer);
  }, [running]);
  function toggle() {
    if (!running) {
      const seconds = remaining || minutes * 60;
      set(seconds);
      until.current = Date.now() + seconds * 1000;
    }
    start(!running);
  }
  function change(n: number) {
    if (running) return;
    const m = Math.max(1, Math.min(60, n));
    duration(mins.map((x, i) => (mode === i ? m : x)));
    set(m * 60);
  }
  const ratio = remaining / 3600,
    angle = ratio * 360;
  function point(e: React.PointerEvent<SVGSVGElement>) {
    const r = e.currentTarget.getBoundingClientRect(),
      dx = e.clientX - r.x - r.width / 2,
      dy = e.clientY - r.y - r.height / 2;
    if (Math.hypot(dx, dy) < r.width * 0.32) return;
    const v = ((Math.atan2(dx, -dy) / Math.PI) * 30 + 60) % 60;
    change(v < 0.5 && minutes > 30 ? 60 : Math.round(v));
  }
  const time = [Math.floor(remaining / 60), remaining % 60]
    .map((x) => String(x).padStart(2, "0"))
    .join(":");
  return (
    <MotionConfig reducedMotion="user"><LayoutGroup id={id}><div className="ul-focus-timer">
    <>
      <div data-ul-draft="panel" aria-label="Session timer" role="group">
        <div className="ul-focus-timer-uld-shell">
          <div className="ul-focus-timer-switch">
            {["Focus", "Break"].map((s, i) => (
              <Button
                key={s}
                disabled={running}
                aria-pressed={mode === i}
                onClick={() => {
                  if (i !== mode) {
                    select(i);
                    set(mins[i] * 60);
                  }
                }}
              >
                {mode === i && (
                  <motion.i layoutId="mode" transition={presets.morph} />
                )}
                <span>{s}</span>
              </Button>
            ))}
          </div>
          <div className={"ul-focus-timer-clock " + (mode ? "ul-focus-timer-green" : "")}>
            <svg
              className="ul-focus-timer-ticks"
              viewBox="0 0 300 300"
              role="slider"
              aria-label="Duration in minutes"
              aria-valuemin={1}
              aria-valuemax={60}
              aria-valuenow={minutes}
              aria-disabled={running}
              tabIndex={running ? -1 : 0}
              onKeyDown={(e) => {
                const next: Record<string, number> = {
                  ArrowRight: minutes + 1,
                  ArrowUp: minutes + 1,
                  ArrowLeft: minutes - 1,
                  ArrowDown: minutes - 1,
                  Home: 1,
                  End: 60,
                  PageUp: minutes + 5,
                  PageDown: minutes - 5,
                };
                if (Object.hasOwn(next, e.key)) {
                  e.preventDefault();
                  change(next[e.key]);
                }
              }}
              style={{
                cursor: running ? "default" : "grab",
                touchAction: running ? "auto" : "none",
              }}
              onPointerDown={(e) => {
                if (running || !e.isPrimary || e.button !== 0) return;
                drag.current = { pointer: e.pointerId, minutes, remaining };
                e.currentTarget.setPointerCapture(e.pointerId);
                point(e);
              }}
              onPointerMove={(e) => {
                if (drag.current?.pointer === e.pointerId) point(e);
              }}
              onPointerCancel={(e) => {
                const saved = drag.current;
                if (saved?.pointer !== e.pointerId) return;
                drag.current = null;
                if (!running) {
                  change(saved.minutes);
                  set(saved.remaining);
                }
              }}
              onLostPointerCapture={(e) => {
                if (drag.current?.pointer === e.pointerId) drag.current = null;
              }}
            >
              <circle
                cx="150"
                cy="150"
                r="126"
                fill="none"
                stroke="var(--ring)"
                strokeWidth="10"
              />
              <motion.circle
                cx="150"
                cy="150"
                r="126"
                transform="rotate(-90 150 150)"
                stroke="currentColor"
                fill="none"
                strokeWidth="10"
                strokeLinecap="round"
                initial={false}
                animate={{ pathLength: ratio, opacity: done ? 0 : 1 }}
                transition={reduced ? { duration: 0 } : presets.snappy}
              />
              {Array.from({ length: 60 }, (_, i) => (
                <line
                  key={i}
                  transform={"rotate(" + 6 * i + " 150 150)"}
                  x1="150"
                  x2="150"
                  y1={i % 5 ? 9 : 4}
                  y2="15"
                  stroke={i < ratio * 60 ? "currentColor" : "var(--mark)"}
                  strokeWidth={i % 5 ? 1.5 : 2.5}
                  strokeLinecap="round"
                />
              ))}
              <motion.circle
                style={{
                  transformOrigin: "150px 150px",
                  transformBox: "view-box",
                }}
                initial={false}
                animate={{ rotate: angle }}
                transition={reduced ? { duration: 0 } : presets.snappy}
                cx={150}
                cy={24}
                r="9"
                stroke="currentColor"
                strokeWidth="4"
                fill="white"
              />
            </svg>
            <div className="ul-focus-timer-readout">
              <div role="timer">{time}</div>
            </div>
          </div>
          <div className="ul-focus-timer-buttons">
            <Button className="ul-focus-timer-primary" onClick={toggle}>
              {running ? <Pause /> : <Play />}
              {running
                ? "Pause"
                : changed && !done
                  ? "Resume"
                  : done
                    ? "Restart"
                    : "Start"}
            </Button>
            <Button
              aria-label="Reset timer"
              onClick={() => {
                start(false);
                set(minutes * 60);
              }}
            >
              <RotateCcw />
            </Button>
          </div>
        </div>
      </div>
    </>
</div></LayoutGroup></MotionConfig>
  );
}
