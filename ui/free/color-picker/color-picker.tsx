"use client";
import { useAnchoredPanel } from "../use-anchored-panel";
import { Pipette } from "lucide-react";
import { Field } from "../field";

import * as React from "react";
import { AnimatePresence, motion, Reorder } from "motion/react";
import { useReducedMotion } from "../../use-reduced-motion";
import { easeOut, instant, presets, timing } from "../../motion";
import "../foundation.css";
import styles from "./color-picker.module.css";

export type ColorFormat = "hex" | "rgb" | "hsl" | "oklch";

export interface Hsva {
  /** Hue in degrees [0, 360]. */
  h: number;
  /** Saturation [0, 1]. */
  s: number;
  /** Value/brightness [0, 1]. */
  v: number;
  /** Alpha [0, 1]. */
  a: number;
}

export interface ColorSwatch {
  id: string;
  color: string;
}

export interface ColorPickerProps {
  /** Controlled color in hex, rgb(), hsl(), or oklch(). */
  value?: string;
  /** Initial uncontrolled color. Defaults to `"#2F6BFF"`. */
  defaultValue?: string;
  /** Called with uppercase hex (`#RRGGBB`, or `#RRGGBBAA` when alpha < 1). */
  onValueChange?: (hex: string) => void;
  /** Background color used for the WCAG contrast readout. Defaults to `"#FFFFFF"`. */
  background?: string;
  /** Swatch label (e.g. "Accent"). Defaults to `"Color"`. */
  label?: string;
  /** Controlled saved swatches. */
  swatches?: ColorSwatch[];
  /** Initial uncontrolled saved swatches. */
  defaultSwatches?: ColorSwatch[];
  /** Called when swatches are added, reordered, or removed. */
  onSwatchesChange?: (swatches: ColorSwatch[]) => void;
  /** Maximum saved swatches before dropping the oldest. Defaults to `7`. */
  maxSwatches?: number;
  /** Initial display format in the text field. Defaults to `"hex"`. */
  defaultFormat?: ColorFormat;
  /** Optional root class name. */
  className?: string;
}

const FORMATS: ColorFormat[] = ["hex", "rgb", "hsl", "oklch"];

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function hsvaToRgba({ h, s, v, a }: Hsva): [number, number, number, number] {
  const c = v * s;
  const hh = (((h % 360) + 360) % 360) / 60;
  const x = c * (1 - Math.abs((hh % 2) - 1));
  let r = 0;
  let g = 0;
  let b = 0;
  if (hh < 1) [r, g, b] = [c, x, 0];
  else if (hh < 2) [r, g, b] = [x, c, 0];
  else if (hh < 3) [r, g, b] = [0, c, x];
  else if (hh < 4) [r, g, b] = [0, x, c];
  else if (hh < 5) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  const m = v - c;
  return [
    Math.round((r + m) * 255),
    Math.round((g + m) * 255),
    Math.round((b + m) * 255),
    clamp(a, 0, 1),
  ];
}

