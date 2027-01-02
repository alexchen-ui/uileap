"use client";
import { useId, useState, useRef, useEffect } from "react";
import { motion } from "motion/react";
import { presets, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import s from "./signup-form.module.css";
import { Field } from "../field";
const valid = (value: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
// Brand silhouettes from Simple Icons 11.15.0 (CC0). Trademarks belong to their owners.
const marks = {
  Google:
    "M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z",
  Apple:
    "M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701",
  GitHub:
    "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12",
};
type Provider = keyof typeof marks;
export type SignupDetails = {
  name: string;
  email: string;
  password: string;
  productUpdates: boolean;
};
export type SignupFormProps = {
  onSubmit?: (details: SignupDetails) => void | Promise<void>;
  serverError?: string | null;
  onProvider?: (provider: Provider) => void | Promise<void>;
  onSignIn?: () => void;
  termsHref?: string;
  privacyHref?: string;
};
const blank = { name: "", email: "", password: "", productUpdates: false };
export function SignupForm({
  onSubmit,
  onProvider,
  onSignIn,
  serverError,
  termsHref,
  privacyHref,
}: SignupFormProps) {
  const id = useId(),
    reduce = useReducedMotion();
  const [data, set] = useState(blank),
    [revealed, reveal] = useState(false),
    [touched, touch] = useState<string[]>([]),
    [busy, start] = useState(""),
    [done, finish] = useState(""),
    [message, say] = useState(""),
    [error, fail] = useState("");
  const first = useRef<HTMLInputElement>(null),
    back = useRef(false);
  useEffect(() => {
    if (!done && back.current) first.current?.focus();
  }, [done]);
  const pw = data.password;
  const errors = {
    name: data.name.trim().length < 2 ? "Enter your full name." : "",
    email: !valid(data.email) ? "Enter a valid email." : "",
    password: pw.length < 8 ? "Use at least 8 characters." : "",
  };
  const score = pw
    ? Math.max(
        1,
        [
          pw.length >= 8,
          pw.length >= 12,
          /[A-Z]/.test(pw) && /[a-z]/.test(pw),
          /[^A-Za-z\s]/.test(pw),
        ].filter(Boolean).length,
      )
    : 0;
  function input(key: keyof typeof errors) {
    const invalid = !!errors[key] && touched.includes(key);
    const label =
      key === "name"
        ? "Full name"
        : key === "email"
          ? "Work email"
          : "Password";
    return (
      <Field id={id + key} label={label} error={invalid ? errors[key] : ""}>
        <div className={s.box}>
          <input
            id={id + key}
            name={key}
            type={
              key === "email"
                ? "email"
                : key === "password" && !revealed
                  ? "password"
                  : "text"
            }
            ref={key === "name" ? first : undefined}
            readOnly={!!busy}
            required
            autoComplete={key === "password" ? "new-password" : key}
            value={data[key]}
            aria-invalid={invalid}
            aria-describedby={
              invalid
                ? id + key + "-info"
                : key === "password"
                  ? id + "strength"
                  : undefined
            }
            onBlur={() =>
              touch((old) => (old.includes(key) ? old : [...old, key]))
            }
            onChange={(e) => {
              set({ ...data, [key]: e.target.value });
              fail("");
            }}
          />
          {key === "password" && (
            <button
              type="button"
              disabled={!!busy}
              onClick={() => reveal(!revealed)}
              aria-label={revealed ? "Hide password" : "Show password"}
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                aria-hidden
              >
                <path d="M1 10Q10 -3 19 10Q10 23 1 10Z" />
                <circle cx="10" cy="10" r="3" />
                {revealed && <path d="M2 2L18 18" />}
              </svg>
            </button>
          )}
        </div>
      </Field>
    );
  }
  async function run(provider?: Provider) {
    if (busy) return;
    if (!provider) {
      touch(Object.keys(errors));
      const bad = Object.entries(errors).find(([, msg]) => msg);
      if (bad) {
        document.getElementById(id + bad[0])?.focus();
        return;
      }
    }
    const via = provider ?? "Email";
    start(via);
    say("");
    fail("");
    try {
      const payload = {
        ...data,
        name: data.name.trim(),
        email: data.email.trim(),
      };
      if (provider && onProvider) {
        await onProvider(provider);
        say("Continue with " + provider);
        return;
      }
      if (!provider && onSubmit) await onSubmit(payload);
      else await new Promise((resolve) => setTimeout(resolve, 650));
      set({
        ...payload,
        password: "",
        ...(provider ? { email: "demo@example.com", name: "Alex Chen" } : {}),
      });
      finish(via);
    } catch {
      fail("Could not create your account. Please try again.");
    } finally {
      start("");
    }
  }
  return (
    <section className={s.root} aria-label="Account registration">
      <motion.div
        layout={reduce ? false : "size"}
        transition={reduce ? instant : presets.smooth}
      >
        <motion.div
          key={done || "edit"}
          transition={reduce ? instant : presets.smooth}
          initial={{ opacity: 0, x: reduce ? 0 : done ? 12 : -12 }}
          animate={{ opacity: 1, x: 0 }}
        >
          {done ? (
            <div className={s.card} role="status">
              <svg
                viewBox="0 0 32 32"
                width="38"
                height="38"
                aria-hidden
                fill="none"
                stroke="currentColor"
              >
                <circle cx="16" cy="16" r="15" />
                <motion.path
                  d="M9 16l5 5 10-11"
                  strokeWidth="2"
                  initial={{ pathLength: reduce ? 1 : 0 }}
                  animate={{ pathLength: 1 }}
                  transition={reduce ? instant : presets.smooth}
                />
              </svg>
              <h2 className={s.heading}>Welcome, {data.name.split(" ")[0]}</h2>
              <p>
                {done === "Email" && onSubmit
                  ? "Account created."
                  : "Demo complete. No account was created."}{" "}
                {data.email}
              </p>
              <div className={s.row}>
                Signed up with <strong>{done}</strong>
              </div>
              <div className={s.row}>
                Product updates{" "}
                <strong>{data.productUpdates ? "On" : "Off"}</strong>
              </div>
              <button
                type="button"
                autoFocus
                onClick={() => {
                  back.current = true;
                  touch([]);
                  say("");
                  fail("");
                  set(blank);
                  reveal(false);
                  finish("");
                }}
              >
                Start over
              </button>
            </div>
          ) : (
            <form
              noValidate
              className={s.card}
              onSubmit={(e) => {
                e.preventDefault();
                void run();
              }}
            >
              <h2 className={s.heading}>Create your account</h2>
              <div className={s.providers}>
                {(Object.keys(marks) as Provider[]).map((x) => (
                  <button
                    type="button"
                    key={x}
                    aria-label={"Sign up with " + x}
                    aria-disabled={!!busy}
                    aria-busy={busy === x}
                    onClick={() => void run(x)}
                  >
                    <svg
                      aria-hidden
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d={marks[x]} />
                    </svg>
                    {busy === x ? "…" : x}
                  </button>
                ))}
              </div>
              <div className={s.or}>or</div>
              {input("name")}
              {input("email")}
              <div>
                {input("password")}
                <div id={id + "strength"} className={s.meter}>
                  <span className={s.caption}>
                    {score
                      ? ["", "Weak", "Fair", "Good", "Strong"][score] +
                        " password"
                      : "Use 8 or more characters."}
                  </span>
                  <div>
                    {[1, 2, 3, 4].map((n) => (
                      <motion.span
                        key={n}
                        animate={{ opacity: n <= score ? 1 : 0.13 }}
                        transition={reduce ? instant : presets.snappy}
                      />
                    ))}
                  </div>
                </div>
              </div>
              <label className={s.opt}>
                <input
                  type="checkbox"
                  disabled={!!busy}
                  checked={data.productUpdates}
                  onChange={(e) =>
                    set({ ...data, productUpdates: e.target.checked })
                  }
                />
                Email me product updates
              </label>
              {(error || serverError) && (
                <div role="alert">{error || serverError}</div>
              )}
              <button
                type="submit"
                aria-busy={busy === "Email"}
                aria-disabled={!!busy}
                className={s.primary}
              >
                {busy === "Email" ? "Creating…" : "Create account"}
              </button>
              <div className={s.caption}>
                By signing up, you agree to the{" "}
                {termsHref ? (
                  <a href={termsHref}>Terms</a>
                ) : (
                  <button
                    type="button"
                    onClick={() => say("Terms · demo link")}
                  >
                    Terms
                  </button>
                )}{" "}
                and{" "}
                {privacyHref ? (
                  <a href={privacyHref}>Privacy policy</a>
                ) : (
                  <button
                    type="button"
                    onClick={() => say("Privacy policy · demo link")}
                  >
                    Privacy policy
                  </button>
                )}
                .
              </div>
            </form>
          )}
        </motion.div>
      </motion.div>
      <footer>
        <span role="status">{message}</span>Have an account?{" "}
        <button
          type="button"
          onClick={onSignIn ?? (() => say("Sign in · demo link"))}
        >
          Sign in
        </button>
      </footer>
    </section>
  );
}
export function SignupFormPreview() {
  return (
    <div className={s.frame}>
      <SignupForm />
    </div>
  );
}
