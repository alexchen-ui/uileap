"use client";
import { useId, useState, useRef, useEffect, type ReactNode } from "react";
import { motion } from "motion/react";
import { presets, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import s from "./contact-section.module.css";
import { Field } from "../field";
const valid = (value: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
function cycle(
  e: React.KeyboardEvent<HTMLButtonElement>,
  i: number,
  count: number,
  go: (n: number) => void,
) {
  if (e.defaultPrevented || e.nativeEvent.isComposing || e.altKey || e.ctrlKey || e.metaKey) return;
  const n = (
    {
      Home: 0,
      End: count - 1,
      ArrowRight: (i + 1) % count,
      ArrowDown: (i + 1) % count,
      ArrowLeft: (i + count - 1) % count,
      ArrowUp: (i + count - 1) % count,
    } as Record<string, number>
  )[e.key];
  if (typeof n === "number") {
    e.preventDefault();
    e.currentTarget.parentElement?.querySelectorAll("button")[n]?.focus();
    go(n);
  }
}
export type ContactMessage = {
  name: string;
  email: string;
  topic: string;
  message: string;
};
type Channel = {
  value: string;
  label: string;
  meta: string;
  icon?: ReactNode;
  detail: ReactNode;
};
type Office = {
  city: string;
  timeZone: string;
  address: string[];
  hours?: [number, number];
  email?: string;
};
export type ContactSectionProps = {
  variant?: "form" | "channels" | "offices";
  title?: string;
  description?: string;
  topics?: string[];
  onSubmit?: (data: ContactMessage) => void | Promise<void>;
  channels?: Channel[];
  channel?: string;
  defaultChannel?: string;
  onChannelChange?: (value: string) => void;
  offices?: Office[];
  className?: string;
};
const locations: Office[] = [
  {
    city: "San Francisco",
    timeZone: "America/Los_Angeles",
    address: ["Market Street", "California, US"],
  },
  {
    city: "Lisbon",
    timeZone: "Europe/Lisbon",
    address: ["Rua do Sol", "Lisbon, Portugal"],
  },
  {
    city: "Tokyo",
    timeZone: "Asia/Tokyo",
    address: ["Shibuya", "Tokyo, Japan"],
  },
];
function Offices({ list }: { list: Office[] }) {
  const [now, set] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => set(new Date());
    tick();
    const timer = setInterval(tick, 15000);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className={s.offices}>
      {list.map((x) => {
        const [start, end] = x.hours ?? [9, 18];
        const opts = {
          timeZone: x.timeZone,
          hour: "2-digit",
          minute: "2-digit",
          hourCycle: "h23",
          weekday: "short",
        } as const;
        let parts: Intl.DateTimeFormatPart[] = [];
        if (now && x.timeZone) {
          try {
            parts = new Intl.DateTimeFormat("en-US", opts).formatToParts(now);
          } catch (error) {
            if (!(error instanceof RangeError)) throw error;
          }
        }
        const get = (key: string) =>
          parts.find((p) => p.type === key)?.value ?? "";
        const open =
          !["Sat", "Sun"].includes(get("weekday")) &&
          Number(get("hour")) >= start &&
          Number(get("hour")) < end;
        return (
          <article key={x.city + "-" + x.timeZone}>
            <h3 className={s.title}>{x.city}</h3>
            <p>
              {parts.length > 0
                ? get("hour") +
                  ":" +
                  get("minute") +
                  " · " +
                  (open ? "Open" : "Closed")
                : "—"}
            </p>
            {x.address.map((line) => (
              <div key={line} className={s.caption}>
                {line}
              </div>
            ))}
            {x.email && <a href={"mailto:" + x.email}>{x.email}</a>}
          </article>
        );
      })}
    </div>
  );
}
function DemoAction({ label }: { label: string }) {
  const [ok, set] = useState(false);
  return (
    <button
      type="button"
      className={s.primary}
      aria-live="polite"
      onClick={() => set(!ok)}
    >
      {ok ? "Demo complete" : label}
    </button>
  );
}
const methods: Channel[] = [
  ["Chat with support", "Usually 4 minutes", "Start a chat"],
  ["Email support", "One business day", "Compose email"],
  ["Talk to sales", "Weekdays", "Book a call"],
  ["Ask the community", "Open discussion", "View forum"],
].map(([label, meta, button]) => ({
  label,
  value: label,
  meta,
  detail: <DemoAction label={button} />,
}));
function Form({
  topics,
  onSubmit,
}: {
  topics: string[];
  onSubmit?: ContactSectionProps["onSubmit"];
}) {
  const id = useId(),
    reduce = useReducedMotion(),
    form = useRef<HTMLFormElement>(null);
  const empty = { name: "", email: "", message: "", topic: topics[0] ?? "" };
  const [data, set] = useState(empty),
    [tried, check] = useState(false),
    [phase, change] = useState<"idle" | "busy" | "error" | "sent">("idle");
  const errors = {
    name: !data.name.trim() ? "Enter your name." : "",
    email: !valid(data.email) ? "Enter a valid work email." : "",
    message:
      data.message.trim().length < 20 ? "Use at least 20 characters." : "",
  };
  const busy = phase === "busy";
  const active = topics.includes(data.topic) ? data.topic : empty.topic;
  const motionProps = {
    initial: { opacity: 0, y: reduce ? 0 : 8 },
    animate: { opacity: 1, y: 0 },
    transition: reduce ? instant : presets.smooth,
  };
  function props(key: keyof typeof errors) {
    return {
      name: key,
      id: id + key,
      value: data[key],
      required: true,
      "aria-invalid": tried && !!errors[key],
      "aria-describedby": tried && errors[key] ? id + key + "-info" : undefined,
      onChange: (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
      ) => {
        set({ ...data, [key]: e.target.value });
        change("idle");
      },
    };
  }
  return phase === "sent" ? (
    <motion.div key="sent" {...motionProps} className={s.card}>
      <h3
        className={s.heading}
        tabIndex={-1}
        ref={(el) => {
          el?.focus();
        }}
      >
        Thanks, {data.name}
      </h3>
      <p>
        {onSubmit ? "Message received." : "Demo complete. No email was sent."}
      </p>
      <button
        type="button"
        className={s.primary}
        onClick={() => {
          change("idle");
          set(empty);
          check(false);
          requestAnimationFrame(() =>
            form.current?.querySelector("input")?.focus(),
          );
        }}
      >
        Send another message
      </button>
    </motion.div>
  ) : (
    <motion.form
      {...motionProps}
      key="form"
      className={s.card}
      ref={form}
      noValidate
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        check(true);
        const bad = Object.entries(errors).find(([, v]) => v);
        if (bad) {
          form.current
            ?.querySelector<HTMLElement>("[name=" + bad[0] + "]")
            ?.focus();
          return;
        }
        change("busy");
        try {
          if (onSubmit)
            await onSubmit({
              ...data,
              topic: active,
              name: data.name.trim(),
              email: data.email.trim(),
              message: data.message.trim(),
            });
          else await new Promise((resolve) => setTimeout(resolve, 600));
          change("sent");
        } catch {
          change("error");
        }
      }}
    >
      <fieldset disabled={busy}>
        <div className={s.pair}>
          <Field id={id + "name"} label="Name" error={tried ? errors.name : ""}>
            <input
              {...props("name")}
              autoComplete="name"
              placeholder="Alex Chen"
            />
          </Field>
          <Field
            id={id + "email"}
            label="Work email"
            error={tried ? errors.email : ""}
          >
            <input
              {...props("email")}
              type="email"
              autoComplete="email"
              placeholder="alex@example.com"
            />
          </Field>
        </div>
        {topics.length > 0 && (
          <div>
            <div className={s.title}>Topic</div>
            <div className={s.topics} role="radiogroup" aria-label="Topic">
              {topics.map((x, i) => (
                <button
                  key={x}
                  type="button"
                  role="radio"
                  aria-checked={x === active}
                  tabIndex={x === active ? 0 : -1}
                  onClick={() => set({ ...data, topic: x })}
                  onKeyDown={(e) =>
                    cycle(e, i, topics.length, (n) =>
                      set({ ...data, topic: topics[n] }),
                    )
                  }
                >
                  {x}
                </button>
              ))}
            </div>
          </div>
        )}
        <Field
          id={id + "message"}
          label="Message"
          error={tried ? errors.message : ""}
          hint={500 - data.message.length + " characters left"}
        >
          <textarea
            {...props("message")}
            placeholder="How can we help?"
            maxLength={500}
            rows={4}
          />
        </Field>
        {phase === "error" && (
          <span role="alert">Delivery failed. Your draft is saved here.</span>
        )}
        <div className={s.actions}>
          <span className={s.caption}>
            {!onSubmit ? "Demo only. No email is sent." : ""}
          </span>
          <button type="submit" className={s.primary}>
            {busy ? "Sending…" : phase === "error" ? "Retry" : "Send message"}
          </button>
        </div>
      </fieldset>
    </motion.form>
  );
}
export function ContactSection({
  variant = "form",
  title,
  description,
  topics = ["Sales", "Support", "Partnerships", "Press"],
  onSubmit,
  channels = methods,
  channel,
  defaultChannel,
  onChannelChange,
  offices = locations,
  className = "",
}: ContactSectionProps) {
  const [value, set] = useState(defaultChannel),
    [copied, copy] = useState("");
  const id = useId(),
    reduce = useReducedMotion(),
    active =
      channels.find((c) => c.value === (channel ?? value)) ?? channels[0];
  function go(i: number) {
    const x = channels[i].value;
    if (channel === undefined) set(x);
    onChannelChange?.(x);
  }
  const form = variant === "form",
    ways = variant === "channels";
  return (
    <section aria-labelledby={id} className={s.root + " " + className}>
      <h2 id={id} className={s.heading}>
        {title ??
          (form
            ? "Talk to our team"
            : ways
              ? "Get help your way"
              : "Our offices")}
      </h2>
      <p className={s.caption}>
        {description ??
          (form
            ? "Ask about licensing, report a bug or suggest a component."
            : ways
              ? "Choose a way to reach us."
              : "Local hours, Monday through Friday.")}
      </p>
      {form ? (
        <>
          <div className={s.actions}>
            Replies within one business day
            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText("hello@example.com");
                  copy("Copied");
                } catch {
                  copy("Copy manually");
                }
              }}
            >
              hello@example.com ·{" "}
              <span aria-live="polite">{copied || "Copy"}</span>
            </button>
          </div>
          <Form topics={topics} onSubmit={onSubmit} />
        </>
      ) : ways ? (
        active && (
          <div className={s.ways}>
            <div
              className={s.methods}
              role="tablist"
              aria-label="Contact channels"
            >
              {channels.map((x, i) => (
                <button
                  role="tab"
                  aria-selected={active === x}
                  tabIndex={active === x ? 0 : -1}
                  id={id + i}
                  aria-controls={id + "panel"}
                  key={x.value}
                  type="button"
                  onClick={() => go(i)}
                  onKeyDown={(e) => cycle(e, i, channels.length, go)}
                >
                  {x.icon} {x.label}
                </button>
              ))}
            </div>
            <motion.div
              className={s.card}
              key={active.value}
              initial={{ y: reduce ? 0 : 6, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={reduce ? instant : presets.smooth}
              role="tabpanel"
              id={id + "panel"}
              aria-labelledby={id + channels.indexOf(active)}
            >
              <h3 className={s.title}>{active.label}</h3>
              <p>{active.meta}</p>
              {active.detail}
            </motion.div>
          </div>
        )
      ) : (
        <Offices list={offices} />
      )}
    </section>
  );
}
export function ContactSectionPreview() {
  const [variant, set] = useState(0);
  return (
    <div className={s.frame}>
      <div className={s.tabs}>
        {["Form", "Channels", "Offices"].map((x, i) => (
          <button
            type="button"
            key={x}
            aria-pressed={variant === i}
            onClick={() => set(i)}
          >
            {x}
          </button>
        ))}
      </div>
      <ContactSection
        variant={
          variant === 0 ? "form" : variant === 1 ? "channels" : "offices"
        }
      />
    </div>
  );
}
