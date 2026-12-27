---
name: uileap
description: Select, install, compose and verify UILeap React controls, AI interfaces and Expo screens in a new or existing project.
---

# Work with UILeap

Start with the task the person should be able to finish. For “add AI to my editor”, identify what is selected, where a draft lives, who can approve an edit and how to undo it. A chat transcript alone cannot implement this task.

## Multi-action pages

For a page brief, search by task first and then by individual actions. An empty search is not evidence of a missing control. For a media library check filter-toolbar, file-dropzone, dialog, copy-button, animated-counter and toast with get_component. Verify when not to use each one. Use native video for playback. A download request cannot establish that a post was published. Record any custom implementation and the API mismatch it solves.

Before reporting completion read checklist.md. For animated interactions use motion.md and run both motion modes. Document the observed intermediate state, interrupted return and final keyboard focus. A reduced-only run leaves normal motion unverified.

## Visible work and recovery

Before choosing the layout, name the first editable control, the primary action and the one exception that needs attention. Budget their actual positions in a short phone viewport. In workspaces, keep the editor input and the failed item’s recovery action visible at entry at 390×844. A condensed exception row above a long list can be the real recovery control. Do not put a wall of previews ahead of editing. At 320×568 prioritize the input and primary action. Preserve touch target size. Keep document and keyboard order aligned with the visual layout.

For async retries, preserve the same button and its focus during pending and rejection. Use aria-disabled with an immediate duplicate guard and aria-busy. On success move focus to the updated row with tabIndex=-1 only if the disappearing button still owns focus. Never leave focus on body or move it back after a user tabs away. Test both resolutions by pressing Enter. Read accessibility.md and responsive.md for the checks.

Give each page its own working navigation and a contextual visual. Carry one recognizable element from a preview into its result row and the public entry page. Use original artwork, stable identifiers and readable labels. Preserve the title of a long selection in the editor even if its thumbnail must be shortened. Give a liked state both a filled shape and a semantic pressed state. Verify no travel with reduced motion.

## Stress the result

Keep drafts, undo history, pending transactions and retry locks above disposable route views. Navigate away and back without silently resetting a draft or unlocking checkout. In a prototype keep the owner in memory, keyed by account and document. Never persist a password. Use a real backend for durable idempotency in production.

Measure again after entering a 64-character unbroken title. Every nested grid containing content needs shrinkable tracks such as minmax(0,1fr). Give its children min-inline-size:0 and text an explicit wrapping or ellipsis policy. Check the mirrored queue and the input. Avoid hiding overflow on the root. At a tablet breakpoint preserve the side inspector when it fits, or constrain the preview height. Keep an exceptional task and its actual retry action at the beginning of the work area, with its original identifier. Preserve any meaningful source ordering elsewhere.

Use a coherent art direction driven by the content. For narrative sequences consider a family of original illustrated scenes that share a horizon, materials or perspective. Vary the subject. In a busy work surface prefer quiet neutral chrome and use artwork again at thumbnail scale. See design.md.

## Before touching a project

1. Read local instructions, package scripts, lockfile, route entry point and nearest comparable screen. Find existing primitives, typography, theme, navigation, permission boundary and test runner. Check the working diff. Keep changes local to the requested task.
2. Record the input, primary action, expected result and recovery path. Name the data owner. Separate UI work from actions such as publishing, charging or sending mail. A preview must never execute a real transaction.
3. Read INSTRUCTIONS.md and components.md. Decide whether a host control already satisfies the request. For a new page, read composition.md and the closest example. Use design.md and copy.md before writing markup. Review motion.md, accessibility.md and responsive.md before binding interactions.
4. Choose the target from the actual module. A responsive web preview still uses the DOM. For an Expo target inspect the installed SDK and native dependencies. For an ambiguous monorepo ask which project to change.

## Project context

Set UILEAP to this installed public folder. From the host root run node "$UILEAP/studio.mjs" search "carousel editor" with the actual task. The search is local and supports English and Chinese aliases. Use the returned choices as candidates. Confirm their slugs through MCP. If design-system/MASTER.json exists, run node "$UILEAP/studio.mjs" resolve editor with your page slug. Page fields take precedence. Explicit user instructions and verified host requirements take priority over suggestions. Read design.md before writing project memory. Keep decisions in the host repository, never in the shared installation.

## Discover and install

Connect https://uileap.dev/api/mcp with OAuth or a personal token. A free account can browse all tiers, read documentation, install free components and load public skills. Pro source and Pro skills require Pro access. Never put a token in prompts, diffs or screenshots. Let the user approve browser authorization. A failed connection says nothing about catalog availability.

- Call list_components to see live entries or search_components with a concrete task. Call get_component for each candidate. Check when to use it, counterexamples, props, keyboard behavior, dependency versions and license. Reject a candidate if its semantics conflict with the intended result.
- For Web, pass the selected slugs together to get_install_command. Inspect registry targets and shared files before running the returned command in the package directory. Preserve local edits and review new dependencies. For an already installed component prefer the local API. For a new installation use the actual exported names and resolved aliases.
- For native screens call get_install with the app/ slug and detected stack. React Native receives source. SwiftUI, Compose and Flutter receive specifications. Describe any port as project code and test it on that platform.
- Without MCP read https://uileap.dev/llms.txt and the linked Markdown. Use only available free source or previously licensed files. On insufficient access offer a suitable free option or explain what remains blocked. Never regenerate a locked component from a preview.
- For a licensed generation, migration or review request use get_skill with file uileap-pro and follow its selected workflow. If unavailable, continue within the public scope. Read other public files by name with get_skill or from this folder.

## Implement one complete interaction

Map every visible action to a real handler or a clearly identified sample. Keep remote data in the host. Pass a value and its change handler together. Render loading until the operation settles. Preserve the user's input on failure. Associate results with the active request and ignore late completions. Close overlays only after success when failure requires correction. Keep focus and selection intact during responsive changes.

Example: for a generated slide, store the original and draft separately. Review the proposed text, accept into a single undo transaction or discard it. A stopped job must not overwrite the next edit. Save and publish are separate operations.

## Finish

Run checklist.md against the changed paths. Use audit.mjs for quick feedback and studio.mjs review for comparable evidence. See checklist.md for the plan schema and exit codes. Never silently skip missing tools. Inspect the result in the running project. Report installed slugs, files, behavior checked, failures and anything still simulated. A build alone cannot confirm keyboard, screen reader or touch behavior.

## Pick the smallest useful path

| Brief | First artifact | Stop condition |
| --- | --- | --- |
| Review an existing screen | Reproducible defect or visual observation with viewport | Stop before edits unless requested |
| Build a new flow | Route map with real input, caller and returned value | Stop before a live transaction |
| Match a reference | Side-by-side views of the same state | Flag unknown data and missing assets |
| Repair a broken action | Failing test that follows the action to its effect | Re-run after the patch and try a second instance |

If the request mixes tasks, fix blocked actions before tuning appearance. For a send button that stays busy after a network failure, first reproduce rejection, retain the draft and restore the action. Only then review label alignment. Preserve source and rendered evidence separately. An inaccessible Pro component must have an explicitly approved fallback or remain pending.
