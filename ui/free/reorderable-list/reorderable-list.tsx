"use client";
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { GripVertical } from "lucide-react";
import { Reorder, useDragControls, useMotionValue } from "motion/react";
import { instant, presets } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import styles from "./reorderable-list.module.css";

export interface ReorderableItem {
  id: string;
  title: string;
  detail?: string;
}

export interface ReorderableListProps<T extends ReorderableItem> {
  items: readonly T[];
  onReorder: (next: T[]) => void;
  label?: string;
  disabled?: boolean;
  handleLabel?: (item: T, position: number, count: number) => string;
}

export function ReorderableList<T extends ReorderableItem>({
  items, onReorder, label = "Reorder items", disabled, handleLabel,
}: ReorderableListProps<T>) {
  const ids = items.map(item => item.id);
  const original = useRef<{id: string; order: string[]} | null>(null);
  const focus = useRef<HTMLButtonElement | null>(null);
  const [message, announce] = useState("");
  const [active, setActive] = useState<string>();
  const quiet = useReducedMotion();
  useEffect(()=>{
    if (!active) return;
    const timer=window.setTimeout(()=>setActive(undefined),presets.smooth.visualDuration * 1000);
    return ()=>clearTimeout(timer);
  },[active,items]);
  const text = (item: T, pos: number) => handleLabel?.(item,pos,items.length)
    ?? `Reorder ${item.title}. Position ${pos} of ${items.length}. Use arrow keys.`;
  useLayoutEffect(() => {
    const node = focus.current;
    focus.current = null;
    if (node?.isConnected) node.focus({preventScroll:true});
    const saved = original.current;
    if (disabled || (saved && (saved.order.length !== ids.length || saved.order.some(id => !ids.includes(id)))))
      original.current = null;
  });
  function apply(order:string[]) {
    const byId = new Map(items.map(item=>[item.id,item]));
    if (disabled || order.length !== items.length || order.some(id=>!byId.has(id))) return;
    onReorder(order.map(id=>byId.get(id)!));
  }
  function key(e: KeyboardEvent<HTMLButtonElement>, item:T, i:number) {
    if (disabled) return;
    if (e.key !== "Tab" && (e.defaultPrevented || e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey)) return;
    if (e.key==="Tab") { original.current=null; return; }
    if (!["ArrowUp","ArrowDown","Escape","Enter"," "].includes(e.key)) return;
    if (e.key==="Escape" && original.current?.id !== item.id) return;
    e.stopPropagation();
    e.preventDefault();
    const saved=original.current;
    if (e.key==="Escape" && saved) {
      original.current=null;
      focus.current=e.currentTarget;
      setActive(undefined);
      announce(text(item,saved.order.indexOf(item.id)+1));
      apply(saved.order);
      return;
    }
    if (e.key==="Enter" || e.key===" ") { original.current=null; setActive(undefined); return; }
    const j=i+(e.key==="ArrowUp"?-1:1);
    if (j<0 || j>=ids.length) return;
    if (saved?.id!==item.id) original.current={id:item.id,order:ids};
    const next=ids.slice();
    next.splice(j,0,...next.splice(i,1));
    focus.current=e.currentTarget;
    setActive(item.id);
    announce(text(item,j+1));
    apply(next);
  }
  return <div className={styles.frame}>
    <Reorder.Group axis="y" values={ids} aria-label={label} className={styles.list}
      onReorder={order=>{original.current=null;apply(order);}}>
      {items.map((item,i)=><Entry key={item.id} item={item} label={text(item,i+1)}
        quiet={quiet} disabled={disabled || items.length<2} active={active===item.id}
        release={()=>setActive(undefined)}
        commit={()=>{original.current=null;setActive(undefined);}}
        onKey={e=>key(e,item,i)} />)}
    </Reorder.Group>
    <span className={styles.live} role="status">{message}</span>
  </div>;
}

function Entry({item,label,quiet,disabled,active,onKey,commit,release}:{
  item:ReorderableItem; label:string; quiet:boolean; disabled:boolean; active:boolean;
  onKey:(e:KeyboardEvent<HTMLButtonElement>)=>void;commit:()=>void;release:()=>void;
}) {
  const control=useDragControls();
  const y=useMotionValue(0);
  const [drag,setDrag]=useState(false);
  return <Reorder.Item value={item.id} tabIndex={-1} className={styles.entry}
    dragListener={false} dragControls={control} dragMomentum={false}
    style={{y}} data-moving={drag || active}
    transition={quiet?instant:presets.smooth}
    onDragStart={()=>setDrag(true)}
    onDragEnd={()=>{setDrag(false);if(quiet)y.jump(0);}}
    onLayoutAnimationComplete={()=>{if(active)release();}}>
    <button type="button" className={"ms-format "+styles.handle}
      aria-label={label} aria-keyshortcuts="ArrowUp ArrowDown Escape" disabled={disabled}
      onKeyDown={onKey} onBlur={commit}
      onPointerDown={event=>{
        if(disabled || !event.isPrimary || event.button!==0)return;
        commit();
        control.start(event);
      }}>
      <GripVertical size={16} aria-hidden/>
    </button>
    <span className={styles.copy}><strong>{item.title}</strong>
      {item.detail && <small>{item.detail}</small>}
    </span>
  </Reorder.Item>;
}
