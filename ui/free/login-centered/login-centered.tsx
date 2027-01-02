"use client";
import { useId, useState, useRef, useEffect } from "react";
import { motion } from "motion/react";
import { presets, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import s from "./login-centered.module.css";
import { Field } from "../field";
const valid = (value: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

// Simple Icons, CC0
const icons = {
  Google:
    "M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z",
  Apple:
    "M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701",
  GitHub:
    "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12",
};

export type LoginCenteredProps = {
  brand?: string;
  demoCode?: string;
  onComplete?: (email: string, method: string, signup: boolean) => void;
  termsHref?: string;
  privacyHref?: string;
};
export function LoginCentered({
  brand = "UILeap",
  demoCode = "482913",
  onComplete,
  termsHref,
  privacyHref,
}: LoginCenteredProps) {
  const id = useId(),
    [signup, mode] = useState(false),
    [step, go] = useState("start"),
    [email, address] = useState(""),
    [code, set] = useState(""),
    [error, warn] = useState(""),
    [seconds, count] = useState(0),
    [method, useMethod] = useState(""),
    reduce = useReducedMotion(),
    field = useRef<HTMLInputElement>(null),
    title = useRef<HTMLHeadingElement>(null);
  const complete = useRef(onComplete);
  useEffect(() => { complete.current = onComplete; }, [onComplete]);
  useEffect(() => {
    if (step === "email" || step === "code") field.current?.focus();
    if (step === "done" && document.activeElement === document.body) title.current?.focus({ preventScroll: true });
  }, [step, signup]);
  useEffect(() => {
    if (seconds && step === "code") {
      const t = setTimeout(() => count(seconds - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [seconds, step]);
  function change(next: string) {
    go(next);
    set("");
    warn("");
  }
  function finish(provider: string) {
    useMethod(provider);
    change("waiting");
  }
  useEffect(() => {
    if (step === "waiting") {
      const t = setTimeout(() => {
        go("done");
        complete.current?.(email, method, signup);
      }, 650);
      return () => clearTimeout(t);
    }
  }, [step, method, email, signup]);
  const otp = step === "code",
    label = otp ? "Verification code" : signup ? "Work email" : "Email";
  return (
    <section className={s.root}>
      <header>
        <strong>{brand}</strong>
        {step !== "done" && step !== "waiting" && (
          <button
            type="button"
            onClick={() => {
              mode(!signup);
              change(signup ? "start" : "email");
            }}
          >
            {signup ? "Sign in" : "Sign up"}
          </button>
        )}
      </header>
      <motion.div
        layout={!reduce}
        transition={reduce ? instant : presets.smooth}
        className={s.card}
      >
        <motion.div
          key={step + String(signup)}
          initial={reduce ? false : { opacity: 0, y: 7 }}
          animate={{ opacity: 1, y: 0 }}
          transition={reduce ? instant : presets.snappy}
        >
          <h2 ref={title} tabIndex={-1} className={s.heading}>
            {step === "done"
              ? signup
                ? "Welcome"
                : "Welcome back"
              : step === "waiting"
                ? "Signing in…"
                : otp
                  ? "Check your email"
                  : signup
                    ? "Create your account"
                    : "Sign in to " + brand}
          </h2>
          {step === "start" ? (
            <>
              <span className={s.caption}>Choose how to sign in.</span>
              <button
                type="button"
                className={s.primary}
                onClick={() => finish("Passkey")}
              >
                Sign in with passkey
              </button>
              <button type="button" onClick={() => change("email")}>
                Use email instead
              </button>
              <div className={s.row}>
                {Object.entries(icons).map(([name, d]) => (
                  <button
                    type="button"
                    aria-label={"Continue with " + name}
                    key={name}
                    onClick={() => finish(name)}
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path d={d} fill="currentColor" />
                    </svg>
                    {name}
                  </button>
                ))}
              </div>
            </>
          ) : step === "done" || step === "waiting" ? (
            <>
              <span role="status">
                {method} · {email || "Demo account"}
              </span>
              <button
                type="button"
                onClick={() => {
                  address("");
                  mode(false);
                  change("start");
                }}
              >
                {step === "done" ? "Sign out" : "Cancel"}
              </button>
            </>
          ) : (
            <form
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                if (otp ? code !== demoCode : !valid(email)) {
                  warn(
                    otp
                      ? "Check the " + demoCode.length + " digits and try again."
                      : "Enter a valid email address.",
                  );
                  field.current?.focus();
                  return;
                }
                if (otp) finish("Email code");
                else {
                  address(email.trim());
                  count(30);
                  change("code");
                }
              }}
            >
              {otp && (
                <span className={s.caption}>
                  {email} · Demo code: {demoCode}
                </span>
              )}
              <Field inline id={id} label={label}>
                <input
                  ref={field}
                  className={s.entry}
                  id={id}
                  aria-label={label}
                  type={otp ? "text" : "email"}
                  inputMode={otp ? "numeric" : "email"}
                  autoComplete={otp ? "one-time-code" : "email"}
                  value={otp ? code : email}
                  onChange={(e) => {
                    warn("");
                    if (otp) set(e.target.value.normalize("NFKC").replace(/\D/g, "").slice(0, demoCode.length));
                    else address(e.target.value);
                  }}
                  aria-invalid={!!error}
                  aria-describedby={error ? id + "err" : undefined}
                />
              </Field>
              {error && (
                <span role="alert" id={id + "err"}>
                  {error}
                </span>
              )}
              <button type="submit" className={s.primary}>
                {otp ? "Verify" : signup ? "Create account" : "Send code"}
              </button>
              {otp && (
                <button
                  type="button"
                  disabled={!!seconds}
                  onClick={() => {
                    change("code");
                    count(30);
                    field.current?.focus();
                  }}
                >
                  Resend{seconds ? " in " + seconds + "s" : ""}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  if (!otp) {
                    address("");
                    mode(false);
                  }
                  change(otp ? "email" : "start");
                }}
              >
                {otp ? "Change email" : "Back"}
              </button>
            </form>
          )}
        </motion.div>
      </motion.div>
      <footer className={s.caption}>
        Demo only {termsHref && <a href={termsHref}>Terms</a>}{" "}
        {privacyHref && <a href={privacyHref}>Privacy</a>}
      </footer>
    </section>
  );
}
export function LoginCenteredPreview() {
  return (
    <div className={s.frame}>
      <LoginCentered />
    </div>
  );
}
