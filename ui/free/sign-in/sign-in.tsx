"use client";
import { useId, useState, useRef, useEffect } from "react";
import { motion } from "motion/react";
import { presets, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import s from "./sign-in.module.css";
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

export type SignInProps = {
  brand?: string;
  demoCode?: string;
  onSignIn?: (email: string, method: string, create: boolean) => void;
};
export function SignIn({
  brand = "UILeap",
  demoCode = "123456",
  onSignIn,
}: SignInProps) {
  const [email, address] = useState(""),
    [code, write] = useState(""),
    [step, go] = useState(0),
    [signup, mode] = useState(false),
    [error, warn] = useState(""),
    [seconds, count] = useState(0),
    [method, set] = useState(""),
    [busy, wait] = useState(false),
    id = useId(),
    input = useRef<HTMLInputElement>(null),
    title = useRef<HTMLHeadingElement>(null),
    reduce = useReducedMotion(),
    spring = reduce ? instant : presets.smooth,
    alive = useRef(0);
  useEffect(
    () => () => {
      alive.current++;
    },
    [],
  );
  useEffect(() => {
    if (step === 1 && seconds > 0) {
      const handle = setTimeout(() => count(seconds - 1), 1000);
      return () => clearTimeout(handle);
    }
  }, [seconds, step]);
  function move(next: number) {
    write("");
    go(next);
    warn("");
    requestAnimationFrame(() => {
      if (document.activeElement !== document.body && document.activeElement !== input.current) return;
      if (next === 2) title.current?.focus();
      else input.current?.focus();
    });
  }
  function proceed(provider?: string) {
    if (busy) return;
    if (!provider && (step === 0 ? !valid(email) : code !== demoCode)) {
      warn(
        step === 0
          ? "Enter a valid email address."
          : "Incorrect code. Try again.",
      );
      input.current?.select();
      return;
    }
    wait(true);
    const n = ++alive.current;
    setTimeout(() => {
      if (n !== alive.current) return;
      wait(false);
      if (!provider && !step) {
        count(30);
        address(email.trim());
        move(1);
        return;
      }
      const name = provider || "Email code",
        account = provider ? "demo@example.com" : email;
      address(account);
      set(name);
      move(2);
      onSignIn?.(account, name, signup);
    }, 450);
  }
  const label = step ? "Verification code" : "Email",
    suggest = email.replace(/@(gmial|gamil)\.com$/i, "@gmail.com");
  return (
    <motion.section className={s.root} layout={!reduce} transition={spring}>
      <motion.div
        key={step}
        initial={reduce ? false : { opacity: 0, x: step ? 14 : -14 }}
        animate={{ x: 0, opacity: 1 }}
        transition={spring}
      >
        <h2 className={s.heading} tabIndex={-1} ref={title}>
          {step === 2
            ? "Welcome to " + brand
            : step
              ? "Check your email"
              : signup
                ? "Create your account"
                : "Sign in to " + brand}
        </h2>
        {step === 2 ? (
          <>
            <p>
              {email} · {method}
            </p>
            <button
              className={s.primary}
              type="button"
              onClick={() => {
                address("");
                mode(false);
                move(0);
              }}
            >
              Sign out
            </button>
          </>
        ) : (
          <>
            <p className={s.caption}>
              {step ? (
                <>
                  {email}{" "}
                  <button
                    type="button"
                    aria-label="Change email"
                    disabled={busy}
                    onClick={() => move(0)}
                  >
                    Change
                  </button>
                </>
              ) : (
                "Use your email or choose another method."
              )}
            </p>
            <form
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                proceed();
              }}
            >
              <fieldset disabled={busy}>
                <Field id={id} label={label}>
                  <input
                    id={id}
                    ref={input}
                    className={s.entry}
                    type={step ? "text" : "email"}
                    autoComplete={step ? "one-time-code" : "email"}
                    inputMode={step ? "numeric" : "email"}
                    placeholder={step ? demoCode.length + " digits" : "name@example.com"}
                    aria-invalid={!!error}
                    aria-describedby={error ? id + "err" : undefined}
                    value={step ? code : email}
                    onChange={(e) => {
                      warn("");
                      if (step)
                        write(e.target.value.normalize("NFKC").replace(/\D/g, "").slice(0, demoCode.length));
                      else address(e.target.value);
                    }}
                  />
                </Field>
                {error && (
                  <div role="alert" id={id + "err"}>
                    {error}
                  </div>
                )}
                {!step && suggest !== email && (
                  <button
                    type="button"
                    onClick={() => {
                      warn("");
                      address(suggest);
                      input.current?.focus();
                    }}
                  >
                    Use {suggest}?
                  </button>
                )}
                {step === 1 && (
                  <small className={s.caption}>Demo code: {demoCode}</small>
                )}
                <button type="submit" className={s.primary}>
                  {busy ? "Working…" : step ? "Verify" : "Continue"}
                </button>
                {step ? (
                  <button
                    type="button"
                    disabled={seconds > 0}
                    onClick={() => {
                      count(30);
                      move(1);
                    }}
                  >
                    Resend code{seconds ? " in " + seconds + "s" : ""}
                  </button>
                ) : (
                  <>
                    <div className={s.divider}>or</div>
                    <button type="button" onClick={() => proceed("Passkey")}>
                      Sign in with a passkey
                    </button>
                    <div className={s.social}>
                      {Object.entries(icons).map(([name, d]) => (
                        <button
                          type="button"
                          key={name}
                          aria-label={"Continue with " + name}
                          onClick={() => proceed(name)}
                        >
                          <svg
                            viewBox="0 0 24 24"
                            width="16"
                            height="16"
                            aria-hidden="true"
                          >
                            <path d={d} fill="currentColor" />
                          </svg>
                          {name}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        mode(!signup);
                        move(0);
                      }}
                    >
                      {signup ? "Sign in" : "Sign up"}
                    </button>
                  </>
                )}
              </fieldset>
            </form>
          </>
        )}
      </motion.div>
    </motion.section>
  );
}
export function SignInPreview() {
  return (
    <div className={s.frame}>
      <SignIn />
      <p className={s.caption}>Demo only · No credentials are sent</p>
    </div>
  );
}