function rgbaToHsva(
  r255: number,
  g255: number,
  b255: number,
  a = 1,
  fallbackHue = 0,
): Hsva {
  const r = clamp(r255, 0, 255) / 255;
  const g = clamp(g255, 0, 255) / 255;
  const b = clamp(b255, 0, 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = fallbackHue;
  if (d > 1e-6) {
    if (max === r) h = 60 * (((g - b) / d) % 6);
    else if (max === g) h = 60 * ((b - r) / d + 2);
    else h = 60 * ((r - g) / d + 4);
    if (h < 0) h += 360;
  }
  const s = max === 0 ? 0 : d / max;
  return { h, s, v: max, a: clamp(a, 0, 1) };
}

export function toHex(hsva: Hsva): string {
  const [r, g, b, a] = hsvaToRgba(hsva);
  const hex2 = (n: number) => n.toString(16).padStart(2, "0").toUpperCase();
  const base = `#${hex2(r)}${hex2(g)}${hex2(b)}`;
  if (a < 0.995) {
    return `${base}${hex2(Math.round(a * 255))}`;
  }
  return base;
}

export function parseColor(input: string, hue = 0): Hsva | null {
  const raw = input.trim();
  if (!raw) return null;

  // Hex: #RGB, #RGBA, #RRGGBB, #RRGGBBAA
  const hexMatch = raw.match(
    /^#?([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i,
  );
  if (hexMatch) {
    const h = hexMatch[1];
    if (h.length === 3 || h.length === 4) {
      const r = parseInt(h[0] + h[0], 16);
      const g = parseInt(h[1] + h[1], 16);
      const b = parseInt(h[2] + h[2], 16);
      const a = h.length === 4 ? parseInt(h[3] + h[3], 16) / 255 : 1;
      return rgbaToHsva(r, g, b, a, hue);
    }
    const r = parseInt(h.slice(0, 2), 16);
    const g = parseInt(h.slice(2, 4), 16);
    const b = parseInt(h.slice(4, 6), 16);
    const a = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
    return rgbaToHsva(r, g, b, a, hue);
  }

  // rgb() / rgba()
  const rgbMatch = raw.match(
    /^rgba?\(\s*([\d.]+)\s*[,\s]\s*([\d.]+)\s*[,\s]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i,
  );
  if (rgbMatch) {
    const r = Number(rgbMatch[1]);
    const g = Number(rgbMatch[2]);
    const b = Number(rgbMatch[3]);
    let a = 1;
    if (rgbMatch[4]) {
      a = rgbMatch[4].endsWith("%")
        ? parseFloat(rgbMatch[4]) / 100
        : parseFloat(rgbMatch[4]);
    }
    return rgbaToHsva(r, g, b, a, hue);
  }

  // hsl() / hsla()
  const hslMatch = raw.match(
    /^hsla?\(\s*([\d.]+)(?:deg)?\s*[,\s]\s*([\d.]+)%\s*[,\s]\s*([\d.]+)%(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i,
  );
  if (hslMatch) {
    const hh = ((Number(hslMatch[1]) % 360) + 360) % 360;
    const ss = clamp(Number(hslMatch[2]) / 100, 0, 1);
    const ll = clamp(Number(hslMatch[3]) / 100, 0, 1);
    let a = 1;
    if (hslMatch[4]) {
      a = hslMatch[4].endsWith("%")
        ? parseFloat(hslMatch[4]) / 100
        : parseFloat(hslMatch[4]);
    }
    const v = ll + ss * Math.min(ll, 1 - ll);
    const s = v === 0 ? 0 : 2 * (1 - ll / v);
    return { h: hh, s, v, a: clamp(a, 0, 1) };
  }

  // oklch(L C H / A)
  const oklchMatch = raw.match(
    /^oklch\(\s*([\d.]+%?)\s+([\d.]+)\s+([\d.]+)(?:deg)?(?:\s*\/\s*([\d.]+%?))?\s*\)$/i,
  );
  if (oklchMatch) {
    const L = oklchMatch[1].endsWith("%")
      ? parseFloat(oklchMatch[1]) / 100
      : parseFloat(oklchMatch[1]);
    const C = parseFloat(oklchMatch[2]);
    const H = (parseFloat(oklchMatch[3]) * Math.PI) / 180;
    const alpha = oklchMatch[4]
      ? oklchMatch[4].endsWith("%")
        ? parseFloat(oklchMatch[4]) / 100
        : parseFloat(oklchMatch[4])
      : 1;
    const aLab = C * Math.cos(H);
    const bLab = C * Math.sin(H);
    const l_ = L + 0.3963377774 * aLab + 0.2158037573 * bLab;
    const m_ = L - 0.1055613458 * aLab - 0.0638541728 * bLab;
    const s_ = L - 0.0894841775 * aLab - 1.291485548 * bLab;
    const l3 = l_ * l_ * l_;
    const m3 = m_ * m_ * m_;
    const s3 = s_ * s_ * s_;
    const linR = +4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3;
    const linG = -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3;
    const linB = -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3;
    const toSrgb = (c: number) => {
      const cl = clamp(c, 0, 1);
      return cl <= 0.0031308
        ? 12.92 * cl
        : 1.055 * Math.pow(cl, 1 / 2.4) - 0.055;
    };
    return rgbaToHsva(
      Math.round(toSrgb(linR) * 255),
      Math.round(toSrgb(linG) * 255),
      Math.round(toSrgb(linB) * 255),
      alpha,
      hue,
    );
  }

  return null;
}

function formatColor(hsva: Hsva, format: ColorFormat): string {
  if (format === "hex") return toHex(hsva);
  const [r, g, b, a] = hsvaToRgba(hsva);
  if (format === "rgb") {
    return a < 0.995
      ? `rgb(${r} ${g} ${b} / ${Math.round(a * 100)}%)`
      : `rgb(${r}, ${g}, ${b})`;
  }
  if (format === "hsl") {
    const l = hsva.v * (1 - hsva.s / 2);
    const s = l === 0 || l === 1 ? 0 : (hsva.v - l) / Math.min(l, 1 - l);
    const h = Math.round(hsva.h);
    const sp = Math.round(s * 100);
    const lp = Math.round(l * 100);
    return a < 0.995
      ? `hsl(${h} ${sp}% ${lp}% / ${Math.round(a * 100)}%)`
      : `hsl(${h}, ${sp}%, ${lp}%)`;
  }
  // OKLCH conversion
  const toLin = (c: number) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  const lr = toLin(r);
  const lg = toLin(g);
  const lb = toLin(b);
  const l = Math.cbrt(
    0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb,
  );
  const m = Math.cbrt(
    0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb,
  );
  const s = Math.cbrt(
    0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb,
  );
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const C = Math.sqrt(A * A + B * B);
  let H = (Math.atan2(B, A) * 180) / Math.PI;
  if (H < 0) H += 360;
  return a < 0.995
    ? `oklch(${L.toFixed(2)} ${C.toFixed(3)} ${Math.round(H)} / ${Math.round(a * 100)}%)`
    : `oklch(${L.toFixed(2)} ${C.toFixed(3)} ${Math.round(H)})`;
}

function relativeLuminance(r: number, g: number, b: number): number {
  const lin = [r, g, b].map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

function contrastRatio(fg: Hsva, bgHex: string): number {
  const bg = parseColor(bgHex) ?? { h: 0, s: 0, v: 1, a: 1 };
  const [fr, fgC, fb, fa] = hsvaToRgba(fg);
  const [br, bgC, bb] = hsvaToRgba(bg);
  const cr = fr * fa + br * (1 - fa);
  const cg = fgC * fa + bgC * (1 - fa);
  const cb = fb * fa + bb * (1 - fa);
  const l1 = relativeLuminance(cr, cg, cb);
  const l2 = relativeLuminance(br, bgC, bb);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

export function ColorPicker({
  value,
  defaultValue = "#2F6BFF",
  onValueChange,
  background = "#FFFFFF",
  label = "Color",
  swatches: controlledSwatches,
  defaultSwatches = [],
  onSwatchesChange,
  maxSwatches = 7,
  defaultFormat = "hex",
  className,
}: ColorPickerProps) {
  const reduced = useReducedMotion();
  const isControlled = value !== undefined;
  const [internalHsva, setInternalHsva] = React.useState<Hsva>(
    () => parseColor(value ?? defaultValue) ?? { h: 222, s: 0.82, v: 1, a: 1 },
  );

  React.useEffect(() => {
    if (isControlled && value) {
      const parsed = parseColor(value, internalHsva.h);
      if (parsed) setInternalHsva(parsed);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isControlled, value]);

  const [open, setOpen] = React.useState(false);
  const [format, setFormat] = React.useState<ColorFormat>(defaultFormat);
  const [draft, setDraft] = React.useState(() =>
    formatColor(internalHsva, defaultFormat),
  );
  const [invalid, setInvalid] = React.useState(false);
  const [internalSwatches, setInternalSwatches] =
    React.useState<ColorSwatch[]>(defaultSwatches);

  const swatches = controlledSwatches ?? internalSwatches;
  const fieldId = React.useId();
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const rootRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (!open) return;
    const outside = (event: Event) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open]);
  const dialogRef = useAnchoredPanel(open, triggerRef);
  const areaRef = React.useRef<HTMLDivElement | null>(null);

  const currentHex = toHex(internalHsva);
  const ratio = contrastRatio(internalHsva, background);
  const wcagGrade =
    ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : ratio >= 3 ? "AA large" : "Fail";

  const commitHsva = React.useCallback(
    (next: Hsva) => {
      setInternalHsva(next);
      setDraft(formatColor(next, format));
      setInvalid(false);
      onValueChange?.(toHex(next));
    },
    [format, onValueChange],
  );

  const updateSwatches = React.useCallback(
    (next: ColorSwatch[]) => {
      if (controlledSwatches === undefined) setInternalSwatches(next);
      onSwatchesChange?.(next);
    },
    [controlledSwatches, onSwatchesChange],
  );

  const [pickError, setPickError] = React.useState(false);
  const picking = React.useRef<AbortController | null>(null);
  React.useEffect(
    () => () => {
      picking.current?.abort();
      picking.current = null;
    },
    [open],
  );
  const pickColor = async () => {
    const Tool = (
      window as Window & {
        EyeDropper?: new () => {
          open: (options: {
            signal: AbortSignal;
          }) => Promise<{ sRGBHex: string }>;
        };
      }
    ).EyeDropper;
    if (!Tool || picking.current) return;
    const controller = new AbortController();
    picking.current = controller;
    setPickError(false);
    try {
      const result = await new Tool().open({ signal: controller.signal });
      const color = parseColor(result.sRGBHex);
      if (color && !controller.signal.aborted) commitHsva(color);
    } catch (error) {
      if (!controller.signal.aborted && (error as Error)?.name !== "AbortError")
        setPickError(true);
    } finally {
      if (picking.current === controller) picking.current = null;
    }
  };
  const handleSaveSwatch = () => {
    const exists = swatches.some(
      (s) => s.color.toUpperCase() === currentHex.toUpperCase(),
    );
    if (exists) return;
    const next = [...swatches, { id: `sw-${Date.now()}`, color: currentHex }];
    updateSwatches(
      next.length > maxSwatches ? next.slice(next.length - maxSwatches) : next,
    );
  };

  const handleCycleFormat = () => {
    const nextFormat = FORMATS[(FORMATS.indexOf(format) + 1) % FORMATS.length];
    setFormat(nextFormat);
    setDraft(formatColor(internalHsva, nextFormat));
    setInvalid(false);
  };

  const handleApplyDraft = () => {
    const parsed = parseColor(draft, internalHsva.h);
    if (!parsed) {
      setInvalid(true);
      return;
    }
    commitHsva(parsed);
  };

  const handleAreaPointer = (clientX: number, clientY: number) => {
    const rect = areaRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const s = clamp((clientX - rect.left) / rect.width, 0, 1);
    const v = clamp(1 - (clientY - rect.top) / rect.height, 0, 1);
    commitHsva({ ...internalHsva, s, v });
  };

  const [r, g, b, a] = hsvaToRgba(internalHsva);
  const rgbaCss = `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`;
  const pureHueHex = toHex({ h: internalHsva.h, s: 1, v: 1, a: 1 });

  return (
    <div
      ref={rootRef}
      className={[styles.root, className ?? ""].filter(Boolean).join(" ")}
      onKeyDown={(e) => {
        if (!open || e.defaultPrevented || e.nativeEvent.isComposing || e.key !== "Escape") return;
        e.stopPropagation();
        e.preventDefault();
        if (draft !== formatColor(internalHsva, format)) {
          setDraft(formatColor(internalHsva, format));
          setInvalid(false);
        } else {
          setOpen(false);
          triggerRef.current?.focus({ preventScroll: true });
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        className={styles.trigger}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          if (!open) {
            setDraft(formatColor(internalHsva, format));
            setInvalid(false);
          }
          setOpen(!open);
        }}
      >
        <span
          className={styles.triggerDot}
          style={{ background: rgbaCss }}
          aria-hidden="true"
        />
        <span className={styles.triggerText}>
          <span className={styles.triggerLabel}>{label}</span>
          <span className={styles.triggerValue}>{currentHex}</span>
        </span>
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-label={`${label} color picker`}
            className={styles.dialog}
            initial={{ opacity: 0, scale: reduced ? 1 : 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: reduced ? 1 : 0.98 }}
            transition={reduced ? instant : { duration: timing.fade, ease: easeOut }}
          >
            <div className={styles.dialogHeader}>
              {typeof window !== "undefined" && "EyeDropper" in window && (
                <button
                  type="button"
                  className={styles.headerBtn}
                  aria-label="Pick a color from the screen"
                  onClick={pickColor}
                >
                  <Pipette size={16} aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                className={styles.headerBtn}
                aria-label="Done"
                onClick={() => {
                  setOpen(false);
                  triggerRef.current?.focus({ preventScroll: true });
                }}
              >
                Done
              </button>
            </div>

            <div className={styles.dialogBody}>
              <div
                ref={areaRef}
                className={styles.area}
                style={{ backgroundColor: pureHueHex }}
                onPointerDown={(e) => {
                  if (!e.isPrimary || e.button !== 0) return;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  handleAreaPointer(e.clientX, e.clientY);
                }}
                onPointerMove={(e) => {
                  if (e.isPrimary && e.currentTarget.hasPointerCapture(e.pointerId)) handleAreaPointer(e.clientX, e.clientY);
                }}
              >
                <div
                  role="slider"
                  aria-roledescription="2D slider"
                  aria-label="Saturation and brightness"
                  aria-valuetext={`Saturation ${Math.round(internalHsva.s * 100)}%, Brightness ${Math.round(internalHsva.v * 100)}%`}
                  tabIndex={0}
                  className={styles.areaThumb}
                  style={{
                    left: `${internalHsva.s * 100}%`,
                    top: `${(1 - internalHsva.v) * 100}%`,
                    background: rgbaCss,
                  }}
                  onKeyDown={(e) => {
                    const step = e.shiftKey ? 0.1 : 0.02;
                    if (e.defaultPrevented || e.nativeEvent.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
                    if (e.key.startsWith("Arrow")) e.stopPropagation();
                    if (e.key === "ArrowRight") {
                      e.preventDefault();
                      commitHsva({
                        ...internalHsva,
                        s: clamp(internalHsva.s + step, 0, 1),
                      });
                    } else if (e.key === "ArrowLeft") {
                      e.preventDefault();
                      commitHsva({
                        ...internalHsva,
                        s: clamp(internalHsva.s - step, 0, 1),
                      });
                    } else if (e.key === "ArrowUp") {
                      e.preventDefault();
                      commitHsva({
                        ...internalHsva,
                        v: clamp(internalHsva.v + step, 0, 1),
                      });
                    } else if (e.key === "ArrowDown") {
                      e.preventDefault();
                      commitHsva({
                        ...internalHsva,
                        v: clamp(internalHsva.v - step, 0, 1),
                      });
                    }
                  }}
                />
              </div>

              <label className={styles.sliderWrap}>
                <span className={styles.srOnly}>Hue</span>
                <input
                  type="range"
                  min={0}
                  max={360}
                  value={Math.round(internalHsva.h)}
                  className={[styles.slider, styles.hueSlider].join(" ")}
                  aria-valuetext={`${Math.round(internalHsva.h)} degrees`}
                  onChange={(e) =>
                    commitHsva({ ...internalHsva, h: Number(e.target.value) })
                  }
                />
              </label>

              <label className={styles.sliderWrap}>
                <span className={styles.srOnly}>Opacity</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(internalHsva.a * 100)}
                  className={[styles.slider, styles.alphaSlider].join(" ")}
                  style={
                    {
                      "--alpha-color": toHex({ ...internalHsva, a: 1 }),
                    } as React.CSSProperties
                  }
                  aria-valuetext={`${Math.round(internalHsva.a * 100)}%`}
                  onChange={(e) =>
                    commitHsva({
                      ...internalHsva,
                      a: Number(e.target.value) / 100,
                    })
                  }
                />
              </label>

              <div
                className={styles.field}
                data-invalid={invalid ? "true" : "false"}
              >
                <button
                  type="button"
                  className={styles.formatBtn}
                  onClick={handleCycleFormat}
                >
                  {format.toUpperCase()}
                </button>
                <Field inline id={fieldId} label="Color value">
                  <input
                    id={fieldId}
                    type="text"
                    className={styles.input}
                    value={draft}
                    aria-label="Color value"
                    aria-invalid={invalid}
                    onChange={(e) => {
                      setDraft(e.target.value);
                      setInvalid(false);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleApplyDraft();
                      }
                    }}
                    onBlur={handleApplyDraft}
                  />
                </Field>
              </div>

              <div className={styles.contrastRow}>
                {ratio >= 4.5 ? (
                  <span
                    className={styles.contrastSample}
                    style={{ color: rgbaCss, background }}
                  >
                    Aa
                  </span>
                ) : (
                  <span
                    className={styles.contrastSample}
                    style={{ background: rgbaCss }}
                    role="img"
                    aria-label="Low contrast color sample"
                  />
                )}
                <span className={styles.contrastText}>
                  {ratio.toFixed(2)}:1 contrast
                </span>
                <span
                  className={styles.wcagBadge}
                  data-grade={wcagGrade === "Fail" ? "fail" : "pass"}
                >
                  {wcagGrade}
                </span>
              </div>

              <div
                className={styles.swatchRow}
                role="group"
                aria-label="Saved swatches"
              >
                <button
                  type="button"
                  className={styles.addSwatchBtn}
                  aria-label="Save current color"
                  onClick={handleSaveSwatch}
                >
                  +
                </button>
                {pickError && <span role="alert">Try again</span>}
                <Reorder.Group
                  as="div"
                  axis="x"
                  className={styles.swatchRow}
                  values={swatches}
                  onReorder={updateSwatches}
                >
                  {swatches.map((sw, idx) => {
                    const selected =
                      sw.color.toUpperCase() === currentHex.toUpperCase();
                    return (
                      <Reorder.Item
                        as="button"
                        value={sw}
                        layout="position"
                        transition={reduced ? instant : presets.smooth}
                        key={sw.id}
                        type="button"
                        aria-pressed={selected}
                        aria-label={`${sw.color}. Press Alt+Arrow to reorder or Delete to remove.`}
                        className={styles.swatchBtn}
                        data-selected={selected ? "true" : "false"}
                        onClick={() => {
                          const parsed = parseColor(sw.color, internalHsva.h);
                          if (parsed) commitHsva(parsed);
                        }}
                        onKeyDown={(e) => {
                          if (e.defaultPrevented || e.nativeEvent.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
                          if (e.key === "Delete" || e.key === "Backspace") {
                            e.preventDefault();
                            updateSwatches(
                              swatches.filter((item) => item.id !== sw.id),
                            );
                          } else if (
                            e.altKey &&
                            e.key === "ArrowLeft" &&
                            idx > 0
                          ) {
                            e.preventDefault();
                            const copy = [...swatches];
                            [copy[idx - 1], copy[idx]] = [
                              copy[idx],
                              copy[idx - 1],
                            ];
                            updateSwatches(copy);
                          } else if (
                            e.altKey &&
                            e.key === "ArrowRight" &&
                            idx < swatches.length - 1
                          ) {
                            e.preventDefault();
                            const copy = [...swatches];
                            [copy[idx + 1], copy[idx]] = [
                              copy[idx],
                              copy[idx + 1],
                            ];
                            updateSwatches(copy);
                          }
                        }}
                      >
                        <span
                          className={styles.swatchDot}
                          style={{ background: sw.color }}
                        />
                      </Reorder.Item>
                    );
                  })}
                </Reorder.Group>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
