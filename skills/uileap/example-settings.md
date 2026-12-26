# Profile settings

Use a single form when several fields must succeed together. Install input and button, then match the actual alias. Save receives a validated name and resolves only after the host persists it. Keep permission checks and normalization on the server. Key this screen by account ID so a new user never sees another draft.

~~~tsx
"use client";
import { useRef, useState } from "react";
import { Input } from "@/components/uileap/free/input/input";
import { Button } from "@/components/uileap/free/button/button";
import css from "./settings.module.css";

export function Settings({ initial, save }: {
  initial: string;
  save: (name: string) => Promise<void>;
}) {
  const [draft, edit] = useState(initial);
  const [saved, commit] = useState(initial);
  const [error, setError] = useState("");
  const [status, announce] = useState("");
  const [busy, pending] = useState(false);
  const field = useRef<HTMLFormElement>(null);
  const lock = useRef(false);
  return <main className={css.page}>
    <h1>Profile settings</h1>
    <form ref={field} noValidate onSubmit={async event => {
      event.preventDefault();
      if (lock.current) return;
      const name = draft.trim();
      if (!name) {
        setError("Enter a display name.");
        event.currentTarget.querySelector("input")?.focus();
        return;
      }
      if (name === saved) return;
      lock.current = true;
      pending(true);
      announce("Saving profile…");
      try {
        await save(name);
        edit(name);
        commit(name);
        announce("Profile saved.");
      } catch {
        announce("Could not save. Your changes are still here. Try again.");
      } finally {
        lock.current = false;
        pending(false);
      }
    }}>
      <Input label="Display name" name="displayName" autoComplete="nickname"
        required readOnly={busy} value={draft} error={error || undefined}
        onChange={event => {
          edit(event.target.value);
          setError("");
          announce("");
        }}/>
      {draft !== saved && <button type="button" disabled={busy} onClick={() => {
        edit(saved);
        setError("");
        announce("Changes discarded.");
        field.current?.querySelector("input")?.focus();
      }}>Discard changes</button>}
      <Button type="submit" loading={busy} aria-disabled={draft.trim() === saved}>
        Save profile
      </Button>
      <p role="status">{status}</p>
    </form>
  </main>;
}
~~~

~~~css
.page { max-inline-size: 40rem; margin-inline: auto; padding: 1rem; }
.page form { display: grid; gap: 1rem; }
.page button { justify-self: start; }
.page p { min-block-size: 1.5em; margin: 0; }
~~~

## Validate the boundary

Supply a test save function that rejects once and succeeds on retry. Enter a blank name, then a valid one containing accented characters. Confirm the invalid field receives focus, retry preserves the value and rapid Enter presses produce one request. Check the saved status with a screen reader. On a different account remount with its own initial value. Verify the application's own route guard handles unsaved navigation.

## Integration decisions

Keep one submit path for Enter and the visible action. The discard control has its own button type and returns focus before it disappears. It restores the last acknowledged value, including a successful save made in this session. The form ref scopes focus to this instance. Use a separate instance for another account.

| Probe | Expected |
| --- | --- |
| Save a blank name | Focus on Display name, no request |
| Reject an update | Original input still present, discard available |
| Save a trimmed name, edit again, discard | Last saved name restored without a second write |
| Return after permission was revoked | Server rejects, host offers safe recovery without treating the draft as saved |
