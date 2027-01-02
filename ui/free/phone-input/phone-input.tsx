"use client";
import {
  useId,
  useMemo,
  useState,
  useRef,
  useEffect,
  type Ref,
  type ReactNode,
} from "react";
import {
  motion,
  AnimatePresence,
  animate,
  useMotionValue,
  useTransform,
} from "motion/react";
import { presets, durations, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import s from "./phone-input.module.css";
import { Field } from "../field";
import { useImperativeHandle, type FocusEvent } from "react";
export type PhoneCountry = {
  iso: string;
  name: string;
  dial: string;
  patterns: string[];
  trunk: string;
  example: string;
  areaCodes?: string[];
};
const codes =
  "204 226 236 249 250 257 263 289 306 343 354 365 367 368 382 387 403 416 418 428 431 437 438 450 468 474 506 514 519 548 579 581 584 587 604 613 639 647 672 683 705 709 742 753 778 780 782 807 819 825 867 873 879 902 905 942".split(
    " ",
  );
const table =
  "US:1:334:1 CA:1:334:1 MX:52:244:- BR:55:244,254 AR:54:244 CO:57:334:- CL:56:144:- PE:51:333:- GB:44:46 IE:353:234 FR:33:12222 DE:49:334,344 ES:34:333:- IT:39:334:- PT:351:333:- NL:31:144 BE:32:3222 CH:41:2322 AT:43:334,344 SE:46:2322 NO:47:323:- DK:45:2222:- FI:358:234,244 PL:48:333:- CZ:420:333:- GR:30:334:- UA:380:2322 TR:90:3322 IL:972:234 AE:971:234 SA:966:234 EG:20:244 NG:234:334 KE:254:333 ZA:27:234 IN:91:55 PK:92:334 CN:86:344:- JP:81:244 KR:82:234,244 TW:886:333 HK:852:44:- SG:65:44:- PH:63:334 ID:62:334,344,345 TH:66:234 VN:84:234 AU:61:333 NZ:64:233,234,244";
const names = new Intl.DisplayNames(["en"], { type: "region" });
export const PHONE_COUNTRIES: PhoneCountry[] = table.split(" ").map((row) => {
  const [iso, dial, sizes, prefix = "0"] = row.split(":");
  const patterns = sizes
    .split(",")
    .map((groups) =>
      dial === "1"
        ? "(###) ###-####"
        : [...groups].map((x) => "#".repeat(+x)).join(" "),
    );
  return {
    iso,
    dial,
    name: names.of(iso) ?? iso,
    patterns,
    example:
      iso === "US"
        ? "2015550123"
        : iso === "GB"
          ? "7400123456"
          : "812345678901".slice(0, lengthOf(patterns[0])),
    trunk: prefix === "-" ? "" : prefix,
    areaCodes: iso === "CA" ? codes : undefined,
  };
});
export const flagOf = (iso: string) =>
  [...iso.toUpperCase()]
    .map((c) => String.fromCodePoint(c.charCodeAt(0) + 127397))
    .join("");
function lengthOf(mask: string) {
  return mask.replace(/[^#]/g, "").length;
}
function digits(t: string) {
  return t.replace(/\D/g, "");
}
function parts(c: PhoneCountry, v: string) {
  const raw = digits(v),
    trunk =
      c.trunk && raw.startsWith(c.trunk) && (c.trunk !== "1" || raw.length > 10)
        ? c.trunk
        : "";
  return { trunk, national: raw.slice(trunk.length) };
}
export function formatNational(entry: PhoneCountry, v: string) {
  const { trunk, national } = parts(entry, v),
    mask =
      entry.patterns.find((x) => lengthOf(x) >= national.length) ??
      entry.patterns[entry.patterns.length - 1];
  let result = trunk,
    i = 0;
  for (const ch of mask) {
    if (i === national.length) break;
    result += ch === "#" ? national[i++] : ch;
  }
  return result + national.slice(i);
}
export function parsePhoneNumber(
  input: string,
  pool: PhoneCountry[] = PHONE_COUNTRIES,
) {
  const raw = digits(input.replace(/^\s*00/, ""));
  const matches = pool
    .filter((c) => raw.startsWith(c.dial))
    .sort((a, b) => b.dial.length - a.dial.length);
  const country =
    matches.find((c) =>
      c.areaCodes?.includes(raw.slice(c.dial.length, c.dial.length + 3)),
    ) ?? matches[0];
  return country ? { country, national: raw.slice(country.dial.length) } : null;
}
export function formatPhoneNumber(e164: string) {
  const p = parsePhoneNumber(e164);
  return p
    ? "+" + p.country.dial + " " + formatNational(p.country, p.national)
    : e164;
}
export type PhoneStatus = "empty" | "incomplete" | "valid" | "too-long";
export type PhoneInputDetails = {
  country: PhoneCountry;
  formatted: string;
  status: PhoneStatus;
  valid: boolean;
};
function details(country: PhoneCountry, raw: string): PhoneInputDetails {
  const n = parts(country, raw).national.length,
    lengths = country.patterns.map(lengthOf),
    valid = lengths.includes(n);
  return {
    country,
    formatted: formatNational(country, raw),
    valid,
    status: !raw
      ? "empty"
      : valid
        ? "valid"
        : n > Math.max(...lengths)
          ? "too-long"
          : "incomplete",
  };
}
export type PhoneInputProps = {
  translate?: (s: string) => string;
  label: string;
  hideLabel?: boolean;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string, d: PhoneInputDetails) => void;
  country?: string;
  defaultCountry?: string;
  onCountryChange?: (iso: string) => void;
  countries?: string[];
  preferredCountries?: string[];
  description?: string;
  error?: string;
  validate?: boolean;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  id?: string;
  className?: string;
  onBlur?: (e: FocusEvent<HTMLInputElement>) => void;
  ref?: Ref<HTMLInputElement>;
};
export function PhoneInput({
  translate = (s) => s,
  label,
  hideLabel,
  value,
  defaultValue = "",
  onValueChange,
  country,
  defaultCountry = "US",
  onCountryChange,
  countries,
  preferredCountries = ["US", "CA", "GB"],
  description,
  error,
  validate = true,
  disabled,
  required,
  name,
  id,
  className = "",
  onBlur,
  ref,
}: PhoneInputProps) {
  const auto = useId(),
    key = id ?? auto,
    reduce = useReducedMotion(),
    box = useRef<HTMLDivElement>(null),
    tel = useRef<HTMLInputElement>(null),
    trigger = useRef<HTMLButtonElement>(null),
    search = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => tel.current!);
  const pool = PHONE_COUNTRIES.filter(
    (c) => !countries?.length || countries.includes(c.iso),
  );
  if (!pool.length)
    throw Error("PhoneInput requires at least one supported country.");
  const initial = defaultValue.startsWith("+")
    ? parsePhoneNumber(defaultValue, pool)
    : null;
  const [iso, select] = useState(initial?.country.iso ?? defaultCountry),
    [local, set] = useState(initial?.national ?? digits(defaultValue)),
    [open, show] = useState(false),
    [query, filter] = useState(""),
    [active, focus] = useState(0),
    [touched, touch] = useState(false),
    [width, measure] = useState(300),
    [height, size] = useState(270),
    [dir, direction] = useState(1);
  const lastWritten = useRef<string | undefined>(undefined);
  const parsed = value ? parsePhoneNumber(value, pool) : null;
  const entry =
    pool.find(
      (c) =>
        c.iso ===
        (country ??
          (parsed &&
          (value !== lastWritten.current ||
            parsed.country.dial !== pool.find((x) => x.iso === iso)?.dial)
            ? parsed.country.iso
            : iso)),
    ) ?? pool[0];
  const raw = value === undefined ? local : (parsed?.national ?? digits(value)),
    info = details(entry, raw),
    national = parts(entry, raw).national,
    e164 = national ? "+" + entry.dial + national : "";
  const message =
    error ||
    (validate && touched && ((required && !raw) || (raw && !info.valid))
      ? info.status === "too-long"
        ? translate("Number is too long.")
        : translate("Enter a complete {country} number.").replace("{country}", () => translate(entry.name))
      : "");
  const top = preferredCountries.flatMap((code) =>
      pool.filter((c) => c.iso === code),
    ),
    all = [
      ...top,
      ...pool
        .filter((c) => !top.includes(c))
        .sort((a, b) => a.name.localeCompare(b.name)),
    ],
    q = query.trim().toLowerCase();
  const list = all.filter((c) =>
      (translate(c.name) + " " + c.name + " " + c.iso + " +" + c.dial).toLowerCase().includes(q),
    ),
    index = Math.max(0, Math.min(list.length - 1, active));
  useEffect(() => {
    if (!open) return;
    const el = box.current!;
    const resize = () => {
      measure(Math.min(340, el.clientWidth));
      size(
        Math.max(
          150,
          Math.min(
            270,
            window.innerHeight - el.getBoundingClientRect().top - 16,
          ),
        ),
      );
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    window.addEventListener("resize", resize);
    const outside = (e: PointerEvent) => {
      if (!el.contains(e.target as Node)) show(false);
    };
    document.addEventListener("pointerdown", outside);
    search.current?.focus({ preventScroll: true });
    return () => {
      observer.disconnect();
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("resize", resize);
    };
  }, [open]);
  useEffect(() => {
    if (open)
      document
        .getElementById(auto + index)
        ?.scrollIntoView({ block: "nearest" });
  }, [open, index, q, auto]);
  function write(c: PhoneCountry, v: string, caret?: number) {
    if (c !== entry) {
      direction(all.indexOf(c) > all.indexOf(entry) ? 1 : -1);
      select(c.iso);
      onCountryChange?.(c.iso);
    }
    set(v);
    touch(false);
    const d = details(c, v),
      n = parts(c, v).national;
    lastWritten.current = n ? "+" + c.dial + n : "";
    onValueChange?.(n ? "+" + c.dial + n : "", d);
    if (caret !== undefined) {
      let at = 0;
      while (
        at < d.formatted.length &&
        digits(d.formatted.slice(0, at)).length < caret
      )
        at++;
      requestAnimationFrame(() => {
        if (tel.current?.value === d.formatted)
          tel.current.setSelectionRange(at, at);
      });
    }
  }
  function pick(c: PhoneCountry) {
    write(c, raw);
    show(false);
    tel.current?.focus();
  }
  function begin(s = "") {
    filter(s);
    focus(s ? 0 : all.indexOf(entry));
    show(true);
  }
  const transition = reduce ? instant : presets.snappy;
  return (
    <div className={s.root + " " + className}>
      <Field inline label={label} id={key}>
        {!hideLabel && (
          <label aria-hidden className={s.title} htmlFor={key}>
            {label}
          </label>
        )}
        <div
          ref={box}
          className={s.control}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) show(false);
          }}
        >
          <button
            type="button"
            className={s.country}
            ref={trigger}
            disabled={disabled}
            aria-expanded={open}
            aria-haspopup="listbox"
            aria-label={translate("Country, {country}").replace("{country}", () => translate(entry.name)) + " +" + entry.dial}
            onClick={() => begin()}
            onKeyDown={(e) => {
              if (e.defaultPrevented || e.nativeEvent.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
              if (
                e.key === "ArrowDown" ||
                e.key === "ArrowUp" ||
                /^[a-z]$/i.test(e.key)
              ) {
                e.preventDefault();
                e.stopPropagation();
                begin(e.key.length === 1 ? e.key : "");
              }
            }}
          >
            <motion.span
              key={entry.iso}
              initial={reduce ? false : { y: dir * 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={transition}
            >
              {flagOf(entry.iso)} +{entry.dial}
            </motion.span>
            ⌄
          </button>
          <input
            type="tel"
            ref={tel}
            inputMode="tel"
            autoComplete="tel"
            id={key}
            placeholder={formatNational(entry, entry.example)}
            value={info.formatted}
            disabled={disabled}
            required={required}
            aria-invalid={!!message}
            aria-describedby={auto + "-info"}
            onBlur={(e) => {
              touch(true);
              onBlur?.(e);
            }}
            onChange={(e) => {
              const t = e.target.value,
                p = /^\s*(\+|00)/.test(t) ? parsePhoneNumber(t, pool) : null;
              write(
                p?.country ?? entry,
                p?.national ?? digits(t),
                p
                  ? p.national.length
                  : digits(t.slice(0, e.target.selectionStart ?? t.length))
                      .length,
              );
            }}
            onKeyDown={(e) => {
              if (e.defaultPrevented || e.nativeEvent.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
              const t = e.currentTarget,
                a = t.selectionStart ?? 0;
              if (
                a !== t.selectionEnd ||
                !["Backspace", "Delete"].includes(e.key)
              )
                return;
              const back = e.key === "Backspace",
                i = digits(t.value.slice(0, a)).length - (back ? 1 : 0);
              if (
                i >= 0 &&
                i < raw.length &&
                !/\d/.test(t.value[a - (back ? 1 : 0)])
              ) {
                e.preventDefault();
                e.stopPropagation();
                write(entry, raw.slice(0, i) + raw.slice(i + 1), i);
              }
            }}
          />
          {info.valid && (
            <motion.span
              aria-hidden
              initial={reduce ? false : { scale: 0.6 }}
              animate={{ scale: 1 }}
              transition={transition}
            >
              ✓
            </motion.span>
          )}
          <AnimatePresence>
            {open && !disabled && (
              <motion.div
                key="picker"
                className={s.pop}
                initial={
                  reduce
                    ? { opacity: 0 }
                    : { width: 82, height: 40, borderRadius: 12 }
                }
                animate={{
                  width,
                  height: q
                    ? Math.min(height, 50 + Math.max(1, list.length) * 37)
                    : height,
                  borderRadius: 16,
                  opacity: 1,
                }}
                exit={
                  reduce
                    ? { opacity: 0 }
                    : { width: 82, height: 40, opacity: 0 }
                }
                transition={transition}
              >
                <Field inline label={translate("Search countries")} id={auto + "-query"}>
                  <input
                    role="combobox"
                    aria-expanded={open}
                    aria-controls={auto + "-list"}
                    aria-activedescendant={
                      list.length ? auto + index : undefined
                    }
                    ref={search}
                    placeholder={translate("Search countries")}
                    id={auto + "-query"}
                    value={query}
                    onChange={(e) => {
                      filter(e.target.value);
                      focus(0);
                    }}
                    onKeyDown={(e) => {
                      if (e.defaultPrevented || e.nativeEvent.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
                      if (e.key === "Escape") {
                        e.preventDefault();
                        e.stopPropagation();
                        show(false);
                        trigger.current?.focus();
                        return;
                      }
                      if (e.key === "Enter") {
                        e.preventDefault();
                        e.stopPropagation();
                        if (list[index]) pick(list[index]);
                        return;
                      }
                      const delta: Record<string, number> = {
                        ArrowDown: 1,
                        ArrowUp: -1,
                        PageDown: 6,
                        PageUp: -6,
                        ...(!query ? { Home: -1000, End: 1000 } : {}),
                      };
                      if (Object.hasOwn(delta, e.key)) {
                        e.preventDefault();
                        e.stopPropagation();
                        focus(
                          Math.max(
                            0,
                            Math.min(list.length - 1, index + delta[e.key]),
                          ),
                        );
                      }
                    }}
                  />
                </Field>
                <button
                  type="button"
                  className={s.close}
                  aria-label={translate("Close country list")}
                  onClick={() => {
                    show(false);
                    trigger.current?.focus();
                  }}
                >
                  ×
                </button>
                <div
                  role="listbox"
                  id={auto + "-list"}
                  aria-label={translate("Countries")}
                  className={s.options}
                >
                  {!list.length && (
                    <div className={s.caption}>{translate("No countries found")}</div>
                  )}
                  {list.map((c, i) => (
                    <div key={c.iso}>
                      {!q && (i === 0 || i === top.length) && (
                        <div className={s.caption}>
                          {translate(i < top.length ? "Suggested" : "All countries")}
                        </div>
                      )}
                      <div
                        role="option"
                        id={auto + i}
                        aria-selected={entry === c}
                        className={s.option}
                        onPointerDown={(e) => e.preventDefault()}
                        onClick={() => pick(c)}
                        onPointerMove={(e) => {
                          if (e.pointerType === "mouse") focus(i);
                        }}
                      >
                        {i === index && (
                          <motion.div
                            layoutId={reduce ? undefined : auto}
                            className={s.highlight}
                            transition={transition}
                          />
                        )}
                        <span>{flagOf(c.iso)}</span>
                        <span>{translate(c.name)}</span>
                        <span>+{c.dial}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        {name && (
          <input type="hidden" name={name} disabled={disabled} value={e164} />
        )}
        <motion.div
          className={s.caption}
          id={auto + "-info"}
          animate={{ height: "auto" }}
          transition={transition}
        >
          {message ? <span role="alert">{message}</span> : description}
        </motion.div>
        <span className={s.sr} role="status">
          {open
            ? translate("{count} countries").replace("{count}", String(list.length))
            : info.valid
              ? translate("Valid {country} number").replace("{country}", () => translate(entry.name))
              : translate(entry.name) + " +" + entry.dial}
        </span>
      </Field>
    </div>
  );
}
export function PhoneInputPreview() {
  const [valid, enable] = useState(false),
    [sent, send] = useState(false);
  return (
    <div className={s.frame}>
      <PhoneInput
        label="Mobile number"
        name="phone"
        description="Demo only. No text will be sent."
        onValueChange={(_, d) => {
          enable(d.valid);
          send(false);
        }}
      />
      <button
        type="button"
        className={s.send}
        disabled={!valid}
        onClick={() => send(!sent)}
      >
        {sent ? "Code sent · Demo" : "Send code"}
      </button>
    </div>
  );
}
