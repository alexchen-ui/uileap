"use client";
import { useLayoutEffect, useState } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { presets, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import s from "./line-chart.module.css";
export type LineDatum = {
  label: string;
  values: Record<string, number | undefined>;
};
export type LineSeries = {
  key: string;
  label: string;
  color?: string;
  dashed?: boolean;
};
export type LineChartProps = {
  label: string;
  data: LineDatum[];
  series: LineSeries[];
  /** Optional extra samples. Omit to align automatically, or use zero to skip morphing. */
  transitionSegments?: number;
  emptyLabel?: string;
  loading?: boolean;
  formatValue?: (v: number) => string;
  onActiveChange?: (i: number | null) => void;
};
type Point = [number, number];
function pathFor(points: Point[]) {
  return points.map(([x,y],i)=>(i ? "L" : "M")+x+" "+y).join(" ");
}

// Walk both polylines on their combined grid. Each original observation stays
// on the curve, including sharp extrema that a uniform grid could miss.
function ordinates(points:Point[], grid:number[]) {
  let j=1;
  return grid.map(x=>{
    while(j<points.length-1 && points[j][0]<x)j++;
    const [x0,y0]=points[j-1], [x1,y1]=points[j];
    return y0+(y1-y0)*(x-x0)/(x1-x0);
  });
}

function Curve({target,continuous,segments,line,opacity,reduce}:{
  target:string;continuous:boolean;segments?:number;line:LineSeries;opacity:number;reduce:boolean;
}) {
  const d=useMotionValue(target);
  useLayoutEffect(()=>{
    const current=d.get();
    if(current===target)return;
    if(reduce || segments===0 || !continuous || current.includes(" M") || !current.includes("L")){
      d.jump(target);
      return;
    }
    const parse=(path:string)=>path.trim().split(/[ML]/).slice(1).map(p=>p.trim().split(/\s+/).map(Number) as Point);
    const a=parse(current), b=parse(target);
    // A missing first or last sample must never be extrapolated.
    if(a[0][0]!==0 || a[a.length-1][0]!==500){d.jump(target);return}
    const xs=new Set([...a,...b].map(([x])=>x));
    if(segments && Number.isInteger(segments) && segments>0 && segments<=512){
      for(let j=1;j<segments;j++)xs.add(500*j/segments);
    }
    const grid=Array.from(xs).sort((x,y)=>x-y);
    const from=ordinates(a,grid), to=ordinates(b,grid);
    const tween=animate(0,1,{...presets.smooth,
      onUpdate:t=>d.set(pathFor(grid.map((x,i)=>[x,from[i]+(to[i]-from[i])*t]))),
      onComplete:()=>d.set(target),
    });
    return ()=>tween.stop();
  },[target,segments,continuous,reduce,d]);
  return <motion.path d={d} transition={reduce?instant:presets.smooth}
    initial={reduce||line.dashed?false:{pathLength:0}}
    animate={{pathLength:line.dashed?undefined:1,opacity}}
    fill="none" stroke={line.color??"currentColor"} strokeWidth="2"
    vectorEffect="non-scaling-stroke" strokeDasharray={line.dashed?"4 5":undefined}/>;
}

function AxisLabel({value,format,reduce}:{value:number;format:(v:number)=>string;reduce:boolean}){
  const current=useMotionValue(value);
  const text=useTransform(current,v=>format(Number(v.toFixed(2))));
  useLayoutEffect(()=>{
    if(reduce){current.jump(value);return}
    const tween=animate(current,value,presets.smooth);
    return ()=>tween.stop();
  },[value,reduce,current]);
  return <motion.span>{text}</motion.span>;
}

export function LineChart({
  label,
  data,
  series,
  transitionSegments,
  emptyLabel = "No visible data",
  loading,
  formatValue = String,
  onActiveChange,
}: LineChartProps) {
  const [off, toggle] = useState<string[]>([]),
    [at, set] = useState<number | null>(null),
    reduce = useReducedMotion(),
    spring = reduce ? instant : presets.smooth;
  const visible = series.filter((s) => !off.includes(s.key)),
    last = data.length - 1,
    i = Math.min(last, at ?? last),
    here = data[i],
    values = data
      .flatMap((d) => visible.map((l) => d.values[l.key]))
      .filter((x): x is number => Number.isFinite(x));
  const hi = Math.max(0, ...values),
    lo = Math.min(0, ...values),
    span = hi - lo || 1,
    x = (j: number) => (last ? (j * 500) / last : 250),
    y = (v: number) => 8 + ((hi - v) * 184) / span;
  function activate(j: number | null) {
    if (at === j) return;
    set(j);
    onActiveChange?.(j);
  }
  const read = here
    ? [
        here.label,
        ...visible.map(
          (l) =>
            l.label +
            " " +
            (Number.isFinite(here.values[l.key])
              ? formatValue(here.values[l.key]!)
              : "—"),
        ),
      ].join(", ")
    : "";
  function scrub(e: React.PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || e.buttons > 1) return;
    const b = e.currentTarget.getBoundingClientRect();
    activate(
      Math.max(
        0,
        Math.min(last, Math.round((last * (e.clientX - b.left)) / b.width)),
      ),
    );
  }
  return (
    <section className={s.root} aria-label={label}>
      <div className={s.legend}>
        {series.map((l, n) => (
          <button
            type="button"
            key={l.key}
            aria-pressed={!off.includes(l.key)}
            onClick={() =>
              toggle(
                off.includes(l.key)
                  ? off.filter((k) => k !== l.key)
                  : [...off, l.key],
              )
            }
          >
            <span
              style={{
                color: l.color,
                opacity: n ? 0.6 : 1,
                borderTopStyle: l.dashed ? "dashed" : "solid",
              }}
            />
            {l.label}
          </button>
        ))}
      </div>
      {loading || !values.length ? (
        <p role="status">{loading ? "Loading…" : emptyLabel}</p>
      ) : (
        <>
          <div
            className={s.plot}
            role="slider"
            tabIndex={0}
            aria-label={label}
            aria-valuemin={1}
            aria-valuemax={last + 1}
            aria-valuenow={i + 1}
            aria-valuetext={read}
            onPointerMove={scrub}
            onPointerDown={(e) => {
              if (!e.isPrimary || e.button !== 0) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              scrub(e);
            }}
            onPointerLeave={() => activate(null)}
            onPointerCancel={() => activate(null)}
            onPointerUp={(e) => {
              if (e.pointerType !== "mouse") activate(null);
            }}
            onFocus={() => activate(i)}
            onBlur={() => activate(null)}
            onKeyDown={(e) => {
              if (e.defaultPrevented || e.nativeEvent.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
              if (e.key === "Escape" && at === null) return;
              const dest: Record<string, number | null> = {
                ArrowLeft: Math.max(0, i - 1),
                ArrowRight: Math.min(last, i + 1),
                Home: 0,
                End: last,
                Escape: null,
              };
              if (Object.hasOwn(dest, e.key)) {
                e.preventDefault();
                e.stopPropagation();
                activate(dest[e.key]);
              }
            }}
          >
            <svg
              viewBox="0 0 500 200"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {[8, 100, 192].map((h) => (
                <path
                  key={h}
                  d={"M0 " + h + "H500"}
                  stroke="currentColor"
                  strokeOpacity=".12"
                  strokeDasharray="3 4"
                />
              ))}
              {series.map((l, n) => {
                let move = true;
                const d = data
                  .map((r, j) => {
                    const v = r.values[l.key];
                    if (!Number.isFinite(v)) {
                      move = true;
                      return "";
                    }
                    const a = (move ? "M" : "L") + x(j) + " " + y(v!);
                    move = false;
                    return a;
                  })
                  .join(" ");
                return d.trim() ? (
                  <Curve key={l.key} line={l} target={d} segments={transitionSegments}
                    continuous={last>0 && data.every(row=>Number.isFinite(row.values[l.key]))}
                    reduce={!!reduce} opacity={off.includes(l.key)?0:n?0.55:1}/>
                ) : null;
              })}
              {visible.map((l) =>
                Number.isFinite(here.values[l.key]) &&
                (at !== null || !last) ? (
                  <circle
                    key={l.key}
                    cx={x(i)}
                    cy={y(here.values[l.key]!)}
                    r="4"
                    fill={l.color ?? "currentColor"}
                  />
                ) : null,
              )}
            </svg>
            {[hi, hi - span / 2, hi - span].map((v, j) => (
              <span
                className={s.caption}
                style={{ top: 4 + j * 46 + "%" }}
                key={j}
              >
                <AxisLabel value={v} format={formatValue} reduce={!!reduce}/>
              </span>
            ))}
            {(at !== null || !last) && (
              <>
                <motion.i
                  animate={{ left: x(i) / 5 + "%" }}
                  transition={spring}
                />
                <div
                  className={s.tip}
                  style={i > last / 2 ? { left: 0 } : { right: 0 }}
                >
                  {here.label}
                  {visible.map((l) => (
                    <div key={l.key}>
                      {l.label} ·{" "}
                      {Number.isFinite(here.values[l.key])
                        ? formatValue(here.values[l.key]!)
                        : "—"}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
          <div className={s.axis + " " + s.caption}>
            {Array.from(new Set([0, Math.floor(last / 2), last])).map((j) => (
              <span key={j}>{data[j].label}</span>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
const demo = Array.from({ length: 90 }, (_, i) => ({
  label: new Date(Date.UTC(2026, 5, 24 + i)).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }),
  values: {
    now: Math.round(
      180 + 55 * Math.sin(i * 0.73) + i * 0.9 + (i === 77 ? 180 : 0),
    ),
    prev: Math.round(155 + 43 * Math.sin(i * 0.73) + i * 0.6),
  },
}));
export function LineChartPreview() {
  const [days, set] = useState(30),
    rows = demo.slice(-days),
    total = rows.reduce((a, r) => a + r.values.now, 0),
    prev = rows.reduce((a, r) => a + r.values.prev, 0);
  return (
    <div className={s.frame}>
      <div className={s.root}>
        <header>
          <strong>Trial signups</strong>
          <div>
            {[7, 30, 90].map((d) => (
              <button
                type="button"
                key={d}
                aria-pressed={d === days}
                onClick={() => set(d)}
              >
                {d} days
              </button>
            ))}
          </div>
        </header>
        <p className={s.caption}>Total signups</p>
        <div className={s.heading}>{total.toLocaleString("en-US")}</div>
        <span className={s.caption}>
          +{(100 * (total / prev - 1)).toFixed(1)}% vs prior {days} days
        </span>
        <LineChart
          label="Trial signups"
          data={rows}
          series={[
            { key: "now", label: "This period" },
            { key: "prev", label: "Previous period", dashed: true },
          ]}
        />
      </div>
    </div>
  );
}
