"use client";
import {useId, type ComponentProps} from "react";
import {LayoutGroup} from "motion/react";
import {pressScale, presets as pressPresets, instant as pressInstant} from "../../motion";
import {useReducedMotion as useMotionPreference} from "../../use-reduced-motion";
import "../foundation.css";
import "./copy-review.css";
import { useState } from "react";
import { motion, MotionConfig } from "motion/react";
import { Check, Undo2, ArrowDown, Image, Bell, HardDrive } from "lucide-react";
import { presets } from "../../motion";
import { useReducedMotion } from "../../use-reduced-motion";

const defaults = [
  [
    "Photos",
    Image,
    "Do you want to allow access to all your pictures?",
    "Allow access to all photos?",
  ],
  [
    "Notifications",
    Bell,
    "Please turn on notifications to receive updates.",
    "Turn on notifications for updates.",
  ],
  [
    "Storage",
    HardDrive,
    "There is not enough free space on your device.",
    "Your device is low on storage.",
  ],
] as const;
function Button({type="button", ...props}: ComponentProps<typeof motion.button>) {
  const reduced = useMotionPreference();
  return <motion.button type={type} {...props} whileTap={reduced || props.disabled ? undefined : {scale:pressScale}}
    transition={reduced ? pressInstant : pressPresets.snappy}/>;
}

export type CopyReviewProps = {
  suggestions?: readonly { title: string; original: string; replacement: string }[];
  onDecisions?: (accepted: boolean[]) => void;
};

export function CopyReview(props: CopyReviewProps) {
  const key = JSON.stringify(props.suggestions?.map(({ title, original, replacement }) =>
    [title, original, replacement]
  ));
  return <ReviewSession key={key ?? "sample"} {...props} />;
}

function ReviewSession(props: CopyReviewProps) {
  const id=useId();
  const edits=props.suggestions ? props.suggestions.map(e=>[e.title,Image,e.original,e.replacement] as const) : defaults;
  const save=(next:boolean[])=>{setHistory(next);props.onDecisions?.([...next])};
  const [history, setHistory] = useState<boolean[]>([]),
    n = history.length,
    row = edits[n],
    reduced = useReducedMotion();
  const Icon = row?.[1] ?? Check;
  return (
    <MotionConfig reducedMotion="user"><LayoutGroup id={id}><div className="ul-copy-review"><div data-ul-draft="task">
    <div className="ul-copy-review-uld-shell" role="group" aria-label="Copy review">
      {!edits.length ? <p role="status">No suggestions to review.</p> : <>
      <div className="ul-copy-review-topic">
        <Icon />
        {row?.[0] ?? "Review complete"}
        <small>{Math.min(n + 1, edits.length)} / {edits.length}</small>
      </div>
      <div aria-live="polite" aria-atomic="true">
        <motion.div
          key={n}
          className="ul-copy-review-copy"
          initial={reduced ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={presets.snappy}
        >
          {row ? (
            <>
              <p>
                <span className="ul-copy-review-sr">Original: </span>
                {row[2]}
              </p>
              <ArrowDown aria-hidden />
              <p>
                <span className="ul-copy-review-sr">Suggestion: </span>
                {row[3]}
              </p>
            </>
          ) : (
            <p>
              {history.filter(Boolean).length} accepted ·{" "}
              {edits.length - history.filter(Boolean).length} kept
            </p>
          )}
        </motion.div>
      </div>
      <div className="ul-copy-review-buttons">
        <Button
          aria-label="Undo review"
          disabled={!n}
          onClick={() => save(history.slice(0, -1))}
        >
          <Undo2 />
        </Button>
        {row ? (
          <>
            <Button onClick={() => save([...history, false])}>Keep</Button>
            <Button
              className="ul-copy-review-primary"
              onClick={() => save([...history, true])}
            >
              <Check /> Accept
            </Button>
          </>
        ) : (
          <Button className="ul-copy-review-primary" onClick={() => save([])}>
            Review again
          </Button>
        )}
      </div>
      </>}
    </div>
</div></div></LayoutGroup></MotionConfig>
  );
}
