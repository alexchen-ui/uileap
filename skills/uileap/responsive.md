# Verify the available space

Measure the host container as well as the viewport. A compact inspector inside a desktop app may have less usable space than a phone. Start with the smallest reading order and keep the same logical action order as columns appear.

| Width in CSS pixels | Stress case | Pass condition |
| --- | --- | --- |
| 320 | Long identifiers and translated actions | The main document fits. Every action remains reachable. |
| 390 | Open software keyboard and safe-area inset | The caret, error and submit action remain reachable by scrolling. |
| 768 | Portrait tablet and split panes | Navigation collapses before the content becomes unusable. |
| 1024 | Sidebar, inspector and dense controls | Secondary tools move to an accessible menu or drawer. |
| 1440 | Wide workspace | Reading measure stays bounded and related controls remain close. |

## Layout review

Prefer a fluid shell, min-width: 0 on shrinking children and minmax(0, 1fr) on flexible grid tracks. Use the available container width for panels. Avoid a viewport-wide child inside a padded page. Preserve useful line length. Let actions wrap before shrinking their text. Do not hide document overflow to conceal an oversized child.

For tables retain a header association and a labelled scrolling region when necessary. Offer a readable text equivalent for charts. Keep code scroll local and the copy button visible. Reposition overlays against actual viewport edges. Test the last table row and the longest menu title.

When an assistant panel becomes a drawer, keep the selected range, draft, scroll position and pending request. Move focus to a visible equivalent if the focused control disappears. Do not mount duplicate form controls just to hide one with CSS. For native screens try rotation, split screen, keyboard dismissal, enlarged fonts and both inset configurations.

## Measure in the browser

~~~js
const root = document.documentElement;
const overflow = root.scrollWidth - root.clientWidth;
const outside = Array.from(document.querySelectorAll("main *")).filter(el => {
  const r = el.getBoundingClientRect();
  return r.width && (r.left < -1 || r.right > root.clientWidth + 1);
});
console.table({ viewport: root.clientWidth, overflow, candidates: outside.length });
~~~

Inspect candidates. A closed drawer or local scrolling region may intentionally extend offscreen. Record each viewport, orientation, theme, zoom and failing selector. Retest after fixing the smallest responsible container.

## Bracket a layout break

Start with the narrowest failure and widest success. Test the midpoint until adjacent widths bracket the change. Repeat with the drawer open, a long unbroken identifier and the longest translated action. Measure the local scroll container as well as the root. Tables may scroll inside a labelled region. A hidden confirm button remains a failure. Test zoom separately from a larger CSS root size. For touch check rotation during entry and confirm the field, cursor and draft survive.

## Budget the first action

Measure on load before using a test runner that scrolls the element into view. Record actual top, bottom and hit-test result for the first field and primary action. A zero-width overflow report cannot prove reachability. On a short phone reserve space for navigation, the current object and editing first. Use a compact contact sheet or scrollable strip with visible selection, and place a blocking exception near the task. Keep a visible way to reach all items. At tablet widths check intermediate breakpoints too. Avoid CSS ordering that makes tab navigation jump across regions.

Try a 64-character uninterrupted title, a composed character and a translated action. Switch objects and return. Preserve the full input. Prefer an intentional line clamp with a complete accessible name to clipping half a glyph. Verify that text and artwork cannot overlap at the maximum line count.

## Compact work queues

At 320 × 568 and 390 × 844 measure the first recovery control and the start of the next row. Try a small thumbnail, wrapping name and state in the middle, and a stable action column. Preserve touch targets and access to secondary information. Check the failed state, 125% text and both sides of the breakpoint. Status counts and the behavior of in-flight rows must be explicit. Compare a repeated activation, a filtered completion and a user moving focus away before resolution.
