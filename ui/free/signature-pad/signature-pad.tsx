"use client";
import { useEffect, useRef, useState, useId, type PointerEvent } from "react";
import {
  Undo2,
  Redo2,
  Play,
  Square,
  Eraser,
  Download,
  Check,
  X,
  RotateCcw,
} from "lucide-react";
import { motion } from "motion/react";
import { Button } from "../button/button";
import { durations, instant, presets } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import s from "./signature-pad.module.css";

const colors = { black: "#181818", blue: "#1957bf", violet: "#693bb9" };
const sizes = { fine: 3.4, medium: 5.6, bold: 8.4 };
export type InkColor = keyof typeof colors;
export type InkWidth = keyof typeof sizes;
export type InkPoint = { x: number; y: number; p: number; t: number };
export type InkStroke = {
  id: string;
  color: InkColor;
  width: InkWidth;
  points: InkPoint[];
  at: number;
};
export type SignaturePadProps = {
  signer?: string;
  hint?: string;
  defaultColor?: InkColor;
  defaultWidth?: InkWidth;
  onChange?: (strokes: InkStroke[]) => void;
  fileName?: string;
  label?: string;
  className?: string;
};
type Vec = [number, number];
export type OutlineOptions = {
  size: number;
  thinning?: number;
  streamline?: number;
  simulatePressure?: boolean;
  taperStart?: number;
  taperEnd?: number;
  last?: boolean;
};
export function getStrokeOutline(
  points: InkPoint[],
  {
    size,
    thinning = 0.68,
    streamline = 0.36,
    simulatePressure = true,
    taperStart = 8,
    taperEnd = 12,
    last = true,
  }: OutlineOptions,
) {
  const left: Vec[] = [],
    right: Vec[] = [];
  let radius = size / 2,
    dist = 0;
  const path = points.map((v, i) => {
    const prev = points[i - 1] ?? v,
      step = Math.hypot(v.x - prev.x, v.y - prev.y);
    dist += step;
    const force =
      v.p >= 0
        ? v.p
        : simulatePressure
          ? 0.18 + 0.76 / (1 + step / Math.max(1, v.t - prev.t))
          : 0.5;
    radius += 0.45 * (size * (0.5 + thinning * (force - 0.5)) - radius);
    const f = i === points.length - 1 ? 0 : streamline;
    return {
      x: v.x * (1 - f) + prev.x * f,
      y: v.y * (1 - f) + prev.y * f,
      radius,
      dist,
    };
  });
  if (dist < 0.1 && path.length)
    return Array.from({ length: 16 }, (_, i): Vec => [
      path[0].x + Math.cos((i * Math.PI) / 8) * radius,
      path[0].y + Math.sin((i * Math.PI) / 8) * radius,
    ]);
  path.forEach(({ x, y, radius: r, dist: d }, i) => {
    const a = path[i - 1] ?? path[i],
      b = path[i + 1] ?? path[i];
    const angle = Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2;
    const w =
      r *
      (0.3 +
        0.7 *
          Math.min(
            1,
            taperStart ? d / taperStart : 1,
            last && taperEnd ? (dist - d) / taperEnd : 1,
          ));
    const dx = w * Math.cos(angle),
      dy = w * Math.sin(angle);
    left.push([x + dx, y + dy]);
    right.push([x - dx, y - dy]);
  });
  return left.concat(right.reverse());
}
export function outlineToPath(v: Vec[]) {
  if (!v.length) return "";
  const mid = (i: number) => {
    const a = v[i],
      b = v[(i + 1) % v.length];
    return (a[0] + b[0]) / 2 + "," + (a[1] + b[1]) / 2;
  };
  return (
    "M" +
    mid(v.length - 1) +
    v.map((pt, i) => "Q" + pt.join(",") + " " + mid(i)).join("") +
    "Z"
  );
}
export function strokePath(
  stroke: Pick<InkStroke, "width" | "points">,
  upTo = Infinity,
) {
  return outlineToPath(
    getStrokeOutline(
      stroke.points.filter((p) => p.t <= upTo),
      {
        size: sizes[stroke.width],
        last: upTo >= stroke.points[stroke.points.length - 1]?.t,
      },
    ),
  );
}
function crop(ink: InkStroke[]) {
  let x = Infinity,
    y = Infinity,
    r = -Infinity,
    b = -Infinity;
  for (const line of ink)
    for (const p of line.points) {
      x = Math.min(x, p.x);
      y = Math.min(y, p.y);
      r = Math.max(r, p.x);
      b = Math.max(b, p.y);
    }
  if (!Number.isFinite(x)) throw Error("No ink");
  return {
    x: x - 14,
    y: y - 14,
    w: Math.ceil(r - x) + 28,
    h: Math.ceil(b - y) + 28,
  };
}
export function signatureToSvg(ink: InkStroke[]) {
  if (!ink.length) return "";
  const { x, y, w, h } = crop(ink);
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    w +
    '" height="' +
    h +
    '" viewBox="' +
    [x, y, w, h].join(" ") +
    '">' +
    ink
      .map(
        (line) =>
          '<path fill="' +
          colors[line.color] +
          '" d="' +
          strokePath(line) +
          '"/>',
      )
      .join("") +
    "</svg>"
  );
}
export async function signatureToPng(ink: InkStroke[], scale = 3) {
  const { x, y, w, h } = crop(ink),
    el = document.createElement("canvas");
  el.width = w * scale;
  el.height = h * scale;
  const ctx = el.getContext("2d");
  if (!ctx) throw Error("No canvas");
  ctx.scale(scale, scale);
  ctx.translate(-x, -y);
  for (const line of ink) {
    ctx.fillStyle = colors[line.color];
    ctx.fill(new Path2D(strokePath(line)));
  }
  return new Promise<Blob>((resolve, reject) =>
    el.toBlob((blob) =>
      blob ? resolve(blob) : reject(Error("Export failed")),
    ),
  );
}
function inkPath(line: InkStroke, t = Infinity) {
  return <path key={line.id} data-ink={line.color} d={strokePath(line, t)} />;
}
export function SignaturePad({
  signer,
  hint = "Sign here",
  defaultColor = "black",
  defaultWidth = "medium",
  onChange,
  fileName = "signature",
  label = "Signature pad",
  className = "",
}: SignaturePadProps) {
  const uid = useId(),
    reduce = useReducedMotion();
  const [color, setColor] = useState(defaultColor),
    [width, setWidth] = useState(defaultWidth);
  const [timeline, setTimeline] = useState<InkStroke[][]>([[]]),
    [index, setIndex] = useState(0),
    ink = timeline[index];
  const [writing, write] = useState(false),
    [wipe, clearWipe] = useState(false),
    [clock, tick] = useState<number | null>(null),
    [status, say] = useState("");
  const current = useRef<{ line: InkStroke; pointer: number } | null>(null),
    live = useRef<SVGPathElement>(null),
    frame = useRef(0),
    timer = useRef(0);
  const busy = writing || wipe,
    playing = clock !== null;
  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      clearTimeout(timer.current);
    },
    [],
  );
  function stop() {
    cancelAnimationFrame(frame.current);
    tick(null);
    if (playing) say("Replay stopped");
  }
  function commit(next: InkStroke[], msg: string, target?: number) {
    stop();
    if (target === undefined) {
      const list = timeline
        .slice(Math.max(0, index - 59), index + 1)
        .concat([next]);
      setTimeline(list);
      setIndex(list.length - 1);
    } else setIndex(target);
    say(msg + ". " + next.length + " strokes.");
    onChange?.(next);
  }
  function travel(step: number) {
    const i = index + step;
    if (!busy && timeline[i])
      commit(timeline[i], step < 0 ? "Undo" : "Redo", i);
  }
  function clear() {
    if (busy || !ink.length) return;
    stop();
    if (reduce) {
      commit([], "Cleared");
      return;
    }
    clearWipe(true);
    timer.current = window.setTimeout(() => {
      clearWipe(false);
      commit([], "Cleared");
    }, durations.considered * 2000);
  }
  function sample(e: PointerEvent<HTMLDivElement>) {
    const d = current.current;
    if (!d || d.pointer !== e.pointerId) return;
    const rect = e.currentTarget.getBoundingClientRect(),
      events = e.nativeEvent.getCoalescedEvents?.();
    for (const v of events?.length ? events : [e.nativeEvent]) {
      const x = ((v.clientX - rect.left) * 600) / rect.width,
        y = ((v.clientY - rect.top) * 260) / rect.height;
      const prev = d.line.points.at(-1);
      if (prev && Math.hypot(prev.x - x, prev.y - y) < 0.65) continue;
      d.line.points.push({
        x,
        y,
        t: Math.max(0, v.timeStamp - d.line.at),
        p: v.pointerType === "pen" && v.pressure ? v.pressure : -1,
      });
    }
    live.current?.setAttribute(
      "d",
      outlineToPath(
        getStrokeOutline(d.line.points, {
          size: sizes[d.line.width],
          last: false,
        }),
      ),
    );
  }
  function finish(e: PointerEvent<HTMLDivElement>, cancel = false) {
    const d = current.current;
    if (!d || d.pointer !== e.pointerId) return;
    if (!cancel) sample(e);
    current.current = null;
    write(false);
    live.current?.removeAttribute("d");
    if (!cancel) commit([...ink, d.line], "Stroke added");
  }
  let end = 0;
  const offsets = ink.map((line, i) => {
    const start =
      end +
      (i
        ? Math.min(
            360,
            Math.max(
              0,
              line.at - ink[i - 1].at - (ink[i - 1].points.at(-1)?.t ?? 0),
            ),
          )
        : 0);
    end = start + Math.max(90, line.points.at(-1)?.t ?? 0);
    return start;
  });
  function replay() {
    if (playing) return stop();
    say("Replaying signature");
    const start = performance.now();
    function draw(now: number) {
      const elapsed = (now - start) * Math.max(1, end / 3200);
      if (elapsed >= end) {
        tick(null);
        say("Replay finished");
        return;
      }
      tick(elapsed);
      frame.current = requestAnimationFrame(draw);
    }
    draw(start);
  }
  async function download(kind: "PNG" | "SVG") {
    try {
      const blob =
        kind === "PNG"
          ? await signatureToPng(ink)
          : new Blob([signatureToSvg(ink)], { type: "image/svg+xml" });
      const a = document.createElement("a");
      a.download = fileName + "." + kind.toLowerCase();
      a.href = URL.createObjectURL(blob);
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 3000);
      say(kind + " downloaded");
    } catch {
      say("Download failed. Try again.");
    }
  }
  function group<T extends string>(
    title: string,
    choices: T[],
    value: T,
    change: (v: T) => void,
  ) {
    return (
      <div role="radiogroup" aria-label={title} className={s.group}>
        {choices.map((key, i) => {
          const text =
            key[0].toUpperCase() +
            key.slice(1) +
            (title === "Ink color" ? " ink" : "");
          const dot = sizes[key as InkWidth] || 16;
          return (
            <button
              type="button"
              key={key}
              role="radio"
              aria-checked={key === value}
              tabIndex={key === value ? 0 : -1}
              title={text}
              aria-label={text}
              onClick={() => {
                change(key);
                say(text + " selected");
              }}
              onKeyDown={(e) => {
                if (e.defaultPrevented || e.nativeEvent.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || !e.key.startsWith("Arrow")) return;
                e.stopPropagation();
                e.preventDefault();
                const next =
                  (i +
                    choices.length +
                    (["ArrowRight", "ArrowDown"].includes(e.key) ? 1 : -1)) %
                  choices.length;
                const node = e.currentTarget.parentElement!.children[
                  next
                ] as HTMLButtonElement;
                node.click();
                node.focus();
              }}
            >
              {key === value && (
                <motion.span
                  className={s.mark}
                  layoutId={uid + title}
                  transition={reduce ? instant : presets.snappy}
                />
              )}
              <span
                className={s.dot}
                data-ink={key}
                style={{ width: dot, height: dot }}
              />
            </button>
          );
        })}
      </div>
    );
  }
  const actions = [
    ["Undo", Undo2, () => travel(-1), !index],
    ["Redo", Redo2, () => travel(1), index === timeline.length - 1],
    [
      playing ? "Stop replay" : "Replay signature",
      playing ? Square : Play,
      replay,
      !ink.length,
    ],
    ["Clear signature", Eraser, clear, !ink.length],
  ] as const;
  return (
    <div
      className={"ms-format " + s.root + " " + className}
      onKeyDown={(e) => {
        if (e.key === "Escape") stop();
      }}
    >
      <div
        className={s.pad}
        role="img"
        tabIndex={0}
        aria-roledescription="signature pad"
        aria-label={
          label + ". " + ink.length + " stroke" + (ink.length === 1 ? "" : "s")
        }
        aria-describedby={uid}
        onKeyDown={(e) => {
          if (e.defaultPrevented || e.nativeEvent.isComposing || e.altKey) return;
          const key = e.key.toLowerCase();
          if ((e.ctrlKey || e.metaKey) && ["z", "y"].includes(key)) {
            e.preventDefault();
            e.stopPropagation();
            travel(e.shiftKey || key === "y" ? 1 : -1);
          } else if (!e.ctrlKey && !e.metaKey && !e.shiftKey && ["Delete", "Backspace"].includes(e.key)) {
            e.stopPropagation();
            e.preventDefault();
            clear();
          }
        }}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button || busy || current.current) return;
          stop();
          e.currentTarget.focus({ preventScroll: true });
          e.currentTarget.setPointerCapture(e.pointerId);
          current.current = {
            pointer: e.pointerId,
            line: {
              id: uid + e.timeStamp,
              at: e.timeStamp,
              points: [],
              color,
              width,
            },
          };
          write(true);
          sample(e);
        }}
        onPointerMove={sample}
        onPointerUp={(e) => finish(e)}
        onPointerCancel={(e) => finish(e, true)}
        onLostPointerCapture={(e) => finish(e, true)}
      >
        <span className={s.rule}>
          <X size={14} />
          {signer}
        </span>
        {!ink.length && !writing && (
          <motion.span
            className={s.hint}
            initial={{ opacity: 0, filter: reduce ? "none" : "blur(4px)" }}
            animate={{ opacity: 1, filter: "none" }}
            transition={{ duration: durations.fast }}
          >
            {hint}
          </motion.span>
        )}
        <motion.svg
          viewBox="0 0 600 260"
          animate={{ clipPath: wipe ? "inset(0 0 0 100%)" : "inset(0 0 0 0%)" }}
          transition={wipe ? { duration: durations.considered * 2 } : instant}
        >
          {ink.map((line, i) => {
            if (!playing) return inkPath(line);
            const t = clock - offsets[i];
            if (t < 0) return null;
            const pt = line.points.filter((p) => p.t <= t).at(-1);
            return (
              <g key={line.id}>
                {inkPath(line, t)}
                {!reduce && pt && t <= (line.points.at(-1)?.t ?? 0) && (
                  <circle data-ink={line.color} cx={pt.x} cy={pt.y} r={5} />
                )}
              </g>
            );
          })}
          <path ref={live} data-ink={color} />
        </motion.svg>
        {wipe && (
          <motion.span
            className={s.edge}
            initial={{ left: "0%" }}
            animate={{ left: "100%" }}
            transition={{ duration: durations.considered * 2 }}
          />
        )}
      </div>
      <div className={s.row}>
        {group("Ink color", Object.keys(colors) as InkColor[], color, setColor)}
        {group(
          "Stroke width",
          Object.keys(sizes) as InkWidth[],
          width,
          setWidth,
        )}
        <div className={s.group}>
          {actions.map(([name, Icon, run, off]) => (
            <button
              type="button"
              key={
                name.includes("replay") || name.includes("Replay")
                  ? "play"
                  : name
              }
              disabled={busy || off}
              title={name}
              aria-label={name}
              onClick={run}
            >
              <Icon size={17} />
            </button>
          ))}
        </div>
      </div>
      <div className={s.save}>
        Save as
        {(["PNG", "SVG"] as const).map((kind) => (
          <Button
            key={kind}
            size="sm"
            variant="secondary"
            aria-label={"Download " + kind}
            disabled={busy || !ink.length}
            onClick={() => download(kind)}
          >
            <Download size={14} />
            {kind}
          </Button>
        ))}
      </div>
      <span id={uid} className={s.sr}>
        Control or Command Z to undo, Shift Z with the same modifier to redo,
        Delete to clear, Escape to stop replay.
      </span>
      <span
        role="status"
        className={status.includes("failed") ? undefined : s.sr}
      >
        {status}
      </span>
    </div>
  );
}

export function SignaturePadPreview() {
  const [lines, update] = useState<InkStroke[]>([]),
    [state, set] = useState("edit"),
    timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <div className={s.demo}>
      {state === "signed" ? (
        <>
          <div className={s.pad}>
            <span className={s.rule}>Emma Collins</span>
            <svg viewBox="0 0 600 260">
              {lines.map((line) => inkPath(line))}
            </svg>
          </div>
          <div className={s.save}>
            <Check size={16} />
            Signed
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                set("edit");
                update([]);
              }}
            >
              <RotateCcw size={14} />
              Sign again
            </Button>
          </div>
        </>
      ) : (
        <>
          <fieldset disabled={state !== "edit"} inert={state !== "edit"}>
            <SignaturePad signer="Emma Collins" onChange={update} />
          </fieldset>
          <Button
            loading={state === "saving"}
            loadingLabel="Signing"
            disabled={!lines.length}
            onClick={() => {
              set("saving");
              timer.current = window.setTimeout(() => set("signed"), 650);
            }}
          >
            Sign
          </Button>
        </>
      )}
    </div>
  );
}
