"use client";
import {useId, type ComponentProps} from "react";
import {LayoutGroup} from "motion/react";
import {pressScale, presets as pressPresets, instant as pressInstant} from "../../motion";
import {useReducedMotion as useMotionPreference} from "../../use-reduced-motion";
import "../foundation.css";
import "./art-picker.css";
import { useState } from "react";
import { motion, MotionConfig } from "motion/react";
import { ChevronLeft, ChevronRight, Download } from "lucide-react";

import { presets, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";

const series = [
  [
    "Afterglow",
    "Peach sunset over a winding alpine river",
    [
      "#f08059",
      "#ffe4a3",
      "#ed9b62",
      "#cc6050",
      "#853843",
      "#412739",
      "#211f32",
    ],
  ],
  [
    "Blue hour",
    "Moonlight over a pine forest and snowy peaks",
    [
      "#18367d",
      "#a1d4ef",
      "#769adb",
      "#5071b9",
      "#203d88",
      "#142c59",
      "#0b1937",
    ],
  ],
  [
    "Sea glass",
    "A white sail off the coast at dawn",
    [
      "#68c0c1",
      "#ffefb0",
      "#64b8ac",
      "#3e9a96",
      "#236867",
      "#184b55",
      "#092e3c",
    ],
  ],
] as const;
const prints = series.map(([title, alt, c], i) => {
  let seed = i + 42;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function repeat(n: number, fn: (j: number) => string) {
    return Array.from({ length: n }, (_, j) => fn(j)).join("");
  }
  const path = (d: string, color: string) =>
    '<path d="' + d + '" fill="' + color + '"/>';
  function ridge(points: number[], color: string, jitter: number) {
    let d = "M0 800";
    for (let k = 0; k <= 150; k++) {
      const f = (k / 150) * (points.length - 1),
        u = Math.floor(f),
        h = points[u] + ((points[u + 1] ?? points[u]) - points[u]) * (f - u);
      d += "L" + k * 4 + " " + Math.round(h + (rand() - 0.5) * jitter);
    }
    return path(d + "V800Z", color);
  }
  const sunX = [377, 182, 302][i],
    sunY = [263, 158, 316][i];
  let art =
    '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1600" viewBox="0 0 600 800"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="' +
    c[0] +
    '"/><stop offset=".56" stop-color="' +
    c[1] +
    '"/></linearGradient><filter id="grain"><feTurbulence baseFrequency=".66" numOctaves="3" stitchTiles="stitch"/></filter></defs><rect width="600" height="800" fill="url(#sky)"/><circle cx="' +
    sunX +
    '" cy="' +
    sunY +
    '" r="' +
    [92, 54, 81][i] +
    '" fill="#fff6ca"/>';
  if (i === 1)
    art += repeat(
      60,
      () =>
        '<circle cx="' +
        rand() * 600 +
        '" cy="' +
        rand() * 255 +
        '" r="' +
        rand() * 2 +
        '" fill="white"/>',
    );
  else
    art += repeat(
      7,
      (j) =>
        '<path transform="translate(' +
        (95 + j * 18) +
        " " +
        (186 + Math.sin(j) * 21 - j * 6) +
        ") scale(" +
        (rand() + 0.6) +
        ')" d="M-7 -3Q-1 -3 0 1Q4 -4 8 -3" stroke="' +
        c[5] +
        '" stroke-width="1.7" fill="none"/>',
    );
  if (i === 0) {
    art +=
      ridge([269, 306, 260, 322, 297, 320, 285, 347, 307, 298], c[2], 8) +
      ridge([340, 373, 353, 372, 419, 400, 349, 360, 315], c[3], 6) +
      ridge([328, 382, 403, 450, 487, 473, 417, 398, 361], c[4], 4);
    art += path("M0 493H600V800H0Z", "#ffd58b");
    art += path(
      "M0 400L220 472Q368 498 270 508T280 560Q470 600 130 654L0 705Z M600 425Q280 479 327 506T406 559Q570 630 280 722L600 800Z",
      c[5],
    );
    art += ridge([547, 629, 670, 722, 780, 710, 660, 585], c[6], 6);
  } else if (i === 1) {
    art +=
      ridge([303, 230, 329, 274, 339, 251, 202, 291, 277], c[2], 10) +
      ridge([390, 325, 421, 355, 245, 335, 451], c[3], 14);
    art += path(
      "M209 357L343 238L452 340L366 291L367 320L326 282L328 313L306 297Z",
      "#e3f1fa",
    );
    art += ridge([350, 388, 418, 474, 426, 395, 356], c[4], 7);
    for (let z = 0; z < 3; z++) {
      art += repeat(88, (j) => {
        const x = j * 7,
          y = 480 + z * 127 + Math.sin(x * 0.009 + z) * 49,
          h = 25 + rand() * (60 + z * 88),
          w = h * 0.176;
        return path(
          "M" + x + " " + (y - h) + "l" + w + " " + h + "h-" + 2 * w + "Z",
          c[4 + z],
        );
      });
      art += path(
        "M0 " +
          (480 + 127 * z) +
          " " +
          repeat(
            61,
            (j) =>
              "L" +
              10 * j +
              " " +
              (462 + 127 * z + Math.sin(j * 0.09 + z) * 49),
          ) +
          "V800H0Z",
        c[4 + z],
      );
    }
  } else {
    art += ridge([340, 348, 373, 389, 396, 389, 363, 340], c[2], 5);
    art += path("M0 399H600V800H0Z", c[3]);
    art += repeat(110, (j) => {
      const x = 285 + (rand() - 0.5) * (j + 52);
      return (
        '<rect x="' +
        x +
        '" y="' +
        (402 + j * 2) +
        '" width="' +
        (rand() * 40 + 4) +
        '" height="2" fill="#ffedaa" opacity=".74"/>'
      );
    });
    art +=
      path("M410 489L410 397L361 489Z M416 420V489H446Z", "#fff6d8") +
      path("M355 493H449L428 504H366Z", c[5]);
    art +=
      ridge([402, 430, 550, 591, 644, 670, 618, 542, 511], c[4], 7) +
      ridge([496, 552, 622, 673, 694, 694, 648, 639], c[5], 8) +
      ridge([581, 654, 717, 739, 718, 673, 650], c[6], 11);
  }
  art +=
    '<rect width="600" height="800" filter="url(#grain)" opacity=".15" style="mix-blend-mode:soft-light"/></svg>';
  return {
    title,
    alt,
    src: "data:image/svg+xml;charset=utf-8," + encodeURIComponent(art),
  };
});

function Button({type="button", ...props}: ComponentProps<typeof motion.button>) {
  const reduced = useMotionPreference();
  return <motion.button type={type} {...props} whileTap={reduced || props.disabled ? undefined : {scale:pressScale}}
    transition={reduced ? pressInstant : pressPresets.snappy}/>;
}

export type ArtPickerProps = {
  initialIndex?: number;
  onSelect?: (index: number) => void;
};

export function ArtPicker(props: ArtPickerProps) {
  const id=useId();
  const [pos, select] = useState(Math.min(2, Math.max(0, Math.round(props.initialIndex || 0)))),
    reduced = useReducedMotion(),
    index = ((pos % 3) + 3) % 3;
  const active = prints[index];
  function shift(n: number) {
    select(pos+n);
    props.onSelect?.((index+n+3)%3);
  }
  return (
    <MotionConfig reducedMotion="user"><LayoutGroup id={id}><div className="ul-art-picker">
    <section
      aria-label="Landscape prints"
      className="ul-art-picker-gallery"
      onKeyDown={(e) => {
        if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey ||
            e.shiftKey || e.nativeEvent.isComposing) return;
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          shift(e.key === "ArrowRight" ? 1 : -1);
        }
      }}
    >
      <div className="ul-art-picker-stack">
        {prints.map((p, i) => {
          const d = ((i - index + 4) % 3) - 1;
          return (
            <motion.div
              key={p.title}
              className="ul-art-picker-print"
              initial={false}
              animate={{
                x: d * 56 + "px",
                rotate: d * 12,
                scale: d ? 0.88 : 1,
              }}
              style={{ zIndex: d ? 1 : 2, touchAction: "pan-y" }}
              transition={reduced ? instant : presets.gentle}
              drag={d ? false : "x"}
              dragSnapToOrigin
              dragElastic={0.5}
              dragConstraints={{ left: 0, right: 0 }}
              dragMomentum={false}
              onDragEnd={
                d
                  ? undefined
                  : (e, info) => {
                      if (
                        e.type !== "pointercancel" &&
                        Math.abs(info.offset.x) > 32
                      )
                        shift(info.offset.x < 0 ? 1 : -1);
                    }
              }
              onClick={() => {
                if (d) shift(d);
              }}
            >
              <img draggable={false} src={p.src} alt={d ? "" : p.alt} />
            </motion.div>
          );
        })}
      </div>
      <div className="ul-art-picker-line">
        <Button
          className="ul-art-picker-icon"
          aria-label="Previous print"
          onClick={() => shift(-1)}
        >
          <ChevronLeft />
        </Button>
        <div aria-live="polite">
          <strong>{active.title}</strong>
          <small>0{index + 1} / 03</small>
        </div>
        <Button
          className="ul-art-picker-icon"
          aria-label="Next print"
          onClick={() => shift(1)}
        >
          <ChevronRight />
        </Button>
      </div>
      <a className="ul-art-picker-black" href={active.src} download={active.title + ".svg"}>
        <Download />
        Save artwork
      </a>
    </section>
</div></LayoutGroup></MotionConfig>
  );
}
