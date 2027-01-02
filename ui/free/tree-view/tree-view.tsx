"use client";
import { useId, useRef, useState, type ReactNode, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useIsPresent } from "motion/react";
import { ChevronRight, FileText, Folder, FolderOpen } from "lucide-react";
import { instant, presets, timing } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import css from "./tree-view.module.css";

export interface TreeNode {
  id: string;
  label: string;
  icon?: ReactNode;
  children?: readonly TreeNode[];
}
export interface TreeViewProps {
  nodes: readonly TreeNode[];
  expandedIds?: readonly string[];
  defaultExpandedIds?: readonly string[];
  onExpandedChange?: (ids: string[]) => void;
  onSelect?: (node: TreeNode) => void;
  "aria-label"?: string;
}

interface Entry {
  data: TreeNode;
  level: number;
  parent?: string;
  index: number;
  total: number;
  open?: boolean;
}

function BranchRow({ children, delay, reduced }: {
  children: ReactNode;
  delay: number;
  reduced: boolean;
}) {
  const present = useIsPresent();
  return <motion.div role="none" inert={!present} className={css.clip}
    initial={reduced ? false : { height: 0, opacity: 0, overflow: "hidden" }}
    animate={{ height: "auto", opacity: 1, transitionEnd: { overflow: "visible" } }}
    exit={{ height: 0, opacity: 0, overflow: "hidden" }}
    transition={reduced ? instant : {
      height: presets.smooth,
      opacity: { duration: timing.fade, delay: present ? delay : 0 }
    }}>
    {children}
  </motion.div>;
}

export function TreeView({ nodes, expandedIds, defaultExpandedIds = [], onExpandedChange,
  onSelect, "aria-label": label = "File tree" }: TreeViewProps) {
  const [local, setLocal] = useState(defaultExpandedIds);
  const [cursor, setCursor] = useState<string>();
  const [selection, setSelection] = useState<string>();
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const highlight = useId();
  const reduced = useReducedMotion();
  const expanded = new Set(expandedIds ?? local);
  const rows: Entry[] = [];
  function visit(items: readonly TreeNode[], level: number, parent?: string) {
    items.forEach((data, index) => {
      const open = data.children?.length ? expanded.has(data.id) : undefined;
      rows.push({ data, level, parent, index, total: items.length, open });
      if (open && data.children) visit(data.children, level + 1, data.id);
    });
  }
  visit(nodes, 1);
  const active = rows.find(row => row.data.id === cursor) ?? rows[0];

  function toggle({ data, open }: Entry) {
    if (open === undefined) return;
    const next = new Set(expanded);
    if (open) next.delete(data.id);
    else next.add(data.id);
    const ids = Array.from(next);
    if (expandedIds === undefined) setLocal(ids);
    onExpandedChange?.(ids);
  }

  function navigate(event: KeyboardEvent, row: Entry, i: number) {
    if (event.defaultPrevented || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    let target: string | undefined;
    switch (event.key) {
      case "Home": target = rows[0]?.data.id; break;
      case "End": target = rows.at(-1)?.data.id; break;
      case "ArrowUp": target = rows[i - 1]?.data.id; break;
      case "ArrowDown": target = rows[i + 1]?.data.id; break;
      case "ArrowLeft":
        if (row.open) toggle(row);
        else target = row.parent;
        break;
      case "ArrowRight":
        if (row.open) target = row.data.children?.[0]?.id;
        else toggle(row);
        break;
      default: return; // Native button activation handles Enter and Space.
    }
    event.preventDefault();
    event.stopPropagation();
    if (target !== undefined) buttons.current.get(target)?.focus();
  }

  return <div role="tree" aria-label={label} aria-multiselectable={false}
    className={"ms-format " + css.tree}>
    <AnimatePresence initial={false}>
      {rows.map((row, i) => {
        const { data, open, level, index, total } = row;
        const Glyph = open === undefined ? FileText : open ? FolderOpen : Folder;
        const selected = data.id === selection;
        return <BranchRow key={data.id} reduced={reduced} delay={Math.min(timing.maxDelay, index * timing.stagger)}>
          <button type="button" role="treeitem" title={data.label} className={css.item}
            ref={el => {
              if (el) buttons.current.set(data.id, el);
              else buttons.current.delete(data.id);
            }}
            style={{ paddingInlineStart: Math.min(level - 1, 6) * 18 + 10 }}
            aria-posinset={index + 1} aria-setsize={total} aria-level={level}
            aria-expanded={open} aria-selected={selected} tabIndex={row === active ? 0 : -1}
            onFocus={() => setCursor(data.id)}
            onKeyDown={event => navigate(event, row, i)}
            onClick={() => {
              setCursor(data.id);
              setSelection(data.id);
              onSelect?.(data);
              toggle(row);
            }}>
            {selected && <Marker id={highlight} reduced={reduced}/>}
            <motion.span aria-hidden className={css.arrow} initial={false}
              animate={{ rotate: open ? 90 : 0 }} transition={reduced ? instant : presets.snappy}>
              {open !== undefined && <ChevronRight size={14}/>}
            </motion.span>
            <span aria-hidden className={css.glyph}>{data.icon ?? <Glyph size={16}/>}</span>
            <span className={css.name}>{data.label}</span>
          </button>
        </BranchRow>;
      })}
    </AnimatePresence>
  </div>;
}

function Marker({ id, reduced }: { id: string; reduced: boolean }) {
  const present = useIsPresent();
  return present ? <motion.span aria-hidden className={css.marker}
    layoutId={id} transition={reduced ? instant : presets.morph}/> : null;
}
