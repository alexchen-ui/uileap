# Make each task independently operable

## Semantics and focus

Use landmarks, headings, native buttons and real links. Give every field a stable label. Associate hint and error through aria-describedby. Mark an invalid field when validation fails and move focus to the first invalid field on an unsuccessful submit where useful. Keep decoration out of the accessibility tree.

Distinguish pointer and keyboard interaction with :focus-visible. A composite field can use a single visible focus boundary around the control group. Check nested textareas, editing mode and buttons inside the field. Avoid two overlapping focus rings. Never remove the only visible indicator. A user tabbing after a pointer click must still see focus. Check high contrast and focus clipping inside scroll areas.

~~~css
.control:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 3px;
}
@media (forced-colors: active) {
  .control:focus-visible { outline-color: Highlight; }
}
~~~

Map the focus role to the host and verify contrast. Before closing an overlay remember its trigger. If the trigger was deleted, focus the next logical record or the section heading. Keep focus away from inert backgrounds.

## Interaction matrix

| Task | Verify |
| --- | --- |
| Button or switch | Enter and Space where appropriate, state announced, duplicate requests suppressed. |
| Tab list | One tab stop, arrows by orientation, selected panel labelled and reachable. |
| Menu | Trigger opens via keyboard, arrows move among items, Escape returns to the trigger. |
| Combobox | Preserve text editing and input composition. Arrow navigation identifies the active option. Escape closes suggestions before the surrounding dialog. |
| Dialog | Named title, safe initial focus, cyclic tab order and visible dismissal. |
| Slider or sheet | Provide an alternative to dragging. Announce the current value or stop. |
| Stream | Keep the reading position. Announce completion once and let the user stop. |

## Feedback, contrast and native checks

Keep a live region mounted before changing its contents. Use polite status for a successful save. Reserve urgent alerts for errors needing immediate intervention. Avoid announcing every token, progress tick or clipboard icon. Give icon buttons a stable name. Use pressed state for toggles and expanded state for disclosures. Do not make color, animation or hover the only signal.

Measure normal text at 4.5:1, large text and essential controls at 3:1 against adjacent surfaces. Verify both themes, 200% text size, forced colors and reflow. Check touch targets against the applicable platform guidelines. Allow space between adjacent actions.

For React Native inspect accessibilityRole, accessibilityLabel and accessibilityState on the actual press target. Test VoiceOver and TalkBack navigation order, font scaling, switch control where available, Android Back and focus after a modal closes. Hide background siblings while a modal is active. Confirm context is restored on dismissal.

Complete the primary task without a pointer and again using assistive technology. Record browser, OS, input method, expected announcement and observed result. A source audit cannot establish conformance.

## Prove recovery

Open a dialog with Enter, tab through it in both directions and cancel. Reopen, remove the initiating row and confirm focus lands on the next logical action. Check the focused control remains visible above sticky footers. For a nested menu Escape dismisses one layer at a time. Test an input with composition active before using Enter as a shortcut. On a device record OS, reader, gesture, spoken label, state and next focus target. A DOM accessibility tree is insufficient evidence of spoken output.

A small target warning is a prompt to inspect spacing and equivalent controls. Measure the center spacing, include neighboring targets and record any valid exception. Failed contrast over video needs a representative frame range. If content varies without bounds use an opaque text surface.

## Retry without losing the keyboard

Capture the trigger and its stable row before awaiting work. Keep the keyed trigger mounted and focusable. Guard all activation paths synchronously. A native disabled transition may drop focus before an error is known. Use aria-disabled during this temporary wait and enforce the lock in the callback. Keep the status live region mounted. Skip focus transfer if the person has already moved elsewhere.

~~~tsx
const trigger = event.currentTarget;
if (busy.current) return;
busy.current = true;
setPhase("working");
try {
  await retry(id);
  if (document.activeElement === trigger) rowRef.current?.focus();
  setPhase("queued");
} catch {
  setPhase("retry");
} finally {
  busy.current = false;
}
~~~

Give the persistent row a meaningful accessible name and tabIndex of -1. If success removes the entire row, choose its next logical sibling before removal. Test rejection, successful removal, a deliberate Tab during loading and unmount. Check the active element after each transition and verify focus-visible on the destination.
