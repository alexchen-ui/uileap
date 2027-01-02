"use client";
import {useId, type ComponentProps} from "react";
import {LayoutGroup} from "motion/react";
import {pressScale, presets as pressPresets, instant as pressInstant} from "../../motion";
import {useReducedMotion as useMotionPreference} from "../../use-reduced-motion";
import {Field} from "../field";
import "../foundation.css";
import "./shadow-editor.css";
import { useState, useRef, useEffect } from "react";
import { motion, MotionConfig } from "motion/react";
import { Sun, Copy, Check, Layers, RotateCcw } from "lucide-react";


function Button({type="button", ...props}: ComponentProps<typeof motion.button>) {
  const reduced = useMotionPreference();
  return <motion.button type={type} {...props} whileTap={reduced || props.disabled ? undefined : {scale:pressScale}}
    transition={reduced ? pressInstant : pressPresets.snappy}/>;
}

export type ShadowEditorProps = {
  initialAngle?: number;
  onCopy?: (css: string) => void;
};

export function ShadowEditor(props: ShadowEditorProps) {
  const id=useId();
  const [angle, set] = useState(((Math.round(Number.isFinite(props.initialAngle) ? props.initialAngle ?? 315 : 315)%360)+360)%360),
    [blur, soft] = useState(24),
    [status, say] = useState("Copy CSS");
  const drag = useRef(false),
    start = useRef(315);
  const a = (angle * Math.PI) / 180,
    x = Math.round(-Math.sin(a) * 16),
    y = Math.round(Math.cos(a) * 16);
  const shadow = x + "px " + y + "px " + blur + "px rgba(22, 29, 47, 0.24)";
  const css = "box-shadow: " + shadow + ";";
  useEffect(() => {
    say("Copy CSS");
  }, [css]);
  useEffect(() => {
    if (status === "Copied") {
      const t = setTimeout(() => say("Copy CSS"), 1600);
      return () => clearTimeout(t);
    }
  }, [status]);
  async function copy() {
    let ok = false;
    try {
      await navigator.clipboard.writeText(css);
      ok = true;
    } catch {
      const t = document.createElement("textarea");
      const previous = document.activeElement;
      t.style.cssText = "position:fixed;top:0;left:0;opacity:0;pointer-events:none";
      t.value = css;
      document.body.append(t);
      t.select();
      try {
        ok = document.execCommand("copy");
      } catch {}
      t.remove();
      if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
    }
    say(ok ? "Copied" : "Select CSS");
    if (ok) props.onCopy?.(css);
  }
  function point(e: React.PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect(),
      dx = e.clientX - r.left - r.width / 2,
      dy = e.clientY - r.top - r.height / 2;
    if (Math.hypot(dx, dy) < r.width * 0.22) return;
    set((Math.round((Math.atan2(dx, -dy) * 180) / Math.PI) + 360) % 360);
  }
  return (
    <MotionConfig reducedMotion="user"><LayoutGroup id={id}><div className="ul-shadow-editor">
    <section className="ul-shadow-editor-box ul-shadow-editor-light" aria-label="Shadow editor">
      <div className="ul-shadow-editor-line">
        <strong>Shadow</strong>
        <Button
          className="ul-shadow-editor-icon"
          aria-label="Reset shadow"
          onClick={() => {
            set(315);
            soft(24);
          }}
        >
          <RotateCcw />
        </Button>
      </div>
      <div className="ul-shadow-editor-stage">
        <div
          className="ul-shadow-editor-dial"
          role="slider"
          aria-label="Light angle"
          aria-valuemin={0}
          aria-valuemax={359}
          aria-valuenow={angle}
          aria-valuetext={angle + " degrees"}
          tabIndex={0}
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0) return;
            drag.current = true;
            start.current = angle;
            e.currentTarget.setPointerCapture(e.pointerId);
            point(e);
          }}
          onPointerMove={(e) => {
            if (drag.current) point(e);
          }}
          onPointerCancel={() => {
            set(start.current);
            drag.current = false;
          }}
          onLostPointerCapture={() => (drag.current = false)}
          onKeyDown={(e) => {
            const next: Record<string, number> = {
              ArrowRight: angle + 5,
              ArrowUp: angle + 5,
              ArrowDown: angle - 5,
              ArrowLeft: angle - 5,
              Home: 0,
              End: 359,
              Escape: start.current,
            };
            if (Object.hasOwn(next, e.key)) {
              e.preventDefault();
              if (e.key === "Escape") drag.current = false;
              set((next[e.key] + 360) % 360);
            }
          }}
        >
          <div className="ul-shadow-editor-tile" style={{ boxShadow: shadow }}>
            <Layers />
          </div>
          <div
            className="ul-shadow-editor-sun"
            style={{
              left: 50 + 50 * Math.sin(a) + "%",
              top: 50 - 50 * Math.cos(a) + "%",
            }}
          >
            <Sun />
          </div>
        </div>
      </div>
      <label className="ul-shadow-editor-line">
        Blur
        <input
          aria-label="Blur"
          type="range"
          min="0"
          max="54"
          value={blur}
          onChange={(e) => soft(+e.target.value)}
        />
        <output>{blur}px</output>
      </label>
      <div className="ul-shadow-editor-line ul-shadow-editor-rule">
        <code aria-label="Shadow offset and blur">
          {x}px {y}px {blur}px
        </code>
        <Button className="ul-shadow-editor-black" onClick={copy}>
          {status === "Copied" ? <Check /> : <Copy />}
          <span aria-live="polite">{status}</span>
        </Button>
      </div>
      {status === "Select CSS" && (
        <Field inline id={id} label="CSS"><textarea id={id}
          readOnly
          aria-label="CSS"
          value={css}
          onFocus={(e) => e.target.select()}
        /></Field>
      )}
    </section>
</div></LayoutGroup></MotionConfig>
  );
}
