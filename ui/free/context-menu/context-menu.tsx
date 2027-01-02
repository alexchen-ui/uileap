"use client";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useIsPresent } from "motion/react";
import { Check, Ellipsis } from "lucide-react";
import { durations, instant, presets } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import css from "./context-menu.module.css";

export interface ContextMenuItem {
  id: string;
  label: string;
  icon?: ReactNode;
  checked?: boolean;
  destructive?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
}
export interface ContextMenuProps {
  children: ReactNode;
  items: readonly ContextMenuItem[];
  label?: string;
  disabled?: boolean;
  onOpenChange?: (open: boolean) => void;
}
type Anchor = {x: number; y: number; serial: number; keyboard: boolean};

export function ContextMenu({children,items,label="Context menu",disabled,onOpenChange}: ContextMenuProps) {
  const target = useRef<HTMLButtonElement>(null);
  const serial = useRef(0);
  const [point,setPoint] = useState<Anchor>();
  const locked = disabled || !items.length;
  const current = point && !locked ? point : undefined;
  const notify = useRef(onOpenChange);
  useLayoutEffect(()=>{ notify.current=onOpenChange; });
  const active = !!current;
  useEffect(()=>{
    if (!active) return;
    notify.current?.(true);
    return () => notify.current?.(false);
  },[active]);
  useEffect(()=>{ if (locked) setPoint(undefined); },[locked]);

  function open(x?:number,y?:number,keyboard=false) {
    const box=target.current?.getBoundingClientRect();
    if (!box || locked) return;
    setPoint({x:x ?? box.left+12,y:y ?? box.bottom+8,keyboard,serial:++serial.current});
  }
  return <>
    <button type="button" ref={target} disabled={locked} className={"ms-format "+css.target}
      aria-label={label} aria-haspopup="menu" aria-expanded={active}
      onClick={e=>active ? setPoint(undefined) : open(undefined,undefined,e.detail===0)}
      onContextMenu={e=>{ e.preventDefault(); open(e.clientX,e.clientY); }}
      onKeyDown={e=>{
        if(e.key==="ContextMenu" || (e.shiftKey && e.key==="F10")) {
          e.preventDefault();open(undefined,undefined,true);
        }
      }}>
      {children}
    </button>
    {typeof document!=="undefined" && createPortal(
      <AnimatePresence>
        {current && <Panel key={current.serial} anchor={current} label={label} items={items}
          trigger={target.current} dismiss={restore=>{
            if (current.serial!==serial.current) return;
            setPoint(undefined);
            if(restore)target.current?.focus({preventScroll:true});
          }}/>}
      </AnimatePresence>,document.body)}
  </>;
}

function Panel({items,label,anchor,trigger,dismiss}:Pick<ContextMenuProps,"items"|"label"> & {
  anchor:Anchor; trigger:HTMLButtonElement|null; dismiss:(restore:boolean)=>void;
}) {
  const panel=useRef<HTMLDivElement>(null);
  const present=useIsPresent();
  const quiet=useReducedMotion();
  const [mark,setMark]=useState<{top:number;height:number;slide:boolean;danger:boolean}>();
  const pointer=useRef(!anchor.keyboard);
  const close=useRef(dismiss);
  useLayoutEffect(()=>{close.current=dismiss;});
  useLayoutEffect(()=>{
    const node=panel.current;
    if(!node || !present)return;
    function position(el:HTMLElement){
      const x=Math.max(8,Math.min(anchor.x,innerWidth-el.offsetWidth-8));
      const y=Math.max(8,Math.min(anchor.y,innerHeight-el.offsetHeight-8));
      Object.assign(el.style,{left:x+"px",top:y+"px",transformOrigin:(anchor.x-x)+"px "+(anchor.y-y)+"px"});
    }
    position(node);
    const measure=new ResizeObserver(()=>position(node));
    measure.observe(node);
    (node.querySelector<HTMLButtonElement>("button:enabled")??node).focus({preventScroll:true});
    const outside=(e:Event)=>{
      if (e.target instanceof Node && (node.contains(e.target) || trigger?.contains(e.target)))return;
      close.current(false);
    };
    document.addEventListener("pointerdown",outside,true);
    window.addEventListener("scroll",outside,true);
    window.addEventListener("resize",outside);
    return ()=>{
      measure.disconnect();
      document.removeEventListener("pointerdown",outside,true);
      window.removeEventListener("scroll",outside,true);
      window.removeEventListener("resize",outside);
    };
  },[present,anchor,trigger]);
  function highlight(el:HTMLButtonElement,slide:boolean) {
    setMark({top:el.offsetTop,height:el.offsetHeight,slide,danger:el.dataset.danger==="true"});
  }
  return <motion.div ref={panel} className={css.menu} role="menu" inert={!present}
    tabIndex={-1} aria-label={label} initial={{opacity:0,scale:quiet?1:.96}}
    animate={{opacity:1,scale:1}} transition={quiet?{duration:durations.instant}:presets.snappy}
    exit={{opacity:0,scale:quiet?1:.98,transition:{duration:durations.instant}}}
    onPointerLeave={()=>{if(pointer.current)setMark(undefined);}}
    onKeyDown={e=>{
      if (!present || e.nativeEvent.isComposing || e.defaultPrevented)return;
      if(e.key==="Tab"){close.current(true);return;}
      if(e.key==="Escape"){e.preventDefault();e.stopPropagation();close.current(true);return;}
      const list=Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>("button:enabled"));
      if (!list.length)return;
      const n=list.length,i=list.indexOf(document.activeElement as HTMLButtonElement);
      const index=({Home:0,End:n-1,ArrowDown:(i+1)%n,ArrowUp:(i+n-1)%n} as Record<string,number>)[e.key];
      if(typeof index!=="number")return;
      e.preventDefault();pointer.current=false;list[index].focus();highlight(list[index],false);
    }}>
    <motion.span aria-hidden className={css.mark} data-danger={mark?.danger}
      initial={false} animate={{y:mark?.top??0,height:mark?.height??0,opacity:mark?1:0}}
      transition={mark?.slide && !quiet?presets.snappy:instant}/>
    {items.map(item=><button key={item.id} className={css.item} type="button" tabIndex={-1}
      role={item.checked===undefined?"menuitem":"menuitemcheckbox"} aria-checked={item.checked}
      disabled={item.disabled} data-danger={item.destructive}
      onFocus={e=>{if(!pointer.current)highlight(e.currentTarget,false);}}
      onPointerMove={e=>{
        if(item.disabled){setMark(undefined);return;}
        pointer.current=true;
        e.currentTarget.focus({preventScroll:true});
        highlight(e.currentTarget,true);
      }}
      onClick={()=>{if(present){close.current(true);item.onSelect?.();}}}>
      <span aria-hidden>{item.icon??<Ellipsis size={16}/>}</span>
      <span className={css.text}>{item.label}</span>
      {item.checked && <Check size={16} aria-hidden/>}
    </button>)}
  </motion.div>;
}
