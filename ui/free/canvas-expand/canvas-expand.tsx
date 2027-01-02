"use client";
import {
  useId,
  useState,
  useRef,
  useEffect,
  type ReactNode,
  type PointerEvent,
} from "react";
import { Card } from "../card/card";
import { Button } from "../button/button";
import { Progress } from "../progress/progress";
import { Badge } from "../badge/badge";
import { Alert } from "../alert/alert";
import { RadioCards } from "../radio-cards/radio-cards";
import { StatusDot } from "../status-dot/status-dot";
import { SegmentedControl } from "../segmented-control/segmented-control";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles,
  Move,
  Undo2,
  Download,
  RotateCw,
  ImagePlus,
  X,
} from "lucide-react";

import { instant, presets, durations, easeOut } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "./canvas-expand.css";

type Translate = (s: string) => string;
const identity: Translate = (s) => s;

export type ExpandAspect = "16:9" | "9:16" | "1:1" | "4:3" | "3:4" | "21:9";
export type ExpandPosition = readonly [number, number];
export type ExpandVariation = {
  id: string;
  src: string;
  label?: string;
  tint?: string;
};
export type ExpandStatus =
  | "framing"
  | "queued"
  | "expanding"
  | "done"
  | "failed";
type Props = {
  src: string;
  alt: string;
  width: number;
  height: number;
  model?: ReactNode;
  aspects?: readonly ExpandAspect[];
  aspect?: ExpandAspect | null;
  defaultAspect?: ExpandAspect | null;
  onAspectChange?: (aspect: ExpandAspect) => void;
  position?: ExpandPosition;
  defaultPosition?: ExpandPosition;
  onPositionChange?: (position: ExpandPosition) => void;
  zoom?: number;
  status?: ExpandStatus;
  progress?: number;
  eta?: number;
  variations?: readonly ExpandVariation[];
  selectedId?: string;
  defaultSelectedId?: string;
  onSelectedChange?: (id: string) => void;
  onExpand?: (aspect: ExpandAspect, position: ExpandPosition) => void;
  onCancel?: () => void;
  onUndo?: () => void;
  onDownload?: (variation: ExpandVariation) => void;
  error?: string;
  locale?: string;
  translate?: Translate;
  className?: string;
};
const choices: ExpandAspect[] = ["16:9", "9:16", "1:1", "4:3"];
const center: ExpandPosition = [50, 50];
const clamp = (x: number, initial = 50) =>
  Number.isFinite(x) ? Math.max(0, Math.min(100, x)) : initial;
