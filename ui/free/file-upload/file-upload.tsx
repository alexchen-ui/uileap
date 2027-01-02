"use client";
import { useState, useRef, useEffect } from "react";
import { motion } from "motion/react";
import { presets, instant } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import s from "./file-upload.module.css";
type Task = { id: number; file: File; progress: number; state: string };
export type FileUploadProps = {
  label?: string;
  accept?: string;
  maxSize?: number;
  multiple?: boolean;
  disabled?: boolean;
  onUpload: (
    file: File,
    options: { signal: AbortSignal; onProgress: (percent: number) => void },
  ) => Promise<void>;
};
export function FileUpload({
  label = "Upload brief",
  accept = ".pdf,.md",
  maxSize = 10485760,
  multiple = true,
  disabled = false,
  onUpload,
}: FileUploadProps) {
  const [tasks, set] = useState<Task[]>([]),
    [drag, hover] = useState(false),
    input = useRef<HTMLInputElement>(null),
    browse = useRef<HTMLButtonElement>(null),
    seq = useRef(0),
    active = useRef(new Map<number, AbortController>()),
    reduce = useReducedMotion(),
    spring = reduce ? instant : presets.smooth;
  useEffect(() => {
    const map = active.current;
    return () => {
      map.forEach((c) => c.abort());
      map.clear();
    };
  }, []);
  function patch(id: number, state: string, p = 0) {
    set((a) =>
      a.map((t) =>
        t.id === id
          ? {
              ...t,
              state,
              progress: state === "Uploading" ? Math.max(t.progress, p) : p,
            }
          : t,
      ),
    );
  }
  function stop(id: number) {
    active.current.get(id)?.abort();
    active.current.delete(id);
  }
  async function start(t: Task) {
    stop(t.id);
    const controller = new AbortController(),
      signal = controller.signal;
    active.current.set(t.id, controller);
    patch(t.id, "Starting");
    patch(t.id, "Uploading");
    try {
      await onUpload(t.file, {
        signal,
        onProgress: (v) => {
          if (
            !signal.aborted &&
            active.current.get(t.id) === controller &&
            Number.isFinite(v)
          )
            patch(t.id, "Uploading", Math.round(Math.min(100, v)));
        },
      });
      if (!signal.aborted) patch(t.id, "Uploaded", 100);
    } catch {
      if (!signal.aborted) patch(t.id, "Failed");
    } finally {
      if (!signal.aborted) active.current.delete(t.id);
    }
  }
  const rules = accept.toLowerCase().split(",").map((rule) => rule.trim()).filter(Boolean);
  function add(files: FileList) {
    if (disabled || !files.length) return;
    if (!multiple) {
      active.current.forEach((c) => c.abort());
      active.current.clear();
      set([]);
    }
    for (const file of Array.from(files).slice(
      0,
      multiple ? files.length : 1,
    )) {
      const valid =
        !rules.length ||
        rules.some((rule) => {
            if (rule === "*/*") return true;
            return rule.startsWith(".")
              ? file.name.toLowerCase().endsWith(rule)
              : rule.endsWith("/*")
                ? file.type.startsWith(rule.slice(0, -1))
                : file.type === rule;
          });
      const t = {
        id: ++seq.current,
        file,
        progress: 0,
        state: !valid
          ? "Unsupported format"
          : file.size > maxSize
            ? "File too large"
            : "Ready",
      };
      set((a) => [...a, t]);
      if (t.state === "Ready") start(t);
    }
  }
  return (
    <section className={s.root}>
      <header
        data-drag={drag && !disabled}
        onDragOver={(e) => {
          e.preventDefault();
          hover(!disabled);
        }}
        onDragLeave={(e) => {
          if (!(e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget))) hover(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          hover(false);
          add(e.dataTransfer.files);
        }}
      >
        <input
          hidden
          type="file"
          ref={input}
          aria-label={label}
          accept={rules.includes("*/*") ? undefined : rules.join(",") || undefined}
          multiple={multiple}
          disabled={disabled}
          onChange={(e) => {
            if (e.target.files) add(e.target.files);
            e.target.value = "";
          }}
        />
        <svg
          aria-hidden="true"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          stroke="currentColor"
          fill="none"
          strokeWidth="1.6"
        >
          <path d="M4 16a6 6 0 0 1 2-11 7 7 0 0 1 13 4 4 4 0 0 1 0 8M12 21V9m-4 4 4-4 4 4" />
        </svg>
        <div>
          <h3 className={s.title}>{drag ? "Drop to upload" : label}</h3>
          <span className={s.caption}>
            {rules.includes("*/*") ? "All formats" : rules.join(", ") || "All formats"} · up to {maxSize / 1048576} MB
          </span>
        </div>
        <button
          ref={browse}
          className={s.primary}
          disabled={disabled}
          type="button"
          aria-label={"Browse files for " + label}
          onClick={() => input.current?.click()}
        >
          Browse
        </button>
      </header>
      {tasks.map((t) => (
        <motion.div
          key={t.id}
          initial={reduce ? false : { opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={spring}
          className={s.row}
        >
          <div>
            <strong>{t.file.name}</strong>
            <div role="status" className={s.caption}>
              {t.state} {t.state === "Uploading" ? t.progress + "%" : ""}
            </div>
          </div>
          {t.state === "Uploading" && (
            <button
              type="button"
              onClick={() => {
                stop(t.id);
                patch(t.id, "Canceled");
              }}
            >
              Cancel
            </button>
          )}
          {["Canceled", "Failed"].includes(t.state) && (
            <button type="button" disabled={disabled} onClick={() => start(t)}>
              Retry
            </button>
          )}
          <button
            type="button"
            aria-label={"Remove " + t.file.name}
            onClick={() => {
              stop(t.id);
              set((a) => a.filter((x) => t.id !== x.id));
              browse.current?.focus();
            }}
          >
            ×
          </button>
          {t.state === "Uploading" && (
            <div
              className={s.track}
              role="progressbar"
              aria-label={t.file.name}
              aria-valuenow={t.progress}
            >
              <motion.div
                transition={spring}
                animate={{ scaleX: t.progress / 100 }}
                initial={false}
              />
            </div>
          )}
        </motion.div>
      ))}
    </section>
  );
}
export function FileUploadPreview() {
  return (
    <div className={s.frame}>
      <FileUpload
        onUpload={(_, { signal, onProgress }) =>
          new Promise<void>((resolve, reject) => {
            let n = 0;
            const t = setInterval(() => {
              onProgress(++n * 5);
              if (n === 20) {
                clearInterval(t);
                resolve();
              }
            }, 130);
            signal.addEventListener(
              "abort",
              () => {
                clearInterval(t);
                reject();
              },
              { once: true },
            );
          })
        }
      />
    </div>
  );
}
