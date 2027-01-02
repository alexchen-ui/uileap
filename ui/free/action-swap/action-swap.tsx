"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { UserPlus, Check, Copy, Volume2, VolumeX, Trash2, Undo2 } from "lucide-react";
import { pressScale, instant, durations, easeOut, blur } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";
import "../foundation.css";
import styles from "./action-swap.module.css";

export type ActionSwapProps = {
  scene?: "follow" | "copy" | "mute" | "delete";
  value?: boolean;
  onChange?: (value: boolean) => void;
  link?: string;
  disabled?: boolean;
  translate?: (s:string) => string;
};
const actions = {
  follow: [[UserPlus,"Follow"],[Check,"Following"]],
  copy: [[Copy,"Copy link"],[Check,"Copied"]],
  mute: [[Volume2,"Mute"],[VolumeX,"Unmute"]],
  delete: [[Trash2,"Delete"],[Check,"Confirm delete"],[Undo2,"Undo"]],
} as const;

export function ActionSwap(props: ActionSwapProps) {
  return <Action key={props.scene} {...props}/>;
}
function Action({scene="follow",value,onChange,link,disabled,translate=(s)=>s}:ActionSwapProps){
  const [active,set]=useState(false);
  const [armed,arm]=useState(false);
  const [error,fail]=useState(false);
  const [busy,wait]=useState(false);
  const timer=useRef<number|undefined>(undefined);
  const alive=useRef(true);
  const reduced=useReducedMotion();
  const copy=scene==="copy",remove=scene==="delete";
  const selected=copy?active:(value??active);
  const step=selected?(remove?2:1):remove&&armed?1:0;
  const [Icon,label]=actions[scene][step] ?? actions[scene][0];
  const direction=step?1:-1;
  const content = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const node = content.current;
    const button = node?.parentElement;
    if (!node || !button || scene === "mute") return;
    // Measure intrinsic width before paint, independent of press transforms.
    const sync = () => { button.style.width = getComputedStyle(node).width; };
    sync();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(sync);
    observer.observe(node);
    return () => observer.disconnect();
  }, [scene, step]);
  useEffect(()=>{
    alive.current=true;
    return ()=>{alive.current=false;window.clearTimeout(timer.current)};
  },[]);
  function change(next:boolean){set(next);onChange?.(next)}
  async function run(){
    if(disabled||busy)return;
    window.clearTimeout(timer.current);
    if(copy){
      wait(true);fail(false);
      try{
        await navigator.clipboard.writeText(link??window.location.href);
        if(!alive.current)return;
        change(true);
        timer.current=window.setTimeout(()=>change(false),1800);
      }catch{if(alive.current){set(false);fail(true)}}
      finally{if(alive.current)wait(false)}
    }else if(remove&&step===0){
      arm(true);timer.current=window.setTimeout(()=>arm(false),3000);
    }else{arm(false);change(!selected)}
  }
  return <span className={styles.wrap}>
    <motion.button className={'ms-format '+styles.button} type="button" disabled={disabled}
      aria-label={translate(label)} aria-busy={busy||undefined}
      aria-pressed={remove||copy?undefined:selected} onClick={run}
      onKeyDown={(e)=>{
        if(remove && armed && e.key==="Escape" && !e.defaultPrevented){
          e.preventDefault();
          e.stopPropagation();
          window.clearTimeout(timer.current);
          arm(false);
        }
      }}
      transition={reduced?instant:{duration:durations.fast,ease:easeOut}}
      whileTap={disabled||reduced?undefined:{scale:pressScale}}>
      {scene==="mute"&&actions.mute.map(([Glyph,text])=>
        <span className={styles.measure} aria-hidden key={text}><Glyph size={16}/>{translate(text)}</span>)}
      <AnimatePresence initial={false} mode="sync" custom={direction}>
        <motion.span ref={content} key={step} aria-hidden custom={direction}
          variants={{enter:(d:number)=>({opacity:0,y:d*10,filter:"blur("+blur.soft+"px)"}),
                     leave:(d:number)=>({opacity:0,y:-d*10,filter:"blur("+blur.soft+"px)"})}}
          initial={reduced?false:"enter"} exit={reduced?{opacity:0}:"leave"}
          animate={{opacity:1,y:0,filter:"blur(0px)"}}
          transition={reduced?instant:{duration:durations.swap,ease:easeOut}}>
          <Icon size={16} strokeWidth={1.8}/>{translate(label)}
        </motion.span>
      </AnimatePresence>
    </motion.button>
    <span className={styles.status} role="status">{error?translate("Copy failed"):remove&&selected?translate("Demo item removed"):copy&&selected?translate("Copied"):null}</span>
  </span>
}