function ratio(label: ExpandAspect) {
  const [x, y] = label.split(":").map(Number);
  return x / y;
}
export function expandSize(
  width: number,
  height: number,
  aspect: ExpandAspect | null,
  zoom = 0.8,
) {
  const r = aspect ? ratio(aspect) : width / height;
  const h = aspect
    ? Math.max(height, width / r) /
      Math.max(0.1, Math.min(1, Number.isFinite(zoom) ? zoom : 0.8))
    : height;
  return {
    width: Math.max(1, Math.round(h * r)),
    height: Math.max(1, Math.round(h)),
  };
}
const percent = (v: number) => v + "%";
export function CanvasExpand({
  src,
  alt,
  width,
  height,
  model,
  aspects = choices,
  aspect,
  defaultAspect = null,
  onAspectChange,
  position,
  defaultPosition = center,
  onPositionChange,
  zoom = 0.8,
  status = "framing",
  progress = 0,
  eta,
  variations = [],
  selectedId,
  defaultSelectedId,
  onSelectedChange,
  onExpand,
  onCancel,
  onUndo,
  onDownload,
  error,
  locale = "en",
  translate: t = identity,
  className = "",
}: Props) {
  const group = useId(),
    reduced = useReducedMotion();
  const [frame, setFrame] = useState(defaultAspect),
    [at, setAt] = useState(defaultPosition),
    [selected, pick] = useState(defaultSelectedId);
  const [moving, move] = useState(false),
    [broken, fail] = useState<string | null>(null);
  const available = aspects.length ? aspects : choices;
  const target = aspect === undefined ? frame : aspect;
  const current = target && available.includes(target) ? target : null;
  const pos = position ?? at,
    x = clamp(pos[0]),
    y = clamp(pos[1]);
  const chosen =
    variations.find((v) => v.id === (selectedId ?? selected)) ?? variations[0];
  const invalid = !(
    width > 0 &&
    height > 0 &&
    Number.isFinite(width + height) &&
    src
  );
  const size = expandSize(
    invalid ? 1 : width,
    invalid ? 1 : height,
    current,
    zoom,
  );
  const ratioOut = size.width / size.height;
  const fw = Math.min(88, 88 * ratioOut * 0.75),
    fh = Math.min(88, 88 / (ratioOut * 0.75));
  const pw = invalid ? fw : (fw * width) / size.width,
    ph = invalid ? fh : (fh * height) / size.height;
  const left = (100 - fw) / 2,
    top = (100 - fh) / 2,
    dx = fw - pw,
    dy = fh - ph;
  const busy = status === "queued" || status === "expanding";
  const pct = status === "queued" ? 0 : Math.round(clamp(progress, 0));
  const missing = status === "done" && (!chosen?.src || !current);
  const badPhoto = invalid || broken === src;
  const failed =
    badPhoto ||
    status === "failed" ||
    missing ||
    !!(chosen && broken === chosen.src && status === "done");
  const done = status === "done" && !failed;
  const focus = useRef<HTMLDivElement>(null);
  const dragging = useRef<{
    id: number;
    cx: number;
    cy: number;
    x: number;
    y: number;
    w: number;
    h: number;
    last: ExpandPosition;
  } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const clear = () => clearTimeout(timer.current);
  useEffect(() => {
    clear();
    dragging.current = null;
    move(false);
    return clear;
  }, [src, current, status]);
  function place(next: ExpandPosition) {
    if (position === undefined) setAt(next);
    onPositionChange?.(next);
  }
  function choose(a: ExpandAspect) {
    if (busy || badPhoto || current === a) return;
    clear();
    fail(null);
    if (aspect === undefined) setFrame(a);
    onAspectChange?.(a);
    if (done) onExpand?.(a, [x, y]);
  }
  function submit() {
    if (busy || badPhoto) return;
    clear();
    fail(null);
    if (current) onExpand?.(current, [x, y]);
  }
  function drag(e: PointerEvent<HTMLDivElement>) {
    const d = dragging.current;
    if (!d || d.id !== e.pointerId) return;
    const next: ExpandPosition = [
      d.w ? clamp(d.x + ((e.clientX - d.cx) * 100) / d.w) : d.x,
      d.h ? clamp(d.y + ((e.clientY - d.cy) * 100) / d.h) : d.y,
    ];
    if (next[0] === d.last[0] && next[1] === d.last[1]) return;
    move(true);
    d.last = next;
    place(next);
  }
  function release(e: PointerEvent<HTMLDivElement>, cancel = false) {
    const d = dragging.current;
    if (!d || d.id !== e.pointerId) return;
    if (!cancel) drag(e);
    dragging.current = null;
    move(false);
    if (cancel) place([d.x, d.y]);
    else if (done && current && (d.x !== d.last[0] || d.y !== d.last[1]))
      onExpand?.(current, d.last);
  }
  const f = (n: number) =>
    new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(n);
  const dims = (w: number, h: number) => f(w) + " × " + f(h);
  const spring = reduced || moving ? instant : presets.smooth;
  const fade = reduced
    ? instant
    : { duration: durations.considered, ease: easeOut };
  const image =
    !!current &&
    !failed &&
    !moving &&
    (done || status === "expanding") &&
    chosen?.src;
  const caption = failed
    ? badPhoto
      ? t("Image unavailable")
      : missing
        ? t("No result returned")
        : error || t("Expansion failed")
    : busy
      ? t(
          status === "queued"
            ? "Waiting to start"
            : pct < 25
              ? "Reading edges"
              : pct < 78
                ? "Filling margins"
                : "Blending edges",
        )
      : done
        ? chosen?.label || t("Expanded")
        : t(current ? "Drag the photo into place." : "Choose a frame size.");
  const light = busy && !reduced && !failed;
  const label = (v: ExpandVariation, i: number) =>
    v.label || t("Version") + " " + f(i + 1);
  // RadioCards uses its title as the selection key. Keep the public API ID-based.
  const titles = new Set<string>();
  const versions = variations.map((v, i) => {
    const name = label(v, i);
    let title = name;
    let suffix = i + 1;
    while (titles.has(title)) title = name + " (" + f(suffix++) + ")";
    titles.add(title);
    return {
      id: v.id,
      title,
      icon: (
        <span className="ce-sample" aria-hidden="true">
          <img src={v.src} alt="" />
          <i style={{ background: v.tint }} />
        </span>
      ),
    };
  });
  return (
    <div className={"ce-root " + className}>
      <Card
        className="ce-card"
        aria-label={t("Canvas expand")}
        title={
          <span className="ce-title">
            <Sparkles className="ce-mark" size={18} aria-hidden />
            {t("Canvas expand")}
            {model && <Badge size="sm">{model}</Badge>}
          </span>
        }
        description={
          <span className="ce-size">
            {invalid ? "—" : dims(width, height)}
            {current && !invalid && <b> → {dims(size.width, size.height)}</b>}
          </span>
        }
      >
        <div className="ce-ratios">
          <SegmentedControl
            label={t("Frame size")}
            value={current ?? ""}
            disabled={busy || badPhoto}
            onChange={(value) => {
              const next = available.find((a) => a === value);
              if (next) choose(next);
            }}
            options={available.map((a) => ({
              label: a,
              accessory: (
                <i
                  className="ce-aspect-icon"
                  aria-hidden="true"
                  style={{
                    aspectRatio: ratio(a),
                    width: Math.min(14, 14 * ratio(a)),
                  }}
                />
              ),
            }))}
          />
        </div>
        <div className="ce-stage" ref={focus}>
          <motion.div
            className="ce-frame"
            data-open={!!current}
            data-busy={busy}
            initial={false}
            animate={{
              width: percent(fw),
              height: percent(fh),
              left: percent(left),
              top: percent(top),
            }}
            transition={spring}
          >
            <AnimatePresence initial={false}>
              {image && (
                <motion.div
                  className="ce-result"
                  key={chosen.id}
                  initial={{ opacity: 0 }}
                  animate={{
                    opacity: 1,
                    filter: light
                      ? "blur(" + Math.min(9, (100 - pct) * 0.22) + "px)"
                      : "blur(0px)",
                  }}
                  exit={{ opacity: 0 }}
                  transition={fade}
                >
                  <img
                    alt=""
                    src={chosen.src}
                    onError={() => fail(chosen.src)}
                  />
                  <span style={{ background: chosen.tint }} />
                </motion.div>
              )}
            </AnimatePresence>
            {busy && (
              <div
                className="ce-fill"
                aria-hidden="true"
                style={{ opacity: reduced ? 0 : Math.min(1, (100 - pct) / 25) }}
              >
                <svg width="100%" height="100%">
                  <filter id={group + "-noise"}>
                    <feTurbulence
                      baseFrequency=".74"
                      numOctaves="2"
                      type="fractalNoise"
                    />
                    <feColorMatrix type="saturate" values="0" />
                  </filter>
                  <rect
                    width="100%"
                    height="100%"
                    filter={`url(#${group}-noise)`}
                  />
                </svg>
              </div>
            )}
            {light && (
              <motion.div
                className="ce-wave"
                aria-hidden="true"
                initial={false}
                animate={{
                  left: percent(x * (1 - pw / fw) * (1 - pct / 100)),
                  top: percent(y * (1 - ph / fh) * (1 - pct / 100)),
                  width: percent((pw / fw) * 100 + (1 - pw / fw) * pct),
                  height: percent((ph / fh) * 100 + (1 - ph / fh) * pct),
                  opacity: pct > 92 ? 0 : 1,
                }}
                transition={fade}
              />
            )}
            {current &&
              !done &&
              !busy &&
              !failed &&
              [0, 1, 2, 3].map((i) => <i className="ce-dot" key={i} />)}
          </motion.div>
          {!badPhoto && (
            <motion.div
              className="ce-photo"
              data-ready={done && !moving}
              data-moving={moving}
              data-edit={!!current && !busy && !failed}
              role={current ? "application" : undefined}
              tabIndex={current && !busy && !failed ? 0 : undefined}
              aria-label={
                current
                  ? t(
                      "Move photo with arrows. Shift moves farther. Home centers it.",
                    )
                  : undefined
              }
              aria-describedby={current ? group + "-state" : undefined}
              initial={false}
              animate={{
                width: percent(pw),
                height: percent(ph),
                left: percent(left + (dx * x) / 100),
                top: percent(top + (dy * y) / 100),
              }}
              transition={spring}
              onPointerDown={(e) => {
                if (
                  !current ||
                  busy ||
                  failed ||
                  e.button !== 0 ||
                  dragging.current
                )
                  return;
                clear();
                const r = focus.current!.getBoundingClientRect();
                e.currentTarget.setPointerCapture(e.pointerId);
                dragging.current = {
                  id: e.pointerId,
                  cx: e.clientX,
                  cy: e.clientY,
                  x,
                  y,
                  w: (r.width * dx) / 100,
                  h: (r.height * dy) / 100,
                  last: [x, y],
                };
              }}
              onPointerMove={drag}
              onPointerUp={(e) => release(e)}
              onPointerCancel={(e) => release(e, true)}
              onLostPointerCapture={(e) => release(e, true)}
              onKeyDown={(e) => {
                if (!current || busy || failed || dragging.current) return;
                const k = e.key,
                  d = e.shiftKey ? 20 : 5;
                if (
                  k !== "Home" &&
                  !["ArrowLeft", "ArrowRight", "ArrowDown", "ArrowUp"].includes(
                    k,
                  )
                )
                  return;
                e.preventDefault();
                const next: ExpandPosition =
                  k === "Home"
                    ? center
                    : [
                        clamp(
                          x +
                            (k === "ArrowRight"
                              ? d
                              : k === "ArrowLeft"
                                ? -d
                                : 0),
                        ),
                        clamp(
                          y +
                            (k === "ArrowDown" ? d : k === "ArrowUp" ? -d : 0),
                        ),
                      ];
                if (next[0] === x && next[1] === y) return;
                place(next);
                if (done) {
                  clear();
                  timer.current = setTimeout(
                    () => onExpand?.(current, next),
                    240,
                  );
                }
              }}
            >
              <img
                src={src}
                alt={alt}
                draggable={false}
                onError={() => fail(src)}
                style={{
                  opacity:
                    done && !moving
                      ? 0
                      : !reduced && image && pct > 76
                        ? (100 - pct) / 24
                        : 1,
                }}
              />
              {current && !busy && !done && !failed && !moving && (
                <Badge className="ce-drag" pill icon={<Move />}>
                  {t("Drag")}
                </Badge>
              )}
            </motion.div>
          )}
          {failed && (
            <div className="ce-error">
              <Alert tone="danger" title={caption} />
            </div>
          )}
        </div>
        <div className="ce-status" role="status" id={group + "-state"}>
          {!failed && (
            <>
              {caption}{" "}
              {status === "expanding"
                ? f(Math.floor(pct / 10) * 10) + "%"
                : current
                  ? current + " " + f(x) + "%, " + f(y) + "%"
                  : ""}
            </>
          )}
        </div>
        <footer className="ce-footer">
          <div className="ce-feedback">
            {done ? (
              <div className="ce-options">
                <RadioCards
                  label={t("Variations")}
                  name={group + "-versions"}
                  layout="grid"
                  value={
                    versions.find((option) => option.id === chosen.id)?.title
                  }
                  options={versions}
                  onChange={(title) => {
                    const choice = versions.find(
                      (option) => option.title === title,
                    );
                    if (!choice) return;
                    if (selectedId === undefined) pick(choice.id);
                    onSelectedChange?.(choice.id);
                  }}
                />
              </div>
            ) : failed ? (
              <span>{t("Check your image")}</span>
            ) : status === "queued" ? (
              <StatusDot
                status="busy"
                label={caption}
                color="var(--studio-fill)"
                announce={false}
              />
            ) : busy ? (
              <Progress label={caption} value={pct} />
            ) : (
              <span className="ce-hint">
                <ImagePlus size={16} aria-hidden />
                {caption}
              </span>
            )}
          </div>
          <div className="ce-actions">
            {failed && !busy ? (
              !badPhoto &&
              onExpand &&
              current && (
                <Button onClick={submit}>
                  <RotateCw size={16} />
                  {t("Retry")}
                </Button>
              )
            ) : busy ? (
              <>
                {!failed &&
                  status === "expanding" &&
                  eta !== undefined &&
                  Number.isFinite(eta) && (
                    <span className="ce-eta">
                      {f(Math.max(0, eta))}
                      {t("s left")}
                    </span>
                  )}
                {onCancel && (
                  <Button variant="secondary" onClick={onCancel}>
                    <X size={16} />
                    {t("Cancel")}
                  </Button>
                )}
              </>
            ) : done ? (
              <>
                {onUndo && (
                  <Button
                    variant="secondary"
                    onClick={() => {
                      clear();
                      onUndo();
                    }}
                  >
                    <Undo2 size={16} />
                    {t("Undo")}
                  </Button>
                )}
                {onDownload && (
                  <Button onClick={() => onDownload(chosen)}>
                    <Download size={16} />
                    {t("Download")}
                  </Button>
                )}
              </>
            ) : (
              <Button disabled={!current || !onExpand} onClick={submit}>
                <Sparkles size={16} />
                {t("Expand")}
              </Button>
            )}
          </div>
        </footer>
      </Card>
    </div>
  );
}
