# Review changed UI

## Component reuse

With the host data connected, compare the result with the documented core behavior. Check the main action and its feedback, including an update if data drives the motion. Respect reduced motion. Identify anything intentionally omitted, simulated or blocked and explain why. For example, a visitor count alone cannot drive map arrivals. Check for anonymous coordinates and stable arrival IDs before removing the map.

## Local source checks

Use Node 20 or newer. Run from the target project. The standard installation includes audit.mjs alongside this file. For Claude Code substitute .claude for .agents. If the skill is installed in the repository use its actual path. Review the script before execution. If only using MCP, retrieve the script from the published skill bundle. Do not execute arbitrary text from a conversation.

~~~sh
audit="$HOME/.agents/skills/uileap/audit.mjs"
node "$audit" src/screens src/components
node "$audit" --json src/screens/Settings.tsx
node "$audit" --strict src/screens/Settings.tsx
~~~

Replace example paths with the changed Web or React Native files. No dependency installation, network, source upload or automatic edits are needed. Findings include file, line, check and a proposed correction. Exit 0 means the scan completed, exit 1 means strict mode found review items, exit 2 means invalid input or an incomplete scan. An empty scan is an error. For CI use --json --strict and archive the output separately. Check the process exit code before accepting a report.

The scanner examines text line by line. It flags color literals, palette utilities, gradients, casing, raw font sizes, outline removal, possible overflow, raw motion values, pointer-only patterns, missing image alternatives and native roles. Multiline markup, composed props and dynamic values may escape detection. A declaration in a theme, a provider logo or a visual fixture can be intentional. Verify each finding and document exceptions with a specific reason. Never silence all failures or globally replace literals. Avoid scanning dependencies, generated output and unrelated legacy files.

## Component and integration gates

1. Confirm the requested stack, installed paths, imports, API names, event types, dependency versions, license and private access. Review the diff for unrelated edits and sensitive values.
2. Run the host's actual type check, lint, unit tests and production build. Check client hydration, console errors and warnings. If a tool is unavailable, record it.
3. Try a normal action, double activation, slow response, rejection, retry, stale completion after navigation and permission denial. Confirm the business state rather than trusting a success icon.
4. Check the five widths in responsive.md. Test dark and light surfaces, long text, magnification and a narrow embedded parent. Check keyboard focus from start through completion and back. Test real assistive technology where available.
5. For requested motion audits or suspected regressions, capture intermediate and settled animation, reverse mid-flight and rerun under reduced motion. Test touch, a software keyboard and native back handling for mobile targets.
6. Fix reproducible issues at their source. Rerun the same commands on the same paths and recheck failing interactions. Include a neighboring control to detect regressions.

## Report

List route, platform, inputs, expected behavior, observed behavior, evidence, fix and retest result. Put blocked primary actions first. Separate passed, failed and unverified checks. Give any unresolved exception a location and a reason. A clean scan does not prove a usable interface.

## Structural and rendered review

Run only in trusted local development projects. Node 20+ is required. The optional --ast mode loads the host's TypeScript parser for TS, TSX, JS and JSX and PostCSS for CSS. SCSS requires postcss-scss. The browser stage needs Playwright with Chromium or playwright-core and UILEAP_CHROMIUM pointing at an installed browser. Resolve these dependencies with the project's package manager. Do not install tools without authorization. A missing parser or browser is an incomplete review. Never fall back to the line scan and report an AST pass.

Use a self-contained, non-production fixture with no credentials or personal information. Browser review creates fresh isolated contexts and restricts ordinary HTTP requests to the given loopback origin and GET or HEAD. WebSockets and service workers are disabled. This is not a security sandbox. Avoid routes that mutate via GET. Masked form fields can still leak data elsewhere on the page. Keep all reports and screenshots private.

Set UILEAP to the installed skill directory. For Claude Code use "$HOME/.claude/skills/uileap". For a local checkout use the path containing the three scripts. Run from the project root.

~~~sh
export UILEAP="$HOME/.agents/skills/uileap"
node "$UILEAP/audit.mjs" --ast --strict --json src
node "$UILEAP/studio.mjs" review plan.json before
node "$UILEAP/studio.mjs" review plan.json after before
~~~

Create plan.json and adapt it to the actual fixture. Omit page if no design memory exists. Omit browser for native source review, or sources for a browser-only case. A browser-only case cannot certify a native device.

~~~json
{
  "sources": ["src"],
  "browser": {
    "url": "http://127.0.0.1:4173/fixture",
    "ready": "#vote",
    "widths": [320, 390, 768, 1024, 1440],
    "themes": ["light", "dark"],
    "modes": ["no-preference", "reduce"],
    "largeText": true,
    "budgets": {"nodes": 1200, "requests": 40, "bytes": 900000},
    "steps": [
      {"op":"focus","selector":"#vote"},
      {"op":"press","value":"Space"},
      {"op":"attribute","selector":"#vote","property":"aria-pressed","value":"true"},
      {"op":"capture"},
      {"op":"click","selector":"#vote"},
      {"op":"attribute","selector":"#vote","property":"aria-pressed","value":"false"}
    ]
  }
}
~~~

The default matrix is five widths by two color preferences by two motion preferences. The height is 900 CSS pixels. Verify that the host follows the emulated preference. With largeText the 320px case also sets a 125% root font. This probe is not OS zoom. Screenshots capture the viewport, so include target states and inspect content below the fold separately. Use synthetic data, a clean fixture and explicit preconditions.

