# Motion that explains a state change

Name the cause, the changed property, the end state, the interruption policy and the reduced-motion result. If the effect adds no information, remove it. Keep focus, events and data independent of animation completion.

## Choose an installed preset

Read the installed motion.ts before importing. These roles correspond to the Web exports. Treat the native example's spring and velocity units separately.

| Intent | Web export | Use and interruption |
| --- | --- | --- |
| Acknowledge a press | pressScale and presets.snappy | Release from the current scale on up, cancel or pointer exit. |
| Move a selection marker | presets.morph | Retarget the same marker when direction reverses. |
| Grow a composer | presets.smooth | Measure actual content. Respect a maximum height and then scroll. |
| Follow rapid selection | presets.responsive | Keep the active marker attached to the current item. |
| Settle a larger surface | presets.gentle | Preserve position at release. A cancelled drag returns to the last confirmed stop. |
| Reduced motion | instant | Commit the same state without travel or a repeating effect. |

Do not copy duration numbers into unrelated components. Web animation duration is measured in seconds. Intent timers are milliseconds. A spring's visual duration is approximate. Test the visible result and settled position instead of waiting for an exact millisecond.

~~~tsx
import { motion, useReducedMotion } from "motion/react";
import { instant, presets } from "@/components/uileap/motion";
export function DetailsArrow({ open }: { open: boolean }) {
  const reduce = useReducedMotion();
  return <motion.span aria-hidden="true" style={{ display: "inline-block" }}
    initial={false} animate={{ rotate: open ? 90 : 0 }}
    transition={reduce ? instant : presets.snappy}>›</motion.span>;
}
~~~

Place the arrow inside the named disclosure button. Set aria-expanded from open immediately. Keep the region available to keyboard users independently of the icon.

## Host integration

Read the component's Motion integration notes. Keep a mounted component keyed to its business identity. During refresh keep authorized data visible and label it as updating. Ignore stale responses and clear protected data when access is revoked. Avoid replacing the subtree with a loading screen after initial load.

MetricCard and UsageMeter reveal on first view by default. Set animateOnView={false} for immediate display. AnimatedCounter alone starts static. Give LineChart stable series keys and updated data. It aligns complete ranges automatically. Use the loading prop only on the first request.

For an asynchronous update, pass the latest successful value into the same card while the next request is pending.

~~~tsx
<section aria-busy={refreshing}>
  {report && <MetricCard label="Visitors" value={report.total} previous={report.previous} />}
</section>
~~~

On routine edits check affected triggers, continuity and final values. For explicit motion reviews or a suspected regression, see checklist.md for optional sampling. Keep the real final value accessible.

## Synchronization

Use stable keys for the same object. Scope shared layout IDs per instance. Measure after fonts or content change. Prefer transform and opacity for isolated movement. Isolate layout changes when the surrounding document must reflow. Avoid forced reads and writes in the same frame. Do not animate every row on a streaming update.

On rapid open, close and reopen, replace the old destination. Disable pointer interaction on departing content immediately and prevent stale callbacks from clearing a replacement. Clear listeners, timers, observers and animation frames on teardown. On native, stop the previous animation before a drag and project velocity in the coordinate system of the gesture. Avoid a React state update per frame.

## Verification

For a focused regression review, record idle, first response, an intermediate frame, interrupted return and settled output. Repeat with two instances, keyboard activation, touch cancel, route change and slow network. Enable system reduced motion before opening the page. Remove decorative loops, shimmer, scale and long travel. Keep a readable progress message, completion cue and immediate dismissal. Test a live preference change where supported.

## Trace a selection marker

For a Web project already using motion/react, import presets and instant from the installed motion module. The parent owns selectedId. Use useReducedMotion from the host motion library. Use a stable, instance-specific group ID so that two lists cannot exchange their markers.

~~~tsx
<LayoutGroup id={groupId}>
  {choices.map(choice => (
    <button key={choice.id} type="button"
      aria-pressed={choice.id === selectedId}
      onClick={() => onSelect(choice.id)}>
      {choice.id === selectedId && (
        <motion.span aria-hidden="true" className={css.marker}
          layoutId={reduced ? undefined : "selection"}
          transition={reduced ? instant : presets.morph} />
      )}
      <span className={css.label}>{choice.label}</span>
    </button>
  ))}
</LayoutGroup>
~~~

Position each button relatively. Place the marker absolutely at inset zero with pointer events disabled and the label above it. Give the pressed state a persistent non-motion cue. For mutually exclusive form values prefer native radios. A tab panel also needs a roving tab stop and linked panel IDs.

| Probe | Expected evidence |
| --- | --- |
| A to B then C before B settles | One marker per instance, final selected value C, no stale transition callback |
| Keyboard while resizing | Focus stays on the trigger. Measure the final bounds after font loading. |
| System reduction on | Immediate selection with a readable pressed state and no shared travel |
| Cancel or unmount during request | No deferred mutation, ghost surface or stranded pointer capture |

Use snappy for press feedback and smooth for bounded growth. The bundled marker uses morph with a visual duration of 240ms. A physical spring such as responsive settles according to displacement and velocity. Never convert its stiffness into a timeout. Inspect the installed values when versions differ.
