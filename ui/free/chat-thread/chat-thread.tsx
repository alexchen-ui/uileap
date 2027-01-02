"use client";
import * as motionBase from "../../motion";
import { Field } from "../field";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "../../use-reduced-motion";
import { easeOut, instant, presets, timing } from "../../motion";
import "../foundation.css";
import styles from "./chat-thread.module.css";

export interface ChatParticipant {
  id: string;
  name: string;
  avatar?: string;
}

export interface ChatAttachment {
  id: string;
  kind: "image" | "file";
  name: string;
  url: string;
  size?: number;
  width?: number;
  height?: number;
}

export interface ChatReaction {
  emoji: string;
  count: number;
  mine?: boolean;
}

export type ChatMessageStatus =
  | "sending"
  | "sent"
  | "delivered"
  | "read"
  | "failed";

export interface ChatMessage {
  id: string;
  authorId: string;
  text?: string;
  createdAt: Date | string | number;
  attachments?: ChatAttachment[];
  reactions?: ChatReaction[];
  status?: ChatMessageStatus;
}

export interface ChatDraft {
  text: string;
  files: File[];
}

export interface ChatComposerLabels {
  send?: string;
  attach?: string;
  attachments?: string;
  removeFile?: (name: string) => string;
}

export interface ChatThreadLabels extends ChatComposerLabels {
  sending?: string;
  sent?: string;
  delivered?: string;
  read?: string;
  failed?: string;
  retry?: string;
  today?: string;
  yesterday?: string;
  jumpToLatest?: string;
  unknownAuthor?: string;
  addReaction?: string;
  reactions?: string;
  readBy?: (names: string[]) => string;
  typing?: (names: string[]) => string;
  newMessages?: (count: number) => string;
  reactWith?: (emoji: string) => string;
  reactionCount?: (emoji: string, count: number, mine: boolean) => string;
}

export interface ChatThreadHandle {
  scrollToBottom: (smooth?: boolean) => void;
  focusComposer: () => void;
}

export interface ChatComposerProps {
  onSend: (draft: ChatDraft) => void;
  placeholder?: string;
  allowAttachments?: boolean;
  accept?: string;
  disabled?: boolean;
  labels?: ChatComposerLabels;
  className?: string;
}

export interface ChatThreadProps {
  participants: ChatParticipant[];
  currentUserId: string;
  messages?: ChatMessage[];
  defaultMessages?: ChatMessage[];
  typing?: string[];
  readBy?: Record<string, string>;
  onSend?: (draft: ChatDraft) => void | Promise<void>;
  onReact?: (messageId: string, emoji: string) => void;
  onRetry?: (messageId: string) => void;
  /** Reports a rejected send. Controlled callers own the corresponding message status. */
  onSendError?: (error: unknown, draft: ChatDraft) => void;
  reactions?: string[];
  placeholder?: string;
  composer?: boolean;
  allowAttachments?: boolean;
  accept?: string;
  groupWindow?: number;
  locale?: string;
  label?: string;
  labels?: ChatThreadLabels;
  className?: string;
}

const DEFAULT_REACTIONS = ["👍", "❤", "😂", "🎉", "👀", "🙏"];
const MAX_FILES = 10;