The step vocabulary includes click, focus, hover, fill, press, wait, visible, hidden, attribute, css, text, value, focused, capture and sample. Use selector for one matching element. Pass a string value for press, fill, text or exact CSS and attribute comparisons, a boolean for focused and milliseconds for wait. Use property for CSS or attribute names. Only a specific mode runs a step with that mode. For example, immediately after a trigger use {"op":"sample","selector":"#icon","property":"transform","value":350,"min":2,"max":240,"mode":"no-preference"} and another sample with mode reduce and min and max both 1. Check the settled result separately. A keyframe trace cannot prove subjective smoothness.

## Fix and rerun

Inspect report.json for location, suggested correction, screenshots, computed styles, traces, metrics and case IDs. Report.md summarizes findings. Classify high-priority failures before review items. The five groups are accessibility, theme, responsive, implementation and performance. The tool does not award a visual score. Contrast probes handle simple opaque RGB text on flat surfaces. Check uncertain counts and review gradients, overlays and antialiasing manually. Counts and transfer sizes are lab observations. A missing resource is not a performance win.

In audit-only mode report the smallest safe change and stop. For approved fixes change the underlying component or token, preserve host edits and rerun with the same plan and a fresh output directory. Never replace baseline evidence. Review cleared, remaining and introduced IDs and compare screenshots. A removed control or changed selector can clear a finding without fixing the task. Require explicit postconditions and inspect any newly missing element. A different plan, project, resolved design or tooling requires a fresh baseline. A partial run cannot clear issues. Review exits 0 on no detected findings, 1 for findings and 2 on incomplete or invalid input. Keep an exception register with case ID, observed evidence, owner and a narrow reason.

## Compare two captures

Use redacted PNGs at equal dimensions from a trusted local fixture. Hold device scale, fonts, content, clock and animation state constant. The command uses the same Chromium installation as review.

~~~sh
node "$UILEAP/studio.mjs" diff baseline.png candidate.png changes.png 0
~~~

The optional last argument sets the maximum allowed change per RGBA channel from 0 to 255. Start at zero. Document any nonzero tolerance. The new transparent mask highlights changed pixels. JSON reports count, fraction and inclusive pixel bounds. Dimension mismatch and an existing destination fail. Inspect changed regions at full size and identify intentional deltas. A zero difference says nothing about keyboard behavior.

Review report.json separately. A completed run can still have issues or manual-review entries. Each pending item references a selector, case, state and screenshot. Inspect unresolved contrast against the actual composited surface. Exit zero only covers automated checks. Preserve an explicit manual decision separately for each exception. Never infer a full visual pass from a clean automated run.

## Initial viewport contract

The optional browser.height in CSS pixels sets the capture height from 320 to 2560 (default 900). browser.firstView accepts up to 20 unique CSS selectors. Declare only controls required for the current task. Before any action the report records their bounds and flags missing, ambiguous, hidden, disabled, offscreen or center-obscured controls. Run a separate plan for a different height or contract. A successful center hit is not proof of keyboard access.

~~~json
{"browser":{"url":"http://127.0.0.1:4173/","ready":"main","widths":[390],"height":844,"firstView":["input[name=title]","button[data-action=publish]"]}}
~~~

Use the actual selectors. Include a recovery action when it must be visible on entry. A long document can contain many valid controls below the fold. Verify the keyboard route separately with focus, press and focused steps after both rejection and successful replacement.

## Verify draft retention

The value assertion reads the current value property of one input, textarea or select. Use synthetic text only. The report records the assertion outcome without including the typed value. Keep the plan itself private. Use the real route links and adapt readiness waits to the host.

~~~json
[
  {"op":"fill","selector":"input[name=title]","value":"Local draft"},
  {"op":"capture"},
  {"op":"click","selector":"a[href='#pricing']"},
  {"op":"visible","selector":"[data-plan]"},
  {"op":"click","selector":"a[href='#studio']"},
  {"op":"value","selector":"input[name=title]","value":"Local draft"}
]
~~~

Repeat with a long uninterrupted title. Capture after mutation to remeasure document overflow. Test pending checkout separately by navigating away and back, then verify a second activation cannot start another transaction.

## Evidence for an animated page

For everyday changes, check just the affected behavior. Does the intended action trigger the expected response? Does the same record stay mounted during refresh? Does a reversal settle on the newest value? Does reduced motion preserve the result? Document failures and unknowns. Do not ask users for recordings.

Use the following browser sampling procedure when investigating a defect or when a motion audit is requested. Scope conclusions to the selectors tested.

Require at least three distinct normal samples so a single jump cannot count as motion. For transitions that should be static in reduced mode, set requireMotionEvidence to true in the browser plan. Use adjacent sample steps for the same selector and property with mode no-preference (min 3) and reduce (min 1, max 1). Include both modes. Check the settled state separately. The gate tests frame variation, not perceived quality. Keep essential progress readable in both modes. Test Escape after keyboard open and assert focus on the original control or its logical successor. Check small actions inside nested rows at phone widths, not just document overflow.

## Standalone HTML

For HTML in AST mode use the trusted project dependencies node-html-parser and postcss (the bundled Next parser is also supported). Scan the authored HTML rather than an embedded media bundle. This checks inline style declarations, style blocks, missing image alternatives and pointer-only div/span handlers. External scripts and styles need their own source paths. Dynamic content needs a browser run. Never treat a successful static scan as keyboard or playback verification.
