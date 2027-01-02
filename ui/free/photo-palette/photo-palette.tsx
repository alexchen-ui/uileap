"use client";
import {
  useState,
  useId,
  useRef,
  useEffect,
  useLayoutEffect,
  type PointerEvent,
} from "react";
import { AnimatePresence, motion, LayoutGroup } from "motion/react";
import { Minus, Plus, Pin, ImagePlus } from "lucide-react";
import { Button } from "../button/button";
import { Card } from "../card/card";
import { CopyButton } from "../copy-button/copy-button";
import { Flip, useBound } from "../interaction";
import { durations, instant, presets } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import {
  readPixels,
  hex,
  photoPalette,
  clamp,
  bestPair,
  mask,
  type PhotoColor,
  type Point,
} from "./colors";
export {
  readPixels,
  photoPalette,
  contrastOf,
  bestPair,
  type PhotoColor,
  type Point,
} from "./colors";
import "./photo-palette.css";
type Props = {
  src: string;
  alt: string;
  title?: string;
  ratio?: number;
  count?: number;
  defaultCount?: number;
  onCountChange?: (count: number) => void;
  value?: PhotoColor[];
  defaultValue?: PhotoColor[];
  onValueChange?: (colors: PhotoColor[]) => void;
  picked?: string | null;
  defaultPicked?: string | null;
  onPick?: (color: string | null) => void;
  onCopied?: (color: string) => void;
  onUpload?: (file: File) => void;
  translate?: (s: string) => string;
  className?: string;
};
const center = { x: 0.5, y: 0.5 };
const unit = (v: number) => Math.min(1, Math.max(0, v));
const pct = (x: number) => Math.round(100 * x) + "%";
function sample(img: HTMLImageElement, ratio: number) {
  const w = Math.min(img.naturalWidth, img.naturalHeight * ratio),
    h = w / ratio,
    sx = (img.naturalWidth - w) / 2,
    sy = (img.naturalHeight - h) / 2;
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round((300 * w) / Math.max(w, h)));
  canvas.height = Math.max(1, Math.round((300 * h) / Math.max(w, h)));
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.drawImage(img, sx, sy, w, h, 0, 0, canvas.width, canvas.height);
  const data = context.getImageData(0, 0, canvas.width, canvas.height);
  const pixels = readPixels(data);
  if (!pixels.length) throw Error("empty");
  const pixel = document
    .createElement("canvas")
    .getContext("2d", { willReadFrequently: true })!;
  function colorAt(at: Point) {
    const x = Math.min(Math.ceil(sx + w) - 1, Math.floor(sx + at.x * w)),
      y = Math.min(Math.ceil(sy + h) - 1, Math.floor(sy + at.y * h));
    pixel.clearRect(0, 0, 1, 1);
    pixel.drawImage(img, x, y, 1, 1, 0, 0, 1, 1);
    const point = readPixels(pixel.getImageData(0, 0, 1, 1))[0];
    return point ? hex(point) : null;
  }
  return { data, pixels, colorAt };
}
export function PhotoPalette(props: Props) {
  return <Palette key={props.src + "|" + props.ratio} {...props} />;
}
function Palette({
  src,
  alt,
  title,
  ratio = 4 / 3,
  count,
  defaultCount = 5,
  onCountChange,
  value,
  defaultValue = [],
  onValueChange,
  picked,
  defaultPicked = null,
  onPick,
  onCopied,
  onUpload,
  translate: t = (s) => s,
  className = "",
}: Props) {
  const groupId = useId();
  const [amount, change] = useBound(count, defaultCount, onCountChange);
  const n = clamp(amount),
    aspect = Number.isFinite(ratio) && ratio > 0 ? ratio : 4 / 3;
  const [colors, save] = useBound(value, defaultValue, onValueChange);
  const [lit, pick] = useBound(picked, defaultPicked, onPick);
  const [source, load] = useState<ReturnType<typeof sample>>(),
    [failure, fail] = useState<"cors" | "empty" | "broken" | null>(
      src ? null : "broken",
    );
  const [cursor, move] = useState<Point | null>(null),
    [notice, say] = useState(""),
    [tab, setTab] = useState(0);
  const particles = useRef<HTMLCanvasElement>(null);
  const cover = useRef<HTMLDivElement>(null),
    cluster = useRef<ImageData | null>(null),
    bar = useRef<HTMLDivElement>(null),
    file = useRef<HTMLInputElement>(null),
    toolbar = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion(),
    tr = reduced ? instant : presets.smooth;
  const selected = colors.find((x) => x.color === lit),
    current =
      selected ??
      colors.reduce<PhotoColor | undefined>(
        (a, b) => (!a || b.share > a.share ? b : a),
        undefined,
      );
  const pair = bestPair(colors);
  const point = cursor ?? selected?.at;
  const shade = point && source?.colorAt(point);
  const isolate = selected && !selected.at && !cursor;
  const lastCount = useRef(n);
  function recompute(
    data: NonNullable<typeof source>,
    size: number,
    pins: PhotoColor[],
  ) {
    const next = photoPalette(data.pixels, size, pins);
    save(next);
    if (lit && !next.some((x) => x.color === lit)) pick(null);
  }
  useEffect(() => {
    if (lastCount.current === n || !source) return;
    lastCount.current = n;
    recompute(
      source,
      n,
      colors.filter((c) => c.at),
    );
  }, [n, source]);
  useLayoutEffect(() => {
    if (!source || !selected || !cover.current) return;
    const { data } = source;
    const frame = new ImageData(
      new Uint8ClampedArray(data.data),
      data.width,
      data.height,
    );
    mask(frame, colors, selected.color);
    cluster.current = frame;
    const c = cover.current.querySelector<HTMLCanvasElement>(
      'canvas[data-mask="' + selected.color + '"]',
    );
    if (c && isolate) {
      c.width = data.width;
      c.height = data.height;
      c.getContext("2d")?.putImageData(frame, 0, 0);
    }
  }, [source, colors, selected, isolate]);
  // Use visible pixels of the selected cluster, including disconnected patches.
  useLayoutEffect(() => {
    const canvas = particles.current,
      strip = bar.current,
      image = cover.current;
    if (
      !canvas ||
      !strip ||
      !image ||
      !selected ||
      !source ||
      reduced ||
      cursor
    )
      return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const w = (canvas.width = canvas.clientWidth),
      h = (canvas.height = canvas.clientHeight);
    const { data } = source;
    const frame = cluster.current;
    if (!frame) return;
    const candidates: number[] = [];
    for (let i = 0; i < frame.data.length; i += 4)
      if (data.data[i + 3] && !frame.data[i + 3]) candidates.push(i / 4);
    const left = colors
      .slice(0, colors.indexOf(selected))
      .reduce((v, c) => v + c.share, 0);
    const end = strip.offsetTop + strip.offsetHeight / 2;
    const count = Math.min(520, candidates.length);
    const dots = Array.from({ length: count }, (_, i) => {
      const pos = candidates[Math.floor((i * candidates.length) / count)];
      return {
        x: (((pos % data.width) + 0.5) * w) / data.width,
        y:
          ((Math.floor(pos / data.width) + 0.5) * image.offsetHeight) /
          data.height,
        target: (w * (left + Math.random() * selected.share)) / 100,
        delay: Math.random() * 0.32,
        drift: (Math.random() - 0.5) * 22,
        size: 1.5 + Math.random() * 1.5,
      };
    });
    let id = 0;
    const start = performance.now();
    function draw(now: number) {
      const t = unit((now - start) / (durations.spin * 1000));
      ctx!.clearRect(0, 0, w, h);
      if (t >= 1) return;
      ctx!.fillStyle = selected!.color;
      for (const d of dots) {
        const u = unit((t - d.delay) / 0.68);
        if (!u || u >= 1) continue;
        const k = u * u * (3 - 2 * u);
        ctx!.globalAlpha = Math.min(1, u * 6, (1 - u) * 7);
        ctx!.fillRect(
          d.x + (d.target - d.x) * k + d.drift * Math.sin(u * Math.PI),
          d.y + (end - d.y) * u * u,
          d.size,
          d.size,
        );
      }
      id = requestAnimationFrame(draw);
    }
    id = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(id);
      ctx.clearRect(0, 0, w, h);
    };
  }, [selected?.color, source, reduced, !!cursor]);
  function resize(next: number) {
    if (clamp(next) === n) return;
    change(clamp(next));
    move(null);
  }
  function toggle(index: number) {
    const c = colors[index];
    move(null);
    setTab(index);
    pick(lit === c.color ? null : c.color);
  }
  function take(at: Point) {
    if (!source) return;
    const color = source.colorAt(at);
    if (!color) {
      move(null);
      say(t("Choose a visible pixel"));
      return;
    }
    const pins = colors.filter((c) => c.at && c.color !== color);
    pins.push({ color, share: 0, at });
    const next = photoPalette(source.pixels, n, pins);
    save(next);
    pick(color);
    move(null);
    setTab(
      Math.max(
        0,
        next.findIndex((c) => c.color === color),
      ),
    );
    say(t("Picked") + " " + color);
  }
  function remove(c: PhotoColor) {
    if (!c.at) return;

    const pins = colors.filter((x) => x.at && x.color !== c.color);
    save(
      source
        ? photoPalette(source.pixels, n, pins)
        : colors.filter((x) => x.color !== c.color),
    );
    pick(null);
    move(null);
    say(t("Removed") + " " + c.color);
    setTab(0);
    requestAnimationFrame(() =>
      toolbar.current?.querySelector("button")?.focus({ preventScroll: true }),
    );
  }
  function position(e: PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    return {
      x: unit((e.clientX - r.left) / r.width),
      y: unit((e.clientY - r.top) / r.height),
    };
  }
  const countLabel = t("Number of colors");
  return (
    <Card
      className={"pp-card " + className}
      title={title ?? t("Colors from this photo")}
      description={t("Pick a color from the photo.")}
    >
      <div className="pp-body">
        <div className="pp-counter">
          <Button
            variant="ghost"
            iconOnly
            size="sm"
            tabIndex={-1}
            disabled={n === 3}
            aria-label={t("One color fewer")}
            onClick={() => resize(n - 1)}
          >
            <Minus size={14} />
          </Button>
          <span
            role="spinbutton"
            tabIndex={0}
            aria-label={countLabel}
            aria-valuenow={n}
            aria-valuemin={3}
            aria-valuemax={8}
            onKeyDown={(e) => {
              const v = (
                {
                  Home: 3,
                  End: 8,
                  ArrowUp: n + 1,
                  ArrowRight: n + 1,
                  ArrowDown: n - 1,
                  ArrowLeft: n - 1,
                } as Record<string, number>
              )[e.key];
              if (v !== undefined) {
                e.preventDefault();
                resize(v);
              }
            }}
          >
            <Flip>{n}</Flip>
          </span>
          <Button
            variant="ghost"
            iconOnly
            size="sm"
            tabIndex={-1}
            disabled={n === 8}
            aria-label={t("One color more")}
            onClick={() => resize(n + 1)}
          >
            <Plus size={14} />
          </Button>
        </div>
        <div className="pp-stage">
          <div
            ref={cover}
            className="pp-photo"
            style={{ aspectRatio: aspect }}
            role="slider"
            aria-label={t("Take a color from the photo") + " · " + alt}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round((point ?? center).x * 100)}
            aria-valuetext={
              point
                ? pct(point.x) + ", " + pct(point.y) + " " + (shade ?? "")
                : t("Use arrows to position the picker")
            }
            aria-disabled={!source}
            tabIndex={source ? 0 : -1}
            onPointerDown={(e) => {
              if (!source || e.button !== 0) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              move(position(e));
            }}
            onPointerMove={(e) => {
              if (source && e.currentTarget.hasPointerCapture(e.pointerId))
                move(position(e));
            }}
            onPointerCancel={() => move(null)}
            onPointerUp={(e) => {
              if (source && e.currentTarget.hasPointerCapture(e.pointerId))
                take(position(e));
            }}
            onKeyDown={(e) => {
              const a = cursor ?? selected?.at ?? center,
                d = e.shiftKey ? 0.1 : 0.01;
              if (e.key === "Escape") {
                move(null);
                return;
              }
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                take(a);
                return;
              }
              const delta = (
                {
                  ArrowUp: [0, -d],
                  ArrowDown: [0, d],
                  ArrowLeft: [-d, 0],
                  ArrowRight: [d, 0],
                } as Record<string, number[]>
              )[e.key];
              if (delta) {
                e.preventDefault();
                move({ x: unit(a.x + delta[0]), y: unit(a.y + delta[1]) });
              }
            }}
          >
            {failure !== "broken" && (
              <img
                key={failure ?? "source"}
                src={src}
                alt={alt}
                crossOrigin={failure ? undefined : "anonymous"}
                draggable={false}
                onLoad={(e) => {
                  if (failure) return;
                  try {
                    const data = sample(e.currentTarget, aspect);
                    load(data);
                    if (!colors.length) recompute(data, n, []);
                  } catch (e) {
                    fail(
                      e instanceof Error && e.message === "empty"
                        ? "empty"
                        : "cors",
                    );
                  }
                }}
                onError={() => fail(failure ? "broken" : "cors")}
              />
            )}
            {failure === "broken" && (
              <span>{t("Could not load this photo")}</span>
            )}
            <AnimatePresence initial={false}>
              <motion.canvas
                data-mask={isolate ? selected.color : undefined}
                aria-hidden
                key={isolate ? selected.color : "plain"}
                initial={{ opacity: 0 }}
                animate={{ opacity: isolate ? 1 : 0 }}
                exit={{
                  opacity: 0,
                  transition: reduced
                    ? instant
                    : { duration: durations.swap + durations.instant },
                }}
                transition={reduced ? instant : { duration: durations.swap }}
              />
            </AnimatePresence>
            {point && source && (
              <>
                <span
                  className="pp-ring"
                  style={{
                    left: pct(point.x),
                    top: pct(point.y),
                    background: shade ?? "transparent",
                  }}
                />
                <span
                  className="pp-tip"
                  style={{
                    left: "clamp(48px," + pct(point.x) + ",100% - 48px)",
                    top: pct(point.y),
                    transform:
                      point.y < 0.24
                        ? "translate(-50%,16px)"
                        : "translate(-50%,calc(-100% - 16px))",
                  }}
                >
                  <i style={{ background: shade ?? "transparent" }} />
                  {shade ?? t("Transparent")}
                </span>
              </>
            )}
          </div>
          {!reduced && (
            <canvas ref={particles} aria-hidden className="pp-burst" />
          )}
          <div className="pp-strip" ref={bar} aria-hidden>
            {colors.map((c, i) => (
              <motion.span
                key={i}
                initial={false}
                animate={{
                  width: pct(c.share / 100),
                  backgroundColor: c.color,
                }}
                transition={tr}
                onClick={() => toggle(i)}
              />
            ))}
          </div>
        </div>
        {failure === "empty" && (
          <p role="alert">{t("No visible pixels. Choose another photo.")}</p>
        )}
        {failure === "cors" && (
          <p role="alert">
            {t("Cannot read these pixels. Use a local image or enable CORS.")}
          </p>
        )}
        <LayoutGroup id={groupId}>
          {!!colors.length && (
            <div
              ref={toolbar}
              className="pp-swatches"
              role="toolbar"
              aria-label={t("Photo colors")}
              style={
                {
                  "--small":
                    colors.length > 5
                      ? Math.ceil(colors.length / 2)
                      : colors.length,
                } as React.CSSProperties
              }
            >
              {colors.map((c, i) => (
                <motion.button
                  type="button"
                  key={i}
                  aria-label={
                    c.color +
                    ", " +
                    c.share +
                    "%" +
                    (c.at ? ", " + t("picked") : "")
                  }
                  aria-pressed={c === selected}
                  tabIndex={Math.min(tab, colors.length - 1) === i ? 0 : -1}
                  onClick={() => toggle(i)}
                  onFocus={() => setTab(i)}
                  onKeyDown={(e) => {
                    if (e.key === "Delete") {
                      remove(c);
                      return;
                    }
                    const j = (
                      {
                        ArrowLeft: i - 1,
                        ArrowUp: i - 1,
                        ArrowRight: i + 1,
                        ArrowDown: i + 1,
                        Home: 0,
                        End: colors.length - 1,
                      } as Record<string, number>
                    )[e.key];
                    if (j !== undefined) {
                      e.preventDefault();
                      toolbar.current
                        ?.querySelectorAll("button")
                        [(j + colors.length) % colors.length]?.focus();
                    }
                  }}
                >
                  {c === selected && (
                    <motion.span
                      layoutId={reduced ? undefined : "active"}
                      className="pp-back"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={tr}
                    />
                  )}
                  <span>{c.color}</span>
                  <span>
                    <i style={{ background: c.color }} />
                    {c.share}%{c.at && <Pin size={10} />}
                  </span>
                </motion.button>
              ))}
            </div>
          )}
        </LayoutGroup>
        {pair && (
          <div
            className="pp-pair"
            style={
              pair.contrast >= 4.5
                ? { background: pair.background, color: pair.text }
                : undefined
            }
          >
            {pair.text} {t("on")} {pair.background} ·{" "}
            {Math.floor(pair.contrast * 10) / 10}:1 ·{" "}
            {pair.contrast >= 4.5 ? t("AA for text") : t("Low contrast")}
          </div>
        )}
        <div className="pp-actions">
          {onUpload && (
            <>
              <input
                hidden
                type="file"
                accept="image/*"
                ref={file}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) onUpload(f);
                  e.target.value = "";
                }}
              />
              <Button
                variant="ghost"
                size="sm"
                iconOnly
                aria-label={t("Choose photo")}
                title={t("Choose photo")}
                onClick={() => file.current?.click()}
              >
                <ImagePlus size={16} />
              </Button>
            </>
          )}
          <span style={{ flex: 1 }} />
          {selected?.at && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => remove(selected)}
            >
              {t("Remove")}
            </Button>
          )}
          {current && (
            <CopyButton
              key={current.color}
              label={t("Copy") + " " + current.color}
              value={current.color}
              onCopied={() => {
                onCopied?.(current.color);
              }}
            />
          )}
        </div>
        <span className="pp-sr" role="status">
          {notice}
        </span>
      </div>
    </Card>
  );
}
