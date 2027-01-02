"use client";
import { useLayoutEffect, useRef, type RefObject } from "react";

// Keep the panel in the local theme and focus subtree, outside normal flow.
export function useAnchoredPanel(
  active: boolean | string,
  anchor: RefObject<HTMLElement | null>,
  selection?: RefObject<Range | null>,
) {
  const panel = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const node = panel.current;
    const target = anchor.current;
    if (!active || !node || !target) return;
    Object.assign(node.style, {
      position: "absolute", zIndex: "40", boxSizing: "border-box",
      overflowY: "auto", overscrollBehavior: "contain",
    });
    const parent = node.offsetParent as HTMLElement | null;
    if (!parent) return;
    const viewport = window.visualViewport;
    function place() {
      if (!node || !parent || !target) return;
      const bounds = parent.getBoundingClientRect();
      const range = selection?.current?.getBoundingClientRect();
      const rect = range?.height ? range : target.getBoundingClientRect();
      const left = (viewport?.offsetLeft ?? 0) + 10;
      const top = (viewport?.offsetTop ?? 0) + 10;
      const right = left + (viewport?.width ?? document.documentElement.clientWidth) - 20;
      const bottom = top + (viewport?.height ?? window.innerHeight) - 20;
      const below = bottom - rect.bottom - 8;
      const above = rect.top - top - 8;
      const style = node.style;
      style.setProperty("--panel-room", Math.max(0, above, below) + "px");
      style.maxWidth = Math.max(0, right - left) + "px";
      const x = Math.max(left, Math.min(rect.left, right - node.offsetWidth));
      const flip = below < node.scrollHeight + 2 && above > below;
      style.maxHeight = Math.max(0, flip ? above : below) + "px";
      style.left = x - bounds.left - parent.clientLeft + parent.scrollLeft + "px";
      const origin = bounds.top + parent.clientTop - parent.scrollTop;
      style.top = flip ? "auto" : rect.bottom + 8 - origin + "px";
      style.bottom = flip ? origin + parent.clientHeight - rect.top + 8 + "px" : "auto";
      style.transformOrigin = flip ? "bottom left" : "top left";
    }
    place();
    const observer = new ResizeObserver(place);
    observer.observe(node);
    observer.observe(parent);
    observer.observe(target);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    viewport?.addEventListener("resize", place);
    viewport?.addEventListener("scroll", place);
    if (selection) document.addEventListener("selectionchange", place);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
      viewport?.removeEventListener("resize", place);
      viewport?.removeEventListener("scroll", place);
      document.removeEventListener("selectionchange", place);
    };
  }, [active, anchor, selection]);
  return panel;
}

// Scroll only the option list. scrollIntoView can move the entire page.
export function revealOption(option: HTMLElement | null) {
  const list = option?.closest<HTMLElement>('[role="listbox"]');
  if (!list || !option) return;
  const row = option.getBoundingClientRect();
  const box = list.getBoundingClientRect();
  if (row.top < box.top) list.scrollTop += row.top - box.top;
  else if (row.bottom > box.bottom) list.scrollTop += row.bottom - box.bottom;
}
