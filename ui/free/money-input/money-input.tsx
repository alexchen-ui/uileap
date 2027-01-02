"use client";
import { useEffect, useState, useId } from "react";
import { motion } from "motion/react";
import { durations } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import { Field } from "../field";
import { useBound } from "../interaction";
import { AnimatedCounter } from "../animated-counter/animated-counter";
import "../foundation.css";
import s from "../controls.module.css";

export type MoneyInputProps = {
  translate?: (s: string) => string;
  label: string;
  value?: number;
  defaultValue?: number;
  onChange?: (next: number) => void;
  disabled?: boolean;
  min?: number;
  max?: number;
  step?: number;
  currency: string;
  currencies?: string[];
  onCurrencyChange?: (next: string) => void;
  quickAdd?: number[];
  locale?: string;
  error?: string;
};
export function MoneyInput({
  translate = (s) => s,
  label,
  value,
  defaultValue,
  onChange,
  disabled,
  min,
  max,
  step,
  currency,
  currencies,
  onCurrencyChange,
  quickAdd,
  locale,
  error,
}: MoneyInputProps) {
  const [n, set] = useBound(value, defaultValue ?? 0, onChange),
    [draft, edit] = useState<string | null>(null),
    [unit, choose] = useState(currency),
    [message, warn] = useState(""),
    id = useId(),
    reduce = useReducedMotion();
  useEffect(() => choose(currency), [currency]);
  const fmt = new Intl.NumberFormat(locale ?? "en-US", {
      style: "currency",
      currency: unit,
    }),
    digits = fmt.resolvedOptions().maximumFractionDigits ?? 2,
    lo = min ?? 0,
    hi = max ?? Number.MAX_SAFE_INTEGER;
  const decimal =
    fmt.formatToParts(1.1).find((x) => x.type === "decimal")?.value ?? ".";
  function apply(x: number) {
    edit(null);
    if (!Number.isFinite(x) || x < lo || x > hi) {
      warn(
        x < lo
          ? translate("Minimum {amount}").replace("{amount}", () => fmt.format(lo))
          : x > hi
            ? translate("Maximum {amount}").replace("{amount}", () => fmt.format(hi))
            : translate("Enter an amount"),
      );
      return;
    }
    warn("");
    set(+x.toFixed(digits));
  }
  function commit() {
    if (draft !== null) {
      const raw = draft
        .replace(decimal === "," ? /[.\s]/g : /[,\s]/g, "")
        .replace(decimal, ".");
      if (raw) apply(Number(raw));
      else edit(null);
    }
  }
  return (
    <div className={s.root}>
      <div className={s.card}>
        <strong>{label}</strong>
        <motion.div
          className={s.shell}
          animate={{ x: message && !reduce ? [0, -5, 4, 0] : 0 }}
          transition={{ duration: durations.swap }}
        >
          <div className={s.slot}>
            <AnimatedCounter
              value={n}
              decimals={digits}
              prefix={
                fmt.formatToParts(n).find((p) => p.type === "currency")?.value
              }
              locale={locale}
              size="md"
              animateOnView={false}
            />
            <Field inline label={label} id={id}>
              <input
                id={id}
                inputMode="decimal"
                disabled={disabled}
                aria-invalid={!!(error || message)}
                value={draft ?? fmt.format(n)}
                onFocus={(e) => {
                  // Select the editable amount before the first input event.
                  const raw = String(n).replace(".", decimal);
                  e.currentTarget.value = raw;
                  e.currentTarget.select();
                  edit(raw);
                }}
                onChange={(e) => {
                  edit(e.target.value);
                  warn("");
                }}
                onBlur={commit}
                onKeyDown={(e) => {
                  if (e.defaultPrevented || e.nativeEvent.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
                  if (e.key === "Enter") {
                    e.preventDefault();
                    e.stopPropagation();
                    e.currentTarget.blur();
                  }
                  if (e.key === "Escape" && (draft !== null || message)) {
                    e.preventDefault();
                    e.stopPropagation();
                    edit(null);
                    warn("");
                  }
                  if (
                    ["ArrowUp", "ArrowDown", "PageUp", "PageDown"].includes(
                      e.key,
                    )
                  ) {
                    e.preventDefault();
                    e.stopPropagation();
                    apply(
                      n +
                        (e.key.endsWith("Up") ? 1 : -1) *
                          (step ?? 1) *
                          (e.shiftKey || e.key.startsWith("Page") ? 10 : 1),
                    );
                  }
                }}
              />
            </Field>
          </div>
          {currencies?.length ? (
            <select
              aria-label={translate("Currency")}
              disabled={disabled}
              value={unit}
              onChange={(e) => {
                const v = e.target.value;
                choose(v);
                onCurrencyChange?.(v);
                warn("");
                const decimals = new Intl.NumberFormat("en-US", {
                  style: "currency",
                  currency: v,
                }).resolvedOptions().maximumFractionDigits;
                set(+n.toFixed(decimals));
              }}
            >
              {currencies.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          ) : (
            unit
          )}
        </motion.div>
        <div className={s.row}>
          {quickAdd?.map((x) => (
            <button
              type="button"
              className={s.small}
              disabled={disabled}
              key={x}
              onClick={() => apply(n + x)}
            >
              +{x}
            </button>
          ))}
        </div>
        <small role="status">
          {error ||
            message ||
            (max != null ? translate("Limit {amount}").replace("{amount}", () => fmt.format(max)) : fmt.format(n))}
        </small>
      </div>
    </div>
  );
}
