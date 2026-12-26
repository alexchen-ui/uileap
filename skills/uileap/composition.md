# Compose around an outcome

## Plan a route

Write a small table before coding. For each region record its purpose, input owner, primary event, result and recovery. Start with the narrow reading order. A page should have a main landmark, a meaningful heading and an obvious next step. Use existing navigation and gutters. Never nest a second app shell inside a routed view.

| Region | Owner | Event | Recovery |
| --- | --- | --- | --- |
| Editor | Document store | Apply text with revision | Preserve both versions on conflict |
| Assistant | Conversation store | Send selected range | Keep the draft and allow retry |
| Publish panel | Server capability | Confirm destination | Reauthorize without discarding work |

## Composition patterns

For settings use a single readable column. Keep the heading, description and fields together. Put one Save action after the fields. If each setting saves immediately show per-setting progress and rollback. Avoid combining both models in one unlabeled section.

For a dashboard prioritize the current task, then summary data and a filterable list. Align numeric columns. Keep the list usable while a secondary chart loads. Keep a stable heading during refresh. A filter with no matches should offer Clear filters. A genuinely empty account needs the first creation action.

For pricing keep duration, amount, billing terms and purchase action adjacent. Preserve the selected plan when signing in. Use trusted prices returned by the billing service. Show the confirmed membership only after a verified server response.

For marketing show the product outcome, one primary link and an actual sample. Preserve a readable text column. Avoid ornamental panels around every sentence. A hero-level decorative background should not become the default styling of app controls.

## State ownership

Derive filtered views and counts during render. Use stable record IDs for lists and operations. Do not mirror a controlled prop in an effect unless a separate editable draft needs a documented reset policy. Submit mutations in event handlers. Cancel obsolete reads on cleanup. A disabled button prevents an extra click but server mutations still need a duplicate prevention strategy.

~~~tsx
const revision = useRef(0);
useEffect(() => {
  const controller = new AbortController();
  const current = ++revision.current;
  setState({ kind: "loading" });
  load(projectId, controller.signal).then(
    data => {
      if (!controller.signal.aborted && current === revision.current)
        setState({ kind: "ready", data });
    },
    () => {
      if (!controller.signal.aborted && current === revision.current)
        setState({ kind: "error" });
    }
  );
  return () => controller.abort();
}, [projectId, load]);
~~~

Keep load stable. For refresh preserve useful existing content and distinguish it from fresh data. Bind retry to the failed request. Scope errors to the affected region. Keep callbacks out of serialized server props. Identify the smallest interactive client boundary. Avoid reading window or random values during server render.

## Overlay and navigation contract

An anchored explanation belongs near its trigger. A blocking decision needs a dialog with initial focus, a named heading, a cancel route and focus return. Close the innermost layer first. Release scroll locks on unmount. A sheet needs explicit expand and close controls. Keep draft state above the breakpoint that swaps panes. When a route changes, cancel obsolete UI work and restore the expected heading or scroll position.

Check each of loading, empty, populated, stale, saving, rejected, unauthorized, cancelled, offline and recovered states where relevant. Connect real handlers or label the example. Replacing a working service with sample timers invalidates a migration.

## Route recipes

| Task | Wide layout | Narrow layout | Data and recovery boundary |
| --- | --- | --- | --- |
| Slide editor | Rail, flexible artboard, inspector | Canvas above a dismissible inspector | Key pending edits by slide and document revision. Reject stale completions after switching slides. |
| Queue | Filters above results and counts | Stack metadata under each title | Keep query and cursor in navigation state. A failed refresh leaves existing rows readable. |
| Checkout | Compare plans alongside the renewal summary | Terms directly after each amount | Start checkout by ID and reconcile the return on the server. |
| Sign in | One constrained form and a recovery link | Allow keyboard clearance below the final action | Retain the email across steps. Clear secrets on account change. |
| Marketing | One claim, working example, evidence and next step | Keep the primary link before the example | A failed video must leave the route and product explanation usable. |
| Native sheet | Respect safe areas and expanded text | Scroll the body under a reachable close control | Handle Back in the topmost layer first. Restore the previous selection. |

## Work through an interrupted edit

1. The parent owns selectedId, revision and a draft per ID. Read the selected ID and revision into the request before starting work.
2. Render the draft in a sibling inspector. Keep the original available for comparison and expose a named cancel action.
3. On completion compare the request ID, selected ID and revision. An older result cannot replace a new selection. Offer to review it separately only when safe.
4. Commit a single undo entry on acceptance. On failure leave the draft editable. Navigate away and back, then confirm the selected slide, revision and undo target.
5. Do not nest a clickable card around the apply and discard controls. Give each action one owner and keep the DOM order usable without CSS.

## Carry context between views

In a queue with several similar names, include a thumbnail derived from the same object as the editor preview. Keep its decorative copy out of the accessibility tree. Identify exceptions with text and a local action. Preserve stable IDs across retries, filters and list sorting. A failure summary may link to its row. Duplicating a mutation in both places risks separate pending states. When designing an onboarding page, show the product's actual work and link directly to the working view. An editor needs less framing than a promotional page.
