"use client";

import * as React from "react";
import {
  Upload,
  RotateCw,
  X,
  Check,
  FileText,
  Image as ImageIcon,
  Film,
  File as FileIcon,
} from "lucide-react";
import { useReducedMotion } from "../../use-reduced-motion";
import "../../motion";
import "../foundation.css";
import styles from "./file-dropzone.module.css";

export type FileDropzoneStatus = "idle" | "uploading" | "uploaded" | "error";

export interface FileDropzoneItem {
  id: string;
  name: string;
  size: number;
  status?: FileDropzoneStatus;
  progress?: number;
  error?: string;
  retryable?: boolean;
  file?: File;
  preview?: string;
}

export interface FileDropzoneUpload {
  onProgress: (percent: number) => void;
  signal: AbortSignal;
}

export interface FileDropzoneProps {
  accept?: string;
  multiple?: boolean;
  maxFiles?: number;
  maxSize?: number;
  label?: string;
  description?: string;
  note?: string;
  dropLabel?: string;
  defaultItems?: FileDropzoneItem[];
  listPlacement?: "below" | "inside";
  compactAt?: number;
  onFilesChange?: (files: File[]) => void;
  onUpload?: (
    item: FileDropzoneItem,
    options: FileDropzoneUpload,
  ) => Promise<void>;
  className?: string;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb < 10 ? kb.toFixed(1) : Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

function matchesAccept(file: File, accept?: string): boolean {
  if (!accept) return true;
  const lower = file.name.toLowerCase();
  const type = (file.type || "").toLowerCase();
  return accept
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .some((rule) => {
      if (!rule) return true;
      if (rule.startsWith(".")) return lower.endsWith(rule);
      if (rule.endsWith("/*")) return type.startsWith(rule.slice(0, -1));
      return type === rule;
    });
}

function TypeIcon({ name }: { name: string }) {
  const ext = (name.split(".").pop() || "").toLowerCase();
  if (["jpg", "jpeg", "png", "gif", "webp", "svg", "avif"].includes(ext))
    return <ImageIcon size={16} aria-hidden="true" />;
  if (["mp4", "mov", "webm", "mkv"].includes(ext))
    return <Film size={16} aria-hidden="true" />;
  if (ext === "pdf") return <FileText size={16} aria-hidden="true" />;
  return <FileIcon size={16} aria-hidden="true" />;
}

export function FileDropzone({
  accept,
  multiple = true,
  maxFiles = 5,
  maxSize,
  label = "Add files",
  description = "Drop files here or choose from your device",
  note,
  dropLabel = "Drop to add files",
  defaultItems = [],
  listPlacement = "below",
  compactAt,
  onFilesChange,
  onUpload,
  className,
}: FileDropzoneProps) {
  const reducedMotion = useReducedMotion();
  const [items, renderItems] = React.useState<FileDropzoneItem[]>(
    () => defaultItems,
  );
  // Keep queued upload callbacks and rapid additions on the same snapshot.
  const currentItems = React.useRef(items);
  const setItems = React.useCallback(
    (update: (prev: FileDropzoneItem[]) => FileDropzoneItem[]) => {
      const next = update(currentItems.current);
      currentItems.current = next;
      renderItems(next);
    },
    [],
  );
  const [dragging, setDragging] = React.useState(false);
  const [alertMessage, setAlertMessage] = React.useState<string | null>(null);
  const [statusMessage, setStatusMessage] = React.useState("");
  const [dims, setDims] = React.useState({ w: 100, h: 100 });

  const rootRef = React.useRef<HTMLDivElement>(null);
  const surfaceRef = React.useRef<HTMLDivElement>(null);
  const targetRef = React.useRef<HTMLButtonElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const listRef = React.useRef<HTMLUListElement>(null);
  const dragDepthRef = React.useRef(0);
  const pointerOverRef = React.useRef(false);
  const controllersRef = React.useRef<Map<string, AbortController>>(new Map());
  const objectUrlsRef = React.useRef<Map<string, string>>(new Map());

  const descId = React.useId();
  const noteId = React.useId();

  React.useEffect(() => {
    const el = surfaceRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => {
      setDims({
        w: Math.max(2, el.clientWidth),
        h: Math.max(2, el.clientHeight),
      });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  React.useEffect(() => {
    return () => {
      controllersRef.current.forEach((ac) => ac.abort());
      controllersRef.current.clear();
      objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      objectUrlsRef.current.clear();
    };
  }, []);

  const notifyFiles = React.useCallback(
    (next: FileDropzoneItem[]) => {
      if (!onFilesChange) return;
      onFilesChange(
        next
          .filter((i) => i.retryable !== false || i.status !== "error")
          .map((i) => i.file)
          .filter((f): f is File => Boolean(f)),
      );
    },
    [onFilesChange],
  );

  const runUpload = React.useCallback(
    (item: FileDropzoneItem) => {
      if (!onUpload) return;
      controllersRef.current.get(item.id)?.abort();
      const ac = new AbortController();
      controllersRef.current.set(item.id, ac);

      setItems((prev) =>
        prev.map((x) =>
          x.id === item.id
            ? { ...x, status: "uploading", progress: 0, error: undefined }
            : x,
        ),
      );
      setStatusMessage(`Uploading ${item.name}`);

      Promise.resolve()
        .then(() =>
          ac.signal.aborted
            ? undefined
            : onUpload(item, {
                signal: ac.signal,
                onProgress: (percent) => {
                  if (ac.signal.aborted) return;
                  const clamped = Math.max(0, Math.min(100, percent));
                  setItems((prev) =>
                    prev.map((x) =>
                      x.id === item.id ? { ...x, progress: clamped } : x,
                    ),
                  );
                },
              }),
        )
        .then(() => {
          if (ac.signal.aborted) return;
          controllersRef.current.delete(item.id);
          setItems((prev) =>
            prev.map((x) =>
              x.id === item.id
                ? { ...x, status: "uploaded", progress: 100 }
                : x,
            ),
          );
          setStatusMessage(`${item.name} uploaded`);
        })
        .catch((err: unknown) => {
          if (ac.signal.aborted) return;
          controllersRef.current.delete(item.id);
          const msg = err instanceof Error ? err.message : "Upload failed";
          setItems((prev) =>
            prev.map((x) =>
              x.id === item.id
                ? { ...x, status: "error", error: msg, retryable: true }
                : x,
            ),
          );
          setStatusMessage(`${item.name} failed: ${msg}`);
        });
    },
    [onUpload],
  );

  const addFiles = React.useCallback(
    (fileList: FileList | File[]) => {
      setAlertMessage(null);
      const incoming = Array.from(fileList).slice(0, multiple ? undefined : 1);
      if (!incoming.length) return;

      const added: FileDropzoneItem[] = [];
      let limitHit = false;

      setItems((prev) => {
        if (!multiple) {
          controllersRef.current.forEach((controller) => controller.abort());
          controllersRef.current.clear();
          objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
          objectUrlsRef.current.clear();
        }
        const base = multiple ? [...prev] : [];
        for (const file of incoming) {
          if (base.length >= maxFiles) {
            limitHit = true;
            break;
          }
          const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
          const validType = matchesAccept(file, accept);
          const validSize = maxSize == null || file.size <= maxSize;

          let preview: string | undefined;
          if (validType && validSize && file.type.startsWith("image/")) {
            preview = URL.createObjectURL(file);
            objectUrlsRef.current.set(id, preview);
          }

          if (!validType) {
            const bad: FileDropzoneItem = {
              id,
              name: file.name,
              size: file.size,
              status: "error",
              error: "Unsupported file type",
              retryable: false,
              file,
            };
            base.push(bad);
            setAlertMessage(`${file.name} is not an accepted file type.`);
          } else if (!validSize && maxSize != null) {
            const bad: FileDropzoneItem = {
              id,
              name: file.name,
              size: file.size,
              status: "error",
              error: `Exceeds ${formatFileSize(maxSize)} limit`,
              retryable: false,
              file,
            };
            base.push(bad);
            setAlertMessage(
              `${file.name} exceeds the ${formatFileSize(maxSize)} limit.`,
            );
          } else {
            const ok: FileDropzoneItem = {
              id,
              name: file.name,
              size: file.size,
              status: onUpload ? "uploading" : "idle",
              progress: 0,
              file,
              preview,
              retryable: Boolean(onUpload),
            };
            base.push(ok);
            added.push(ok);
          }
        }
        notifyFiles(base);
        return base;
      });

      if (limitHit) {
        setAlertMessage(`Maximum of ${maxFiles} files allowed.`);
      }
      added.forEach((item) => {
        if (onUpload) runUpload(item);
      });
    },
    [accept, maxFiles, maxSize, multiple, notifyFiles, onUpload, runUpload],
  );

  const removeItem = React.useCallback(
    (id: string) => {
      controllersRef.current.get(id)?.abort();
      controllersRef.current.delete(id);
      const url = objectUrlsRef.current.get(id);
      if (url) {
        URL.revokeObjectURL(url);
        objectUrlsRef.current.delete(id);
      }

      setItems((prev) => {
        const idx = prev.findIndex((x) => x.id === id);
        if (idx === -1) return prev;
        const removed = prev[idx];
        const next = prev.filter((x) => x.id !== id);
        notifyFiles(next);
        setStatusMessage(`Removed ${removed.name}`);

        requestAnimationFrame(() => {
          if (document.activeElement !== document.body && !listRef.current?.contains(document.activeElement)) return;
          const rows =
            listRef.current?.querySelectorAll<HTMLLIElement>("li[data-id]");
          if (rows && rows.length > 0) {
            const targetIdx = Math.min(idx, rows.length - 1);
            rows[targetIdx]
              ?.querySelector<HTMLButtonElement>('button[data-action="remove"]')
              ?.focus();
          } else {
            targetRef.current?.focus();
          }
        });
        return next;
      });
    },
    [notifyFiles],
  );

  React.useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const active = document.activeElement as HTMLElement | null;
      const tag = active?.tagName.toLowerCase();
      if (tag === "input" || tag === "textarea" || active?.isContentEditable)
        return;
      if (
        !pointerOverRef.current &&
        !(active && rootRef.current?.contains(active))
      )
        return;
      if (e.clipboardData?.files?.length) {
        e.preventDefault();
        addFiles(e.clipboardData.files);
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [addFiles]);

  const handleListKeyDown = (e: React.KeyboardEvent<HTMLUListElement>) => {
    if (e.defaultPrevented || e.nativeEvent.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>(
      "button[data-action]",
    );
    const li = btn?.closest<HTMLLIElement>("li[data-id]");
    if (!btn || !li || !listRef.current) return;

    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      e.stopPropagation();
      const rows = Array.from(
        listRef.current.querySelectorAll<HTMLLIElement>("li[data-id]"),
      );
      const nextIdx = rows.indexOf(li) + (e.key === "ArrowDown" ? 1 : -1);
      if (nextIdx >= 0 && nextIdx < rows.length) {
        const action = btn.dataset.action;
        const match = rows[nextIdx].querySelector<HTMLButtonElement>(
          `button[data-action="${action}"]`,
        );
        const fallback = rows[nextIdx].querySelector<HTMLButtonElement>(
          'button[data-action="remove"]',
        );
        (match ?? fallback)?.focus();
      }
    } else if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      e.stopPropagation();
      if (li.dataset.id) removeItem(li.dataset.id);
    }
  };

  const isCompact = compactAt != null && items.length >= compactAt;
  const computedNote =
    note ??
    (accept || maxSize
      ? `${accept ?? "Any file"}${maxSize ? ` up to ${formatFileSize(maxSize)}` : ""}`
      : `Up to ${maxFiles} files`);

  const listNode = items.length > 0 && (
    <div className={styles.listWrap}>
      <ul
        ref={listRef}
        className={styles.list}
        aria-label="Selected files"
        onKeyDown={handleListKeyDown}
      >
        {items.map((item) => (
          <li
            key={item.id}
            data-id={item.id}
            className={styles.row}
            data-status={item.status ?? "idle"}
          >
            <div className={styles.thumb}>
              {item.preview ? (
                <img src={item.preview} alt="" />
              ) : (
                <TypeIcon name={item.name} />
              )}
            </div>
            <div className={styles.meta}>
              <div className={styles.name} title={item.name}>
                {item.name}
              </div>
              <div className={styles.sub}>
                <span className={styles.size}>{formatFileSize(item.size)}</span>
                {item.status && item.status !== "idle" && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className={styles.stateText} data-tone={item.status}>
                      {item.status === "uploaded" && (
                        <>
                          <Check size={12} aria-hidden="true" />
                          Uploaded
                        </>
                      )}
                      {item.status === "uploading" &&
                        `Uploading ${Math.round(item.progress ?? 0)}%`}
                      {item.status === "error" &&
                        `Failed: ${item.error ?? "Upload error"}`}
                    </span>
                  </>
                )}
              </div>
              {item.status === "uploading" && (
                <div
                  className={styles.progTrack}
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(item.progress ?? 0)}
                  aria-label={`Uploading ${item.name}`}
                >
                  <div
                    className={styles.progFill}
                    style={{ width: `${item.progress ?? 0}%` }}
                  />
                </div>
              )}
            </div>
            <div className={styles.actions}>
              {item.status === "error" && item.retryable && onUpload && (
                <button
                  type="button"
                  data-action="retry"
                  className={styles.retryBtn}
                  aria-label={`Retry ${item.name}`}
                  onClick={() => runUpload(item)}
                >
                  <RotateCw size={13} aria-hidden="true" />
                  <span className={styles.retryLabel}>Retry</span>
                </button>
              )}
              <button
                type="button"
                data-action="remove"
                className={styles.removeBtn}
                aria-label={`Remove ${item.name}`}
                onClick={() => removeItem(item.id)}
              >
                <X size={14} aria-hidden="true" />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <div
      ref={rootRef}
      className={[styles.root, reducedMotion ? styles.reduced : "", className]
        .filter(Boolean)
        .join(" ")}
      data-placement={listPlacement}
      onMouseEnter={() => {
        pointerOverRef.current = true;
      }}
      onMouseLeave={() => {
        pointerOverRef.current = false;
      }}
    >
      <div
        ref={surfaceRef}
        className={styles.surface}
        data-drag={dragging ? "true" : "false"}
        onDragEnter={(e) => {
          e.preventDefault();
          dragDepthRef.current += 1;
          setDragging(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (e.dataTransfer) e.dataTransfer.dropEffect = "copy";
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
          if (dragDepthRef.current === 0) setDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          dragDepthRef.current = 0;
          setDragging(false);
          if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
        }}
      >
        <svg
          className={styles.borderSvg}
          viewBox={`0 0 ${dims.w} ${dims.h}`}
          aria-hidden="true"
        >
          <rect
            className={styles.borderRect}
            x={1}
            y={1}
            width={Math.max(1, dims.w - 2)}
            height={Math.max(1, dims.h - 2)}
            rx={13}
            ry={13}
          />
        </svg>

        <button
          ref={targetRef}
          type="button"
          className={styles.target}
          data-compact={isCompact ? "true" : "false"}
          aria-describedby={`${descId} ${noteId}`}
          onClick={() => inputRef.current?.click()}
        >
          <span className={styles.papers} aria-hidden="true">
            <i className={styles.back}/><i className={styles.middle}/><i className={styles.front}><Upload size={20} /></i>
          </span>
          <span className={styles.copy}>
            <span className={styles.label}>{dragging ? dropLabel : label}</span>
            <span id={descId} className={styles.desc}>
              {description}
            </span>
            <span id={noteId} className={styles.note}>
              {computedNote}
            </span>
          </span>
          {isCompact && (
            <span className={styles.compactCta} aria-hidden="true">
              Browse
            </span>
          )}
        </button>

        <input
          ref={inputRef}
          type="file"
          className={styles.hiddenInput}
          accept={accept}
          multiple={multiple}
          tabIndex={-1}
          aria-hidden="true"
          onChange={(e) => {
            if (e.target.files?.length) addFiles(e.target.files);
            e.target.value = "";
          }}
        />

        {listPlacement === "inside" && listNode}
      </div>

      {alertMessage && (
        <div role="alert" className={styles.alert}>
          <span>{alertMessage}</span>
          <button
            type="button"
            className={styles.alertClose}
            aria-label="Dismiss error"
            onClick={() => setAlertMessage(null)}
          >
            <X size={14} aria-hidden="true" />
          </button>
        </div>
      )}

      {listPlacement === "below" && listNode}

      <div role="status" aria-live="polite" className={styles.srOnly}>
        {statusMessage}
      </div>
    </div>
  );
}
