# Choose by task

Choose the smallest interaction that completes the job. The catalog below is generated from the Web documents at build time. Call get_component before choosing props. Use search_components if a listed entry is missing in the connected version. Treat a plan badge as an access requirement.

## Decisions that affect behavior

| User intent | Choose | Boundary to preserve |
| --- | --- | --- |
| Save a change | button | Hold loading until the mutation settles. A link navigates. |
| Select one nearby value | radio-group | Keep all choices visible when their differences matter. |
| Find a city in a long list | combobox | Preserve the selected ID separately from filter text. Use select for short lists. |
| Change a preference immediately | switch | Roll back and explain a failed save. Use checkbox for grouped changes committed later. |
| Reveal a definition | tooltip | A tooltip cannot own links. Use popover for local interactive details. |
| Confirm permanent removal | dialog | Name the affected item and focus the safe action. A toast cannot ask for consent. |
| Show parallel views | tabs | Use links when history or deep links identify separate destinations. |
| Edit selected text | ai-inline-edit | Keep the original range and revision. Reject a stale replacement. |
| Ask about the whole document | ai-side-panel | Keep selection and document context when the assistant collapses. |
| Generate multiple drafts | agent-tasks | Track per-job IDs, partial results and retries. Use agent-run to inspect one execution. |
| Review sensitive operations | agent-approvals | Verify permissions server-side just before execution. |

## Example sequence

For a carousel editor, review the proposed outline with agent-plan. Start jobs only after approval. Render a placeholder per slide keyed by its stable ID. Let a successful slide remain editable if another fails. Use connector-setup only when a channel requires authorization. Ask for explicit publication approval for the exact destination and revision. Rechecking an approval must not duplicate a post.

## App

- app/bottom-sheet presents a short trip summary with optional details. Preserve check-in state across dismissal. A long booking flow deserves its own screen.
- app/bottom-sheet-seat supports tentative selection followed by confirmation. Keep unavailable seats disabled. Use a full screen if the plan requires continuous zoom or several passengers.
- The Web slug bottom-sheet targets React DOM. Choose an app/ slug for native work and inspect get_install with the target stack.

## Live Web decisions by category

### Buttons

