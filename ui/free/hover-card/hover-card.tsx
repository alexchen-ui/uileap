"use client";
import { useEffect, useId, useRef, useState, type ReactNode, type ReactElement } from "react";
import * as Popover from "@radix-ui/react-popover";
import { motion } from "motion/react";
import { Avatar } from "../avatar/avatar";
import { durations, presets } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import css from "./hover-card.module.css";

export interface HoverCardProps {
  children: ReactElement;
  content: ReactNode;
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
  openDelay?: number;
  closeDelay?: number;
  className?: string;
  onOpenChange?: (open: boolean) => void;
}
const sessions = new WeakMap<Document, {owner?: () => void; until: number}>();
function session(doc: Document) {
  if (!sessions.has(doc)) sessions.set(doc, {until:0});
  return sessions.get(doc)!;
}

export function HoverCard({children,content,side="bottom",align="start",openDelay=500,
  closeDelay=140,className="",onOpenChange}: HoverCardProps) {
  const id=useId();
  const trigger=useRef<HTMLDivElement>(null);
  const pending=useRef<number | undefined>(undefined);
  const flags=useRef({target:false,panel:false,focus:false,touch:false,dismissed:false});
  const [phase,setPhase]=useState<"closed"|"enter"|"quick"|"exit">("closed");
  const open=phase==="enter" || phase==="quick";
  const reduced=useReducedMotion();
  const latest=useRef(onOpenChange);
  useEffect(()=>{latest.current=onOpenChange;},[onOpenChange]);
  const stop=useRef(()=>{
    clearTimeout(pending.current);
    const state=flags.current;
    pending.current=undefined;
    state.panel=false;
    const doc=trigger.current?.ownerDocument;
    if(!doc)return;
    const s=session(doc);
    if(s.owner!==stop.current)return;
    s.owner=undefined;
    s.until=performance.now()+300;
    setPhase("exit");
    latest.current?.(false);
  });
  useEffect(()=>{
    const doc=trigger.current?.ownerDocument;
    const close=stop.current;
    // Escape during the opening delay must cancel the pending preview too.
    const cancelPending=(event: KeyboardEvent)=>{
      if(event.key!=="Escape" || pending.current===undefined || !doc || session(doc).owner===close)return;
      clearTimeout(pending.current);
      pending.current=undefined;
      if(flags.current.target)flags.current.dismissed=true;
    };
    doc?.addEventListener("keydown",cancelPending);
    return ()=>{
      clearTimeout(pending.current);
      doc?.removeEventListener("keydown",cancelPending);
      if(doc && session(doc).owner===close)session(doc).owner=undefined;
    };
  },[]);
  function start(now=false) {
    clearTimeout(pending.current);
    const doc=trigger.current?.ownerDocument;
    if(!doc)return;
    const s=session(doc);
    if(s.owner===stop.current || flags.current.dismissed)return;
    const quick=!!s.owner || performance.now()<s.until;
    const reveal=()=>{
      pending.current=undefined;
      s.owner?.();
      s.owner=stop.current;
      setPhase(quick || phase==="exit"?"quick":"enter");
      latest.current?.(true);
    };
    if(now)reveal();
    else pending.current=window.setTimeout(reveal,quick?80:openDelay);
  }
  function leave() {
    const f=flags.current;
    if(f.target || f.panel || f.focus)return;
    clearTimeout(pending.current);
    pending.current=undefined;
    if(open)pending.current=window.setTimeout(stop.current,closeDelay);
  }
  const animate=phase==="enter" && !reduced;
  const desc=(children.props as {"aria-describedby"?:string})["aria-describedby"];
  return <Popover.Root open={open} onOpenChange={next=>{if(!next)stop.current();}}>
    <Popover.Anchor ref={trigger} asChild
      aria-describedby={open?[desc,id].filter(Boolean).join(" "):desc}
      onPointerEnter={e=>{
        if(e.pointerType==="touch")return;
        flags.current.target=true;
        start();
      }}
      onPointerLeave={e=>{
        if(e.pointerType==="touch")return;
        flags.current.target=false;
        flags.current.dismissed=false;
        leave();
      }}
      onPointerDown={e=>{flags.current.touch=e.pointerType==="touch";}}
      onFocus={e=>{
        if(!flags.current.touch && e.currentTarget.matches(":focus-visible")){
          flags.current.focus=true;
          start(true);
        }
      }}
      onBlur={()=>{flags.current.focus=false;flags.current.dismissed=false;leave();}}
      onClick={()=>{
        const f=flags.current;
        f.dismissed=false;
        if(f.touch && open)stop.current();else start(true);
        f.touch=false;
      }}>
      {children}
    </Popover.Anchor>
    {phase!=="closed" && <Popover.Portal forceMount>
      <Popover.Content forceMount asChild side={side} align={align} sideOffset={8} collisionPadding={12}
        id={id} role="tooltip" aria-hidden={!open || undefined}
        onOpenAutoFocus={e=>e.preventDefault()} onCloseAutoFocus={e=>e.preventDefault()}
        onEscapeKeyDown={()=>{flags.current.dismissed=true;}}
        onInteractOutside={e=>{if(trigger.current?.contains(e.target as Node))e.preventDefault();}}
        onPointerEnter={e=>{
          if(e.pointerType==="touch")return;
          flags.current.panel=true;
          clearTimeout(pending.current);
        }}
        onPointerLeave={e=>{if(e.pointerType!=="touch"){flags.current.panel=false;leave();}}}>
        <motion.div className={css.card+" "+className} data-preview={phase}
          initial={{opacity:0,scale:animate ? 0.96 : 1,x:animate?(side==="right"?-4:side==="left"?4:0):0,
            y:animate?(side==="bottom"?-4:side==="top"?4:0):0}}
          animate={{opacity:open?1:0,scale:1,x:0,y:0}}
          transition={{...presets.smooth,opacity:{duration:open?durations.fast:durations.instant}}}
          onAnimationComplete={()=>setPhase(p=>p==="exit"?"closed":p)}>
          {content}
        </motion.div>
      </Popover.Content>
    </Popover.Portal>}
  </Popover.Root>;
}

export interface HoverCardProfileProps {
  name:string;
  role?:string;
  avatar?:ReactNode;
  bio?:string;
  stats?:readonly {label:string;value:string|number}[];
  meta?:ReactNode;
}
export function HoverCardProfile({name,role,avatar,bio,stats=[],meta}:HoverCardProfileProps) {
  return <div className={css.profile}>
    <div className={css.header}>
      <span aria-hidden className={css.avatar}>
        {typeof avatar==="string" || !avatar?<Avatar size="lg" name={name} src={typeof avatar==="string"?avatar:undefined}/>:avatar}
      </span>
      <div className={css.person}><strong>{name}</strong>{role && <span>{role}</span>}</div>
    </div>
    {bio && <p>{bio}</p>}
    {stats.length>0 && <dl>{stats.map(s=><div key={s.label}><dt>{s.label}</dt><dd>{s.value}</dd></div>)}</dl>}
    {meta && <footer>{meta}</footer>}
  </div>;
}