export function formatBytes(bytes = 0): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb < 10 ? kb.toFixed(1) : Math.round(kb)} KB`;
  const mb = kb / 1024;
  return `${mb < 10 ? mb.toFixed(1) : Math.round(mb)} MB`;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function toDate(value: Date | string | number): Date {
  return value instanceof Date ? value : new Date(value);
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function formatDayLabel(
  date: Date,
  locale: string,
  todayLabel: string,
  yesterdayLabel: string,
): string {
  const now = new Date();
  if (isSameDay(date, now)) return todayLabel;
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (isSameDay(date, yesterday)) return yesterdayLabel;
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
  }).format(date);
}

function formatTimeLabel(date: Date, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export const ChatComposer = React.forwardRef<
  HTMLTextAreaElement,
  ChatComposerProps
>(function ChatComposer(
  {
    onSend,
    placeholder = "Message",
    allowAttachments = true,
    accept,
    disabled = false,
    labels,
    className,
  },
  forwardedRef,
) {
  const reduced = useReducedMotion();
  const [text, setText] = React.useState("");
  const [files, setFiles] = React.useState<File[]>([]);
  const [sendCount, setSendCount] = React.useState(0);

  const fieldId = React.useId();
  const innerTextareaRef = React.useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  React.useImperativeHandle(
    forwardedRef,
    () => innerTextareaRef.current as HTMLTextAreaElement,
  );

  const canSend = !disabled && (text.trim().length > 0 || files.length > 0);

  const resizeTextarea = React.useCallback(() => {
    const el = innerTextareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    const maxHeight = 132;
    el.style.height = `${Math.min(el.scrollHeight, maxHeight)}px`;
  }, []);

  React.useEffect(() => {
    resizeTextarea();
  }, [text, resizeTextarea]);

  const addFiles = React.useCallback(
    (incoming: FileList | File[]) => {
      if (!allowAttachments || disabled) return;
      const list = Array.from(incoming);
      setFiles((prev) => [...prev, ...list].slice(0, MAX_FILES));
    },
    [allowAttachments, disabled],
  );

  const handleSubmit = React.useCallback(() => {
    if (!canSend) return;
    onSend({ text: text.trim(), files });
    setText("");
    setFiles([]);
    setSendCount((n) => n + 1);
    requestAnimationFrame(() => {
      if (innerTextareaRef.current) {
        innerTextareaRef.current.style.height = "32px";
      }
    });
  }, [canSend, onSend, text, files]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div
      className={[styles.composer, className ?? ""].filter(Boolean).join(" ")}
      onDragOver={(e) => {
        if (allowAttachments && !disabled) e.preventDefault();
      }}
      onDrop={(e) => {
        if (!allowAttachments || disabled) return;
        e.preventDefault();
        if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files);
      }}
    >
      <AnimatePresence initial={false}>
        {files.length > 0 ? (
          <motion.div
            className={styles.tray}
            aria-label={labels?.attachments ?? "Attachments"}
            initial={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={reduced ? { duration: timing.fade } : presets.snappy}
          >
            {files.map((file, idx) => (
              <span key={`${file.name}-${idx}`} className={styles.trayChip}>
                <span className={styles.trayName}>{file.name}</span>
                <span className={styles.traySize}>
                  {formatBytes(file.size)}
                </span>
                <button
                  type="button"
                  className={styles.trayRemove}
                  aria-label={
                    labels?.removeFile
                      ? labels.removeFile(file.name)
                      : `Remove ${file.name}`
                  }
                  onClick={() =>
                    setFiles((prev) => prev.filter((_, i) => i !== idx))
                  }
                >
                  &times;
                </button>
              </span>
            ))}
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className={styles.inputRow}>
        {allowAttachments ? (
          <>
            <input
              ref={fileInputRef}
              type="file"
              className={styles.hiddenInput}
              accept={accept}
              multiple
              disabled={disabled}
              onChange={(e) => {
                if (e.target.files?.length) addFiles(e.target.files);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              className={styles.attachButton}
              disabled={disabled}
              aria-label={labels?.attach ?? "Attach files"}
              onClick={() => fileInputRef.current?.click()}
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M11.8 4.8L6.2 10.4a1.9 1.9 0 0 1-2.7-2.7l6.2-6.2a3.1 3.1 0 0 1 4.4 4.4l-6.4 6.4a4.2 4.2 0 0 1-6-6l5.6-5.6"
                  stroke="currentColor"
                  strokeWidth="1.45"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </>
        ) : null}

        <Field inline id={fieldId} label={placeholder}>
          <textarea
            id={fieldId}
            ref={innerTextareaRef}
            rows={1}
            className={styles.textarea}
            value={text}
            disabled={disabled}
            placeholder={placeholder}
            aria-label={placeholder}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            onPaste={(e) => {
              if (e.clipboardData.files?.length)
                addFiles(e.clipboardData.files);
            }}
          />
        </Field>

        <button
          type="button"
          className={styles.sendButton}
          disabled={!canSend}
          aria-label={labels?.send ?? "Send message"}
          onClick={handleSubmit}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={sendCount}
              className={styles.sendIcon}
              initial={reduced ? false : { y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={reduced ? undefined : { y: -12, opacity: 0 }}
              transition={
                reduced
                  ? instant
                  : { duration: motionBase.durations.swap, ease: easeOut }
              }
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M8 12.5V3.5M8 3.5L4.25 7.25M8 3.5l3.75 3.75"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </motion.span>
          </AnimatePresence>
        </button>
      </div>
    </div>
  );
});

export const ChatThread = React.forwardRef<ChatThreadHandle, ChatThreadProps>(
  function ChatThread(
    {
      participants,
      currentUserId,
      messages: controlledMessages,
      defaultMessages = [],
      typing = [],
      readBy = {},
      onSend,
      onReact,
      onRetry,
      onSendError,
      reactions = DEFAULT_REACTIONS,
      placeholder = "Message",
      composer = true,
      allowAttachments = true,
      accept,
      groupWindow = 300000,
      locale = "en-US",
      label = "Conversation",
      labels,
      className,
    },
    forwardedRef,
  ) {
    const reduced = useReducedMotion();
    const isControlled = controlledMessages !== undefined;
    const [uncontrolledMessages, setUncontrolledMessages] =
      React.useState<ChatMessage[]>(defaultMessages);
    const messages = isControlled ? controlledMessages : uncontrolledMessages;

    const [openPickerId, setOpenPickerId] = React.useState<string | null>(null);
    const [showJump, setShowJump] = React.useState(false);

    const scrollRef = React.useRef<HTMLDivElement | null>(null);
    const reactionRef = React.useRef<HTMLDivElement | null>(null);
    React.useLayoutEffect(() => {
      if (openPickerId === null) return;
      const wrap = reactionRef.current;
      const panel = wrap?.querySelector<HTMLElement>('[role="toolbar"]');
      const scroller = scrollRef.current;
      if (!wrap || !panel || !scroller) {
        setOpenPickerId(null);
        return;
      }
      const closeOutside = (event: Event) => {
        if (!wrap.contains(event.target as Node)) setOpenPickerId(null);
      };
      const position = () => {
        const area = scroller.getBoundingClientRect();
        const anchor = wrap.getBoundingClientRect();
        panel.style.maxWidth = Math.max(0, scroller.clientWidth - 16) + "px";
        const half = panel.offsetWidth / 2;
        const center = Math.max(area.left + half + 8,
          Math.min(anchor.left + anchor.width / 2, area.left + scroller.clientWidth - half - 8));
        panel.style.left = center - anchor.left + "px";
        const below = anchor.top - area.top < panel.offsetHeight + 6;
        panel.style.top = below ? "calc(100% + 6px)" : "auto";
        panel.style.bottom = below ? "auto" : "calc(100% + 6px)";
      };
      position();
      const observer = new ResizeObserver(position);
      observer.observe(scroller);
      observer.observe(panel);
      document.addEventListener("pointerdown", closeOutside, true);
      document.addEventListener("focusin", closeOutside, true);
      scroller.addEventListener("scroll", position);
      return () => {
        observer.disconnect();
        document.removeEventListener("pointerdown", closeOutside, true);
        document.removeEventListener("focusin", closeOutside, true);
        scroller.removeEventListener("scroll", position);
      };
    }, [openPickerId, messages]);
    const composerRef = React.useRef<HTMLTextAreaElement | null>(null);
    const stuckToBottomRef = React.useRef(true);

    const participantMap = React.useMemo(() => {
      const map = new Map<string, ChatParticipant>();
      participants.forEach((p) => map.set(p.id, p));
      return map;
    }, [participants]);

    const scrollToBottom = React.useCallback(
      (smooth = true) => {
        const el = scrollRef.current;
        if (!el) return;
        stuckToBottomRef.current = true;
        setShowJump(false);
        el.scrollTo({
          top: el.scrollHeight,
          behavior: smooth && !reduced ? "smooth" : "auto",
        });
      },
      [reduced],
    );

    React.useImperativeHandle(
      forwardedRef,
      () => ({
        scrollToBottom,
        focusComposer: () => composerRef.current?.focus(),
      }),
      [scrollToBottom],
    );

    React.useEffect(() => {
      if (stuckToBottomRef.current) {
        scrollToBottom(true);
      } else {
        setShowJump(true);
      }
    }, [messages.length, typing.length, scrollToBottom]);

    const handleScroll = () => {
      const el = scrollRef.current;
      if (!el) return;
      const distance = el.scrollHeight - el.scrollTop - el.clientHeight;
      const atBottom = distance < 32;
      stuckToBottomRef.current = atBottom;
      if (atBottom) setShowJump(false);
    };

    const drafts = React.useRef(new Map<string, ChatDraft>());
    const attachmentUrls = React.useRef(new Set<string>());
    React.useEffect(() => {
      const urls = attachmentUrls.current;
      return () => {
        urls.forEach((url) => URL.revokeObjectURL(url));
        urls.clear();
      };
    }, []);
    const sequence = React.useRef(0);
    const deliver = React.useCallback(
      async (id: string | null, draft: ChatDraft) => {
        const setStatus = (status: ChatMessageStatus) => {
          if (id !== null)
            setUncontrolledMessages((prev) =>
              prev.map((item) => (item.id === id ? { ...item, status } : item)),
            );
        };
        try {
          await onSend?.(draft);
          setStatus("sent");
        } catch (error) {
          if (id !== null) drafts.current.set(id, draft);
          setStatus("failed");
          onSendError?.(error, draft);
        }
      },
      [onSend, onSendError],
    );
    const retryMessage = (id: string) => {
      const draft = drafts.current.get(id);
      if (isControlled || !draft) {
        onRetry?.(id);
        return;
      }
      drafts.current.delete(id);
      setUncontrolledMessages((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, status: "sending" } : item,
        ),
      );
      void deliver(id, draft);
    };
    const handleSend = React.useCallback(
      (draft: ChatDraft) => {
        const id = isControlled
          ? null
          : `msg-${Date.now()}-${++sequence.current}`;
        if (id !== null) {
          const nextAttachments: ChatAttachment[] = draft.files.map(
            (file, idx) => ({
              id: `att-${Date.now()}-${idx}`,
              kind: file.type.startsWith("image/") ? "image" : "file",
              name: file.name,
              url: URL.createObjectURL(file),
              size: file.size,
            }),
          );
          nextAttachments.forEach((file) => {
            if (file.url) attachmentUrls.current.add(file.url);
          });
          const nextMsg: ChatMessage = {
            id,
            authorId: currentUserId,
            text: draft.text || undefined,
            createdAt: new Date(),
            attachments: nextAttachments.length ? nextAttachments : undefined,
            status: "sending",
          };
          setUncontrolledMessages((prev) => [...prev, nextMsg]);
        }
        void deliver(id, draft);
        requestAnimationFrame(() => scrollToBottom(true));
      },
      [isControlled, currentUserId, deliver, scrollToBottom],
    );

    const handleReact = React.useCallback(
      (messageId: string, emoji: string) => {
        setOpenPickerId(null);
        if (!isControlled) {
          setUncontrolledMessages((prev) =>
            prev.map((msg) => {
              if (msg.id !== messageId) return msg;
              const list = [...(msg.reactions ?? [])];
              const idx = list.findIndex((r) => r.emoji === emoji);
              if (idx >= 0) {
                const existing = list[idx];
                if (existing.mine) {
                  if (existing.count <= 1) list.splice(idx, 1);
                  else
                    list[idx] = {
                      ...existing,
                      count: existing.count - 1,
                      mine: false,
                    };
                } else {
                  list[idx] = {
                    ...existing,
                    count: existing.count + 1,
                    mine: true,
                  };
                }
              } else {
                list.push({ emoji, count: 1, mine: true });
              }
              return { ...msg, reactions: list };
            }),
          );
        }
        onReact?.(messageId, emoji);
      },
      [isControlled, onReact],
    );

    const lastOwnMessageId = React.useMemo(() => {
      for (let i = messages.length - 1; i >= 0; i -= 1) {
        if (messages[i].authorId === currentUserId) return messages[i].id;
      }
      return null;
    }, [messages, currentUserId]);

    const readersByMessageId = React.useMemo(() => {
      const grouped: Record<string, ChatParticipant[]> = {};
      Object.entries(readBy).forEach(([userId, msgId]) => {
        if (userId === currentUserId) return;
        const p = participantMap.get(userId);
        if (!p) return;
        if (!grouped[msgId]) grouped[msgId] = [];
        grouped[msgId].push(p);
      });
      return grouped;
    }, [readBy, currentUserId, participantMap]);

    const activeTypers = React.useMemo(
      () =>
        typing
          .filter((id) => id !== currentUserId)
          .map((id) => participantMap.get(id))
          .filter((p): p is ChatParticipant => Boolean(p)),
      [typing, currentUserId, participantMap],
    );

    return (
      <div className={[styles.root, className ?? ""].filter(Boolean).join(" ")}>
        <div ref={scrollRef} className={styles.content} onScroll={handleScroll}>
          <div
            role="log"
            aria-label={label}
            aria-live="polite"
            aria-relevant="additions"
          >
            <ol className={styles.log}>
              {messages.map((msg, idx) => {
                const prev = messages[idx - 1];
                const next = messages[idx + 1];
                const date = toDate(msg.createdAt);
                const prevDate = prev ? toDate(prev.createdAt) : null;
                const nextDate = next ? toDate(next.createdAt) : null;

                const showDay = !prevDate || !isSameDay(date, prevDate);
                const samePrev =
                  Boolean(prev) &&
                  !showDay &&
                  prev.authorId === msg.authorId &&
                  date.getTime() - (prevDate?.getTime() ?? 0) <= groupWindow;
                const sameNext =
                  Boolean(next) &&
                  Boolean(nextDate && isSameDay(date, nextDate)) &&
                  next.authorId === msg.authorId &&
                  (nextDate?.getTime() ?? 0) - date.getTime() <= groupWindow;

                const isOwn = msg.authorId === currentUserId;
                const author = participantMap.get(msg.authorId);
                const authorName =
                  author?.name ?? labels?.unknownAuthor ?? "Unknown";

                const shape =
                  !samePrev && !sameNext
                    ? "single"
                    : !samePrev && sameNext
                      ? "first"
                      : samePrev && sameNext
                        ? "middle"
                        : "last";

                const readers = readersByMessageId[msg.id] ?? [];
                const showReceipt =
                  msg.id === lastOwnMessageId ||
                  (isOwn &&
                    (msg.status === "failed" || msg.status === "sending"));

                return (
                  <React.Fragment key={msg.id}>
                    {showDay ? (
                      <li className={styles.day} aria-hidden="true">
                        <span>
                          {formatDayLabel(
                            date,
                            locale,
                            labels?.today ?? "Today",
                            labels?.yesterday ?? "Yesterday",
                          )}
                        </span>
                      </li>
                    ) : null}

                    <motion.li
                      className={[
                        styles.item,
                        isOwn ? styles.itemOwn : styles.itemOther,
                        samePrev ? styles.itemGrouped : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      initial={
                        reduced
                          ? { opacity: 0 }
                          : {
                              opacity: 0,
                              y: 10,
                              x: isOwn ? 10 : -10,
                              scale: 0.97,
                            }
                      }
                      animate={{ opacity: 1, y: 0, x: 0, scale: 1 }}
                      transition={
                        reduced ? { duration: timing.fade } : presets.smooth
                      }
                    >
                      {!isOwn ? (
                        <div className={styles.gutter}>
                          {!sameNext ? (
                            <span className={styles.avatar} aria-hidden="true">
                              {author?.avatar ? (
                                <img src={author.avatar} alt="" />
                              ) : (
                                getInitials(authorName)
                              )}
                            </span>
                          ) : null}
                        </div>
                      ) : null}

                      <div className={styles.stack}>
                        {!samePrev ? (
                          <div className={styles.metaRow}>
                            {!isOwn ? (
                              <span className={styles.author}>
                                {authorName}
                              </span>
                            ) : null}
                            <time
                              className={styles.time}
                              dateTime={date.toISOString()}
                            >
                              {formatTimeLabel(date, locale)}
                            </time>
                          </div>
                        ) : null}

                        <div className={styles.bubbleRow}>
                          <div
                            className={[
                              styles.bubble,
                              isOwn ? styles.bubbleOwn : styles.bubbleOther,
                            ].join(" ")}
                            data-shape={shape}
                          >
                            {msg.text ? (
                              <p className={styles.text}>{msg.text}</p>
                            ) : null}

                            {msg.attachments?.length ? (
                              <div className={styles.attachments}>
                                {msg.attachments.map((att) =>
                                  att.kind === "image" ? (
                                    <img
                                      key={att.id}
                                      src={att.url}
                                      alt={att.name}
                                      width={att.width}
                                      height={att.height}
                                      onLoad={() => {
                                        if (stuckToBottomRef.current)
                                          scrollToBottom(false);
                                      }}
                                      className={styles.imageAttachment}
                                    />
                                  ) : (
                                    <a
                                      key={att.id}
                                      href={att.url}
                                      download={att.name}
                                      className={styles.fileAttachment}
                                    >
                                      <span className={styles.fileName}>
                                        {att.name}
                                      </span>
                                      {att.size ? (
                                        <span className={styles.fileSize}>
                                          {formatBytes(att.size)}
                                        </span>
                                      ) : null}
                                    </a>
                                  ),
                                )}
                              </div>
                            ) : null}
                          </div>

                          <div className={styles.reactWrap}
                            ref={openPickerId === msg.id ? reactionRef : undefined}
                            onKeyDown={(e) => {
                              if (openPickerId === msg.id && e.key === "Escape" && !e.nativeEvent.isComposing) {
                                e.preventDefault();
                                e.stopPropagation();
                                setOpenPickerId(null);
                                e.currentTarget.querySelector("button")?.focus({ preventScroll: true });
                              }
                            }}>
                            <button
                              type="button"
                              className={styles.reactTrigger}
                              aria-label={labels?.addReaction ?? "Add reaction"}
                              aria-expanded={openPickerId === msg.id}
                              onClick={() =>
                                setOpenPickerId((curr) =>
                                  curr === msg.id ? null : msg.id,
                                )
                              }
                            >
                              +
                            </button>

                            {openPickerId === msg.id ? (
                              <div
                                className={styles.picker}
                                role="toolbar"
                                aria-label={labels?.reactions ?? "Reactions"}
                              >
                                {reactions.map((emoji) => (
                                  <button
                                    key={emoji}
                                    type="button"
                                    className={styles.pickerEmoji}
                                    aria-label={
                                      labels?.reactWith
                                        ? labels.reactWith(emoji)
                                        : `React with ${emoji}`
                                    }
                                    onClick={() => {
                                      reactionRef.current?.querySelector("button")?.focus({ preventScroll: true });
                                      handleReact(msg.id, emoji);
                                    }}
                                  >
                                    {emoji}
                                  </button>
                                ))}
                              </div>
                            ) : null}
                          </div>
                        </div>

                        {msg.reactions?.length ? (
                          <div className={styles.reactions}>
                            {msg.reactions.map((r) => (
                              <button
                                key={r.emoji}
                                type="button"
                                className={styles.reactionChip}
                                aria-pressed={Boolean(r.mine)}
                                aria-label={
                                  labels?.reactionCount
                                    ? labels.reactionCount(
                                        r.emoji,
                                        r.count,
                                        Boolean(r.mine),
                                      )
                                    : `${r.emoji} ${r.count}${r.mine ? ", including you" : ""}`
                                }
                                onClick={() => handleReact(msg.id, r.emoji)}
                              >
                                <span>{r.emoji}</span>
                                <span className={styles.reactionCount}>
                                  {r.count}
                                </span>
                              </button>
                            ))}
                          </div>
                        ) : null}

                        {(showReceipt && msg.status) || readers.length > 0 ? (
                          <div
                            className={styles.receipts}
                            aria-live="polite"
                            aria-label={
                              readers.length > 0
                                ? labels?.readBy
                                  ? labels.readBy(readers.map((r) => r.name))
                                  : `Read by ${readers.map((r) => r.name).join(", ")}`
                                : undefined
                            }
                          >
                            {showReceipt && msg.status ? (
                              <span>
                                {msg.status === "sending"
                                  ? (labels?.sending ?? "Sending")
                                  : msg.status === "failed"
                                    ? (labels?.failed ?? "Failed")
                                    : msg.status === "delivered"
                                      ? (labels?.delivered ?? "Delivered")
                                      : msg.status === "read" ||
                                          readers.length > 0
                                        ? (labels?.read ?? "Read")
                                        : (labels?.sent ?? "Sent")}
                              </span>
                            ) : null}

                            {showReceipt &&
                            msg.status === "failed" &&
                            (onRetry ||
                              (!isControlled && drafts.current.has(msg.id))) ? (
                              <button
                                type="button"
                                className={styles.retryButton}
                                onClick={() => retryMessage(msg.id)}
                              >
                                {labels?.retry ?? "Retry"}
                              </button>
                            ) : null}

                            {readers.map((reader) => (
                              <motion.span
                                key={reader.id}
                                layoutId={
                                  reduced ? undefined : `chat-read-${reader.id}`
                                }
                                className={styles.receiptAvatar}
                                aria-hidden="true"
                                transition={reduced ? instant : presets.smooth}
                              >
                                {reader.avatar ? (
                                  <img src={reader.avatar} alt="" />
                                ) : (
                                  getInitials(reader.name)
                                )}
                              </motion.span>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    </motion.li>
                  </React.Fragment>
                );
              })}
            </ol>
          </div>

          {activeTypers.length > 0 ? (
            <div className={styles.typingRow} role="status" aria-live="polite">
              <span className={styles.typingDots} aria-hidden="true">
                <span className={styles.typingDot} />
                <span className={styles.typingDot} />
                <span className={styles.typingDot} />
              </span>
              <span className={styles.typingText}>
                {labels?.typing
                  ? labels.typing(activeTypers.map((t) => t.name))
                  : `${activeTypers.map((t) => t.name).join(", ")} is typing`}
              </span>
            </div>
          ) : null}
        </div>

        <AnimatePresence>
          {showJump ? (
            <motion.button
              type="button"
              className={styles.jumpButton}
              initial={
                reduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.95 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                reduced ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.95 }
              }
              transition={reduced ? { duration: timing.fade } : presets.snappy}
              onClick={() => scrollToBottom(true)}
            >
              {labels?.jumpToLatest ?? "Jump to latest"}
            </motion.button>
          ) : null}
        </AnimatePresence>

        {composer ? (
          <ChatComposer
            ref={composerRef}
            onSend={handleSend}
            placeholder={placeholder}
            allowAttachments={allowAttachments}
            accept={accept}
            labels={labels}
          />
        ) : null}
      </div>
    );
  },
);