- [button](https://uileap.dev/components/button/markdown) (free). Use for a single action such as saving edits or sending a form. Use a link to navigate to another page.
- [action-button](https://uileap.dev/components/action-button/markdown) (free). Save a draft or submit a short request in place. For uploads with measurable progress, show a progress bar.
- [button-group](https://uileap.dev/components/button-group/markdown) (free). Place related commands such as Undo and Redo together. Use tabs when selecting an action replaces a content panel.
- [floating-button-group](https://uileap.dev/components/floating-button-group/markdown) (free). Switch tools without leaving the canvas. Keep primary navigation outside the toolbar.
- [expanding-button-group](https://uileap.dev/components/expanding-button-group/markdown) (free). Reveal a compact action label on demand. Keep destructive actions explicit.
- [copy-button](https://uileap.dev/components/copy-button/markdown) (free). Copy a specific string with immediate feedback. Use a download for files.
- [action-swap](https://uileap.dev/components/action-swap/markdown) (free). Keep a related action and its result in the same position. Use a dialog for irreversible changes.
- [confirm-morph](https://uileap.dev/components/confirm-morph/markdown) (free). Confirm a reversible destructive action inline. Use a dialog for complex consequences.

### Sliders

- [slider](https://uileap.dev/components/slider/markdown) (free). Adjust volume or narrow a budget interval. Provide a numeric field when exact entry is essential.
- [elastic-slider](https://uileap.dev/components/elastic-slider/markdown) (free). Adjust a bounded value with direct feedback. Offer numeric input when exact entry is essential.

### Pickers

- [calendar](https://uileap.dev/components/calendar/markdown) (free). Pick a day with the month always in view. Use a range picker for two endpoints.
- [date-picker](https://uileap.dev/components/date-picker/markdown) (free). Set a single deadline from a compact field. Keep a calendar visible for repeated date entry.
- [date-range-picker](https://uileap.dev/components/date-range-picker/markdown) (free). Select a reporting interval using presets or two dates. Use one date field for a deadline.
- [color-picker](https://uileap.dev/components/color-picker/markdown) (free). Choose a color and inspect its contrast. Use named tokens when only fixed brand colors are allowed.

### Editors

- [file-dropzone](https://uileap.dev/components/file-dropzone/markdown) (free). Choose local files before upload. Keep server-side validation and storage in the application.

### Navigation

- [tabs](https://uileap.dev/components/tabs/markdown) (free). Switch between related views of the same project. Use links for independent destinations with their own URLs.
- [breadcrumb](https://uileap.dev/components/breadcrumb/markdown) (free). Navigate back through a hierarchy. Use tabs for views at the same level.
- [mega-menu-morph](https://uileap.dev/components/mega-menu-morph/markdown) (pro). Offer several related destinations under a small number of top-level sections. Use a plain link when a section has a single destination.

### AI interactions

- [agent-status](https://uileap.dev/components/agent-status/markdown) (pro). Keep a background task visible above a composer or in a header. Use Agent Run for the complete trace or Agent Approvals for a queue.
- [tool-call](https://uileap.dev/components/tool-call/markdown) (pro). Show the tools used in a single assistant turn. Use Agent Run for the entire workflow or Agent Approvals for a queue.
- [agent-plan](https://uileap.dev/components/agent-plan/markdown) (pro). Let a person confirm steps and pause execution. Do not use client state as an authorization check.
- [agent-timeline](https://uileap.dev/components/agent-timeline/markdown) (pro). Trace a slow multi-agent job across workers. Choose Agent Run for a step list or Tool Call for arguments and results.
- [context-window](https://uileap.dev/components/context-window/markdown) (pro). Explain token limits and automatic compaction in a model session. Use a usage meter for billing or a simple quota.
- [source-cards](https://uileap.dev/components/source-cards/markdown) (pro). Let readers verify a generated answer against the pages that support it. Use a searchable list for large result sets or a single link for one reference.
- [model-card](https://uileap.dev/components/model-card/markdown) (pro). Help developers estimate spend and choose a model for a workload. Use a model picker to switch a chat session without reviewing prices.
- [ai-workflow](https://uileap.dev/components/ai-workflow/markdown) (pro). Route product feedback, review step outputs and retry failures. Use Agent Timeline for parallel runs or Agent Routines for schedules.
- [code-suggestion](https://uileap.dev/components/code-suggestion/markdown) (pro). Preview a small patch before saving the file. Choose AI Inline Edit for prose or AI Answer for a read-only response.
- [image-generation](https://uileap.dev/components/image-generation/markdown) (pro). Preview a set of images before choosing one to export. For a single static asset use an image element.
- [dictation-button](https://uileap.dev/components/dictation-button/markdown) (pro). Add optional voice input to a chat or notes field. Use Voice Orb for an ongoing conversation.
- [pii-redaction](https://uileap.dev/components/pii-redaction/markdown) (pro). Show what information reaches a support assistant. Use AI Composer for a conversation. This demo cannot guarantee detection or compliance.
- [response-feedback](https://uileap.dev/components/response-feedback/markdown) (pro). Collect structured feedback on an individual answer. Use a rating scale when a binary vote is too coarse.
- [llm-cost-calculator](https://uileap.dev/components/llm-cost-calculator/markdown) (pro). Compare workloads and inspect the selected model’s cost breakdown. Use Generation Stats for the cost of an actual response.
- [generation-stats](https://uileap.dev/components/generation-stats/markdown) (pro). Show live throughput, latency and token charges for a single model call. Use Context Window for remaining capacity or a chart for historical spend.
- [ai-translate](https://uileap.dev/components/ai-translate/markdown) (pro). Offer translations beside the source. Require human review for legally sensitive copy.
- [connector-setup](https://uileap.dev/components/connector-setup/markdown) (pro). Authorize a workspace integration. Never put OAuth secrets or long-lived tokens in client props.
- [enrich-column](https://uileap.dev/components/enrich-column/markdown) (pro). Enrich accounts or classify records with a separate result for each row. Use a data grid for spreadsheet editing or an answer panel for one question about an entire dataset.
- [ticket-router](https://uileap.dev/components/ticket-router/markdown) (pro). Show a live support queue with intent, sentiment, confidence and round robin assignment. Use a table for bulk updates or a searchable helpdesk archive.
- [ask-your-data](https://uileap.dev/components/ask-your-data/markdown) (pro). Embed an interactive query in an analytics dashboard or data assistant. Use a fixed chart for metrics that do not require a question.
- [agent-cursor](https://uileap.dev/components/agent-cursor/markdown) (pro). Review suggested edits in a shared document. Use a diff viewer for code or a timeline for an agent run.
- [provider-status](https://uileap.dev/components/provider-status/markdown) (pro). Give users context when a model is slow or unavailable. Use a monitoring backend for probes and alerts.
- [training-run](https://uileap.dev/components/training-run/markdown) (pro). Inspect one running model job, recover a failure and review final metrics. Use a job table to compare many runs or a static chart for an archived report.

### Charts

- [bar-chart](https://uileap.dev/components/bar-chart/markdown) (free). Compare discrete totals over a short period. Use a line for a continuous trend.
- [donut-chart](https://uileap.dev/components/donut-chart/markdown) (free). Compare a small number of shares in a total. Use bars for close values or many categories.
- [brush-chart](https://uileap.dev/components/brush-chart/markdown) (free). Focus on a date window inside a longer series. Use a date picker for exact typed dates.
- [gauge](https://uileap.dev/components/gauge/markdown) (free). Compare usage with a fixed capacity. Use a time series for historical change.
- [activity-heatmap](https://uileap.dev/components/activity-heatmap/markdown) (free). Find streaks and gaps across weeks of activity. Select a day to inspect its details. Use a bar chart for precise comparisons or a calendar to pick a booking date.
- [animated-counter](https://uileap.dev/components/animated-counter/markdown) (free). Show changing response counts, balances or other standalone totals. Use plain formatted text in dense tables or when comparing many values.

### Concepts

- [prompt-cache](https://uileap.dev/components/prompt-cache/markdown) (pro). Explain prefix matching, cache writes, reads and expiry in AI onboarding or pricing documentation. Use measured provider usage for billing or a live monitoring dashboard.

### Loading

- [feedback-morph](https://uileap.dev/components/feedback-morph/markdown) (pro). Ask for feedback after a task while the experience is fresh. Use a dedicated page for long surveys or support requests.

### Text

- [input](https://uileap.dev/components/input/markdown) (free). Collect a name, address or short identifier. Use a textarea for paragraphs.
- [textarea](https://uileap.dev/components/textarea/markdown) (free). Write review notes and comments with line breaks. Use a rich text editor for formatted content.
- [expanding-search](https://uileap.dev/components/expanding-search/markdown) (free). Find a project without a permanent search field. Use a full search page for complex queries.

### Toggles

- [billing-toggle](https://uileap.dev/components/billing-toggle/markdown) (free). Compare prices across billing periods. Keep plan selection separate from payment confirmation.
- [checkbox](https://uileap.dev/components/checkbox/markdown) (free). Select independent options or control a list with Select all. Use radio buttons for mutually exclusive choices.
- [radio-group](https://uileap.dev/components/radio-group/markdown) (free). Compare a handful of exclusive choices. Use checkboxes for independent settings.
- [switch](https://uileap.dev/components/switch/markdown) (free). Turn a persistent preference on or off. Use a checkbox for choices applied together on submit.

### Overlays

- [dialog](https://uileap.dev/components/dialog/markdown) (free). Ask for a decision before changing the workspace. Use inline feedback for routine status updates.
- [drawer](https://uileap.dev/components/drawer/markdown) (free). Review project details beside the current page. Use a full page for a long workflow.
- [bottom-sheet](https://uileap.dev/components/bottom-sheet/markdown) (free). Reveal trip details without leaving the current page. Use a full route for long multi-step forms.
- [popover](https://uileap.dev/components/popover/markdown) (free). Explain a status or offer a small contextual action. Use Dialog for blocking decisions.
- [tooltip](https://uileap.dev/components/tooltip/markdown) (free). Clarify an icon or show a shortcut. Put essential instructions inline. Interactive content belongs in a popover.

### Identity

- [avatar](https://uileap.dev/components/avatar/markdown) (free). Show initials and presence when a profile image is unavailable. Do not rely on a status dot alone.
- [avatar-group](https://uileap.dev/components/avatar-group/markdown) (free). Show who shares a document in limited space. Use a list when all members need equal visibility.
- [badge](https://uileap.dev/components/badge/markdown) (free). Distinguish a published item from a draft. Use a control for an action.

### Tables

- [filter-toolbar](https://uileap.dev/components/filter-toolbar/markdown) (free). Search a list and remove active filters. Use a filter panel for complex conditions.
- [code-block](https://uileap.dev/components/code-block/markdown) (free). Read and copy a formatted code sample. Use an editor for changing source code.

### Motion navigation

- [morph-nav](https://uileap.dev/components/morph-nav/markdown) (pro). Group a focused set of destinations in a shared header. Use persistent navigation if people need to compare multiple categories.

### Containers

- [wallet-stack](https://uileap.dev/components/wallet-stack/markdown) (pro). Let people inspect a small set of accounts without losing their place. Use a list or table to compare many balances at once.

### Notifications

- [alert](https://uileap.dev/components/alert/markdown) (free). Keep a warning visible near the affected content until the user resolves it. Use a toast for brief feedback or a dialog for decisions that block the task.
- [toast](https://uileap.dev/components/toast/markdown) (free). Confirm a noncritical background action. Keep blocking errors visible next to the relevant control.
- [announcement-bar](https://uileap.dev/components/announcement-bar/markdown) (free). Share releases or limited-time events above a page. Keep critical errors and required decisions in the relevant workflow.

### Progress

- [progress](https://uileap.dev/components/progress/markdown) (free). Report completed work when the total is known. Use a spinner for an unknown total.
- [countdown](https://uileap.dev/components/countdown/markdown) (free). Count down to a scheduled event. Use a progress bar for unpredictable work.

### Selection

- [select](https://uileap.dev/components/select/markdown) (free). Pick one team or a status from a fixed list. Use Combobox for typed filtering.
- [combobox](https://uileap.dev/components/combobox/markdown) (free). Find an owner by typing part of a name. Use Input when arbitrary text is valid.
- [chip-group](https://uileap.dev/components/chip-group/markdown) (free). Combine related filters in a small space. Use a searchable picker for a long list.

### Disclosure

- [accordion](https://uileap.dev/components/accordion/markdown) (free). Reveal optional answers one at a time. Keep required instructions and error messages visible.
- [expandable-card](https://uileap.dev/components/expandable-card/markdown) (free). Reveal secondary detail inside a summary. Keep required fields visible.
- [expandable-text](https://uileap.dev/components/expandable-text/markdown) (free). Preview a long passage in limited space. Never truncate a required warning.

### Cards

- [card](https://uileap.dev/components/card/markdown) (free). Inspect a brief without leaving a list. Avoid nesting buttons in a single clickable surface.
- [empty-state](https://uileap.dev/components/empty-state/markdown) (free). Offer a first action when a collection is empty. Show an error when retrieval failed.

### Menus

- [dropdown-menu](https://uileap.dev/components/dropdown-menu/markdown) (free). Offer secondary actions for a single file or row. Use a select for a persisted form value.

### Activity

- [chat-thread](https://uileap.dev/components/chat-thread/markdown) (free). Read and reply to a team conversation. Keep the message transport in the application.

### Media

- [carousel](https://uileap.dev/components/carousel/markdown) (free). Browse ordered release notes one page at a time. Keep essential warnings outside a carousel.
- [card-stack](https://uileap.dev/components/card-stack/markdown) (free). Review one proposal at a time. Use a table for side-by-side comparisons.

### Audio & video

- [voice-orb](https://uileap.dev/components/voice-orb/markdown) (pro). Give a voice conversation a visible state even when the transcript is short. Keep explicit controls for mute and end. Avoid relying on color for status.

### AI products

- [ai-composer](https://uileap.dev/components/blocks/ai-composer/markdown) (pro). Start a conversation on a blank workspace or collect a prompt with optional context. Use a plain text field for a fixed form without a reply.
- [ai-chat](https://uileap.dev/components/blocks/ai-chat/markdown) (pro). Let someone follow up on an answer, stop a stream or compare retries. Use AI Answer for a single research result.
- [ai-side-panel](https://uileap.dev/components/blocks/ai-side-panel/markdown) (pro). Review a proposed change beside a brief. Use inline editing for individual words.
- [ai-inline-edit](https://uileap.dev/components/blocks/ai-inline-edit/markdown) (pro). Shorten selected copy without leaving a document. Use a rich text editor for formatted selections.
- [ai-answer](https://uileap.dev/components/blocks/ai-answer/markdown) (pro). Present a question with supporting evidence and let readers inspect sources. Avoid sample citations for real decisions. Verify source relevance on your server.
- [model-picker](https://uileap.dev/components/blocks/model-picker/markdown) (pro). Put a selection beside the prompt or show a cost comparison in settings. Avoid adding a menu when only one model is available.
- [prompt-studio](https://uileap.dev/components/blocks/prompt-studio/markdown) (pro). Test a prompt before promoting a saved version. Keep private keys and production access checks on the server.

### Agents

- [agent-run](https://uileap.dev/components/blocks/agent-run/markdown) (pro). Show the changing state of one task inside a conversation. Use Progress for a single numeric value without individual steps.
- [agent-tasks](https://uileap.dev/components/blocks/agent-tasks/markdown) (pro). Show progress across several background jobs. Do not rely on the browser to keep a worker alive.
- [agent-approvals](https://uileap.dev/components/blocks/agent-approvals/markdown) (pro). Ask for permission before an agent posts content or reads a protected library. Use Agent run to track progress after a decision.
- [agent-routines](https://uileap.dev/components/blocks/agent-routines/markdown) (pro). Manage scheduled summaries and reviews. A browser tab cannot guarantee scheduled delivery.

## Combine controls without duplicating ownership

For a queued generation use agent-plan for proposed steps and agent-tasks for independently retryable jobs. Use progress when only an aggregate completion value exists. For an edit to selected words choose ai-inline-edit. Use ai-side-panel when the person needs the document and conversation simultaneously. A connector-setup grant alone cannot authorize publishing. Bind the destination to a separately confirmed action.

For native sheets inspect the App reference and its platform dependencies. A Web bottom-sheet uses DOM focus and browser events. Reuse only the task model across platforms. Keep Android Back, keyboard insets and the system reduced-motion preference in the native adapter.
