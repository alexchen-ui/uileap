"use client";
import {useId, type ComponentProps} from "react";
import {LayoutGroup} from "motion/react";
import {pressScale, presets as pressPresets, instant as pressInstant} from "../../motion";
import {useReducedMotion as useMotionPreference} from "../../use-reduced-motion";
import {Field} from "../field";
import "../foundation.css";
import "./split-the-bill.css";
import { useState, useEffect, useRef } from "react";
import { motion, MotionConfig } from "motion/react";
import { Minus, Plus, Users, ReceiptText } from "lucide-react";
import { AnimatedCounter } from "../../free/animated-counter/animated-counter";
import { presets, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";


const money = (v: number) => "$" + (v / 100).toFixed(2);
function Button({type="button", ...props}: ComponentProps<typeof motion.button>) {
  const reduced = useMotionPreference();
  return <motion.button type={type} {...props} whileTap={reduced || props.disabled ? undefined : {scale:pressScale}}
    transition={reduced ? pressInstant : pressPresets.snappy}/>;
}

export type SplitTheBillProps = {
  initialBill?: string;
  onSplit?: (totalCents: number, people: number) => void;
};

export function SplitTheBill(props: SplitTheBillProps) {
  const id=useId();
  const [bill, change] = useState(props.initialBill ?? "96.00"),
    [tip, choose] = useState(15),
    [count, split] = useState(3),
    reduced = useReducedMotion();
  const amount = bill.trim().replace(/[０-９]/g, digit =>
    String(digit.charCodeAt(0) - 0xff10)
  ).replace(/[．，,]/, ".");
  const valid = /^\d{1,5}(\.\d{0,2})?$/.test(amount) && Number(amount) > 0;
  const cents = valid ? Math.round(Number(amount) * 100) : 0,
    total = cents + Math.round((cents * tip) / 100),
    base = Math.floor(total / count),
    extra = total % count;
  const report=useRef(props.onSplit);
  useEffect(()=>{report.current=props.onSplit},[props.onSplit]);
  useEffect(() => {
    report.current?.(total, count);
  }, [total, count]);
  return (
    <MotionConfig reducedMotion="user"><LayoutGroup id={id}><div className="ul-split-the-bill">
    <section className="ul-split-the-bill-box ul-split-the-bill-bill" aria-label="Bill splitter">
      <div className="ul-split-the-bill-line">
        <strong>Split the bill</strong>
        <ReceiptText />
      </div>
      <div className={base > 99999 ? "ul-split-the-bill-amount ul-split-the-bill-large" : "ul-split-the-bill-amount"}>
        <span>Per person</span>
        <AnimatedCounter
          key={base > 99999 ? "big" : "small"}
          size="xl"
          align="center"
          prefix="$"
          decimals={2}
          value={base / 100}
          animateOnView={false}
        />
        <small id={id + "-result"} role="status">
          {!valid
            ? "Enter a positive bill up to $99,999.99"
            : extra
              ? extra +
                " × " +
                money(base + 1) +
                "  ·  " +
                (count - extra) +
                " × " +
                money(base)
              : money(total) + " total with tip"}
        </small>
      </div>
      <div className="ul-split-the-bill-tear" />
      <div className="ul-split-the-bill-line">
        Bill{" "}
        <span className="ul-split-the-bill-field">
          $
          <Field inline id={id} label="Bill amount"><input id={id}
            aria-label="Bill amount"
            aria-invalid={!valid}
            aria-describedby={id + "-result"}
            inputMode="decimal"
            value={bill}
            onFocus={(e) => e.target.select()}
            onChange={(e) => change(e.target.value)}
            onBlur={() => {
              if (valid) change((cents / 100).toFixed(2));
            }}
          /></Field>
        </span>
      </div>
      <div className="ul-split-the-bill-line">
        Tip
        <div className="ul-split-the-bill-options">
          {[0, 10, 15, 20].map((t) => (
            <Button key={t} aria-pressed={tip === t} onClick={() => choose(t)}>
              {tip === t && (
                <motion.i
                  layoutId="tip"
                  transition={reduced ? instant : presets.morph}
                />
              )}
              <span>{t}%</span>
            </Button>
          ))}
        </div>
      </div>
      <div className="ul-split-the-bill-line">
        <span className="ul-split-the-bill-flex">
          <Users />
          People
        </span>
        <div className="ul-split-the-bill-flex">
          <Button
            className="ul-split-the-bill-icon"
            aria-label="Remove person"
            disabled={count <= 1}
            onClick={() => split(count - 1)}
          >
            <Minus />
          </Button>
          <output>{count}</output>
          <Button
            className="ul-split-the-bill-icon"
            aria-label="Add person"
            disabled={count >= 20}
            onClick={() => split(count + 1)}
          >
            <Plus />
          </Button>
        </div>
      </div>
    </section>
</div></LayoutGroup></MotionConfig>
  );
}
