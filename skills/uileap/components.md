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
- [split-button](https://uileap.dev/components/split-button/markdown) (free). Offer a common action with a few alternatives, such as publishing or saving a draft. Use a dropdown menu when no action is the default.
- [button-group](https://uileap.dev/components/button-group/markdown) (free). Place related commands such as Undo and Redo together. Use tabs when selecting an action replaces a content panel.
- [floating-button-group](https://uileap.dev/components/floating-button-group/markdown) (free). Switch tools without leaving the canvas. Keep primary navigation outside the toolbar.
- [expanding-button-group](https://uileap.dev/components/expanding-button-group/markdown) (free). Reveal a compact action label on demand. Keep destructive actions explicit.
- [copy-button](https://uileap.dev/components/copy-button/markdown) (free). Copy a specific string with immediate feedback. Use a download for files.
- [action-swap](https://uileap.dev/components/action-swap/markdown) (free). Keep a related action and its result in the same position. Use a dialog for irreversible changes.
- [icon-morph](https://uileap.dev/components/icon-morph/markdown) (free). Show the result of a compact button action. Use a visible explanation when an icon alone could be ambiguous.
- [confirm-morph](https://uileap.dev/components/confirm-morph/markdown) (free). Confirm a reversible destructive action inline. Use a dialog for complex consequences.
- [cart-fly](https://uileap.dev/components/cart-fly/markdown) (pro). Confirm repeated purchases without navigating away from a grid. Avoid decorative movement when adding an item requires a separate form.

### Special inputs

- [number-field](https://uileap.dev/components/number-field/markdown) (free). Adjust a bounded quantity in single steps. Use decimal entry for currency.
- [money-input](https://uileap.dev/components/money-input/markdown) (free). Enter a price with currency-specific precision. Keep payment calculations in minor units.
- [phone-input](https://uileap.dev/components/phone-input/markdown) (free). Collect a contact number before verification. Length checks cannot verify ownership or carrier.
- [scrub-input](https://uileap.dev/components/scrub-input/markdown) (free). Fine-tune a numeric setting without leaving the canvas. Use a number field for exact counts.
- [tag-input](https://uileap.dev/components/tag-input/markdown) (free). Turn free text into removable, distinct tags. Use a multi-select for a closed vocabulary.
- [mention-input](https://uileap.dev/components/mention-input/markdown) (free). Tag people and channels in a text update while storing stable IDs. Choose a simpler control when only one static value is needed.
- [shortcut-recorder](https://uileap.dev/components/shortcut-recorder/markdown) (free). Capture a keyboard shortcut in settings. Avoid overriding browser and assistive shortcuts.
- [quantity-morph](https://uileap.dev/components/quantity-morph/markdown) (pro). Use in cart lines, product lists or menus with whole units and known stock. Use a number field for typed quantities, fractions or prices.

### Sliders

- [slider](https://uileap.dev/components/slider/markdown) (free). Adjust volume or narrow a budget interval. Provide a numeric field when exact entry is essential.
- [elastic-slider](https://uileap.dev/components/elastic-slider/markdown) (free). Adjust a bounded value with direct feedback. Offer numeric input when exact entry is essential.
- [range-histogram-slider](https://uileap.dev/components/range-histogram-slider/markdown) (free). Narrow prices while keeping their distribution visible. Use a plain range for sparse data.
- [ruler-slider](https://uileap.dev/components/ruler-slider/markdown) (free). Pick a precise height or distance. Use a field for arbitrary precision.
- [window-range](https://uileap.dev/components/window-range/markdown) (pro). Compare trends over precise intervals in a report or dashboard. Use a calendar for dates without a trend series.
- [lens-range](https://uileap.dev/components/lens-range/markdown) (pro). Choose a price or salary band using benchmarks as reference points. Use number inputs when users must type an exact amount.

### Pickers

- [calendar](https://uileap.dev/components/calendar/markdown) (free). Pick a day with the month always in view. Use a range picker for two endpoints.
- [date-picker](https://uileap.dev/components/date-picker/markdown) (free). Set a single deadline from a compact field. Keep a calendar visible for repeated date entry.
- [date-range-picker](https://uileap.dev/components/date-range-picker/markdown) (free). Select a reporting interval using presets or two dates. Use one date field for a deadline.
- [time-picker](https://uileap.dev/components/time-picker/markdown) (free). Choose a local time in hours and minutes. Collect the time zone separately for remote meetings.
- [color-picker](https://uileap.dev/components/color-picker/markdown) (free). Choose a color and inspect its contrast. Use named tokens when only fixed brand colors are allowed.
- [emoji-picker](https://uileap.dev/components/emoji-picker/markdown) (pro). Add an emoji to a message, comment, project name or personal status. Use a short row of reaction buttons when only a few fixed choices are available.

### Editors

- [rich-text-editor](https://uileap.dev/components/rich-text-editor/markdown) (free). Edit short release notes and inspect Markdown or HTML beside the draft. Use a document engine for collaborative editing or exact Markdown round trips.
- [signature-pad](https://uileap.dev/components/signature-pad/markdown) (free). Capture handwritten initials or approve a delivery on a shared screen. Offer a typed alternative when a user cannot draw. Legal identity verification belongs to the signing service.
- [file-dropzone](https://uileap.dev/components/file-dropzone/markdown) (free). Choose local files before upload. Keep server-side validation and storage in the application.
- [avatar-upload](https://uileap.dev/components/avatar-upload/markdown) (pro). Account settings, onboarding and team profiles where each person has one photo. Use a file list for multiple attachments or a full editor for rotation and freeform cropping.

### Navigation

- [tabs](https://uileap.dev/components/tabs/markdown) (free). Switch between related views of the same project. Use links for independent destinations with their own URLs.
- [breadcrumb](https://uileap.dev/components/breadcrumb/markdown) (free). Navigate back through a hierarchy. Use tabs for views at the same level.
- [mega-menu-morph](https://uileap.dev/components/mega-menu-morph/markdown) (pro). Offer several related destinations under a small number of top-level sections. Use a plain link when a section has a single destination.
- [toc-progress](https://uileap.dev/components/toc-progress/markdown) (pro). Place beside long guides, documentation or a policy with several headings. Use tabs when sections replace each other. Short articles may only need ordinary links.

### AI interactions

- [agent-status](https://uileap.dev/components/agent-status/markdown) (pro). Keep a background task visible above a composer or in a header. Use Agent Run for the complete trace or Agent Approvals for a queue.
- [tool-call](https://uileap.dev/components/tool-call/markdown) (pro). Show the tools used in a single assistant turn. Use Agent Run for the entire workflow or Agent Approvals for a queue.
- [agent-plan](https://uileap.dev/components/agent-plan/markdown) (pro). Let a person confirm steps and pause execution. Do not use client state as an authorization check.
- [agent-timeline](https://uileap.dev/components/agent-timeline/markdown) (pro). Trace a slow multi-agent job across workers. Choose Agent Run for a step list or Tool Call for arguments and results.
- [context-window](https://uileap.dev/components/context-window/markdown) (pro). Explain token limits and automatic compaction in a model session. Use a usage meter for billing or a simple quota.
- [reasoning-block](https://uileap.dev/components/reasoning-block/markdown) (pro). Keep a public activity log above a response. Use a spinner for work without a summary.
- [source-cards](https://uileap.dev/components/source-cards/markdown) (pro). Let readers verify a generated answer against the pages that support it. Use a searchable list for large result sets or a single link for one reference.
- [model-card](https://uileap.dev/components/model-card/markdown) (pro). Help developers estimate spend and choose a model for a workload. Use a model picker to switch a chat session without reviewing prices.
- [ai-workflow](https://uileap.dev/components/ai-workflow/markdown) (pro). Route product feedback, review step outputs and retry failures. Use Agent Timeline for parallel runs or Agent Routines for schedules.
- [code-suggestion](https://uileap.dev/components/code-suggestion/markdown) (pro). Preview a small patch before saving the file. Choose AI Inline Edit for prose or AI Answer for a read-only response.
- [ghost-text](https://uileap.dev/components/ghost-text/markdown) (pro). Offer short continuations while composing a description, reply or review. Avoid predictions in secrets, verification codes and literal identifiers.
- [image-generation](https://uileap.dev/components/image-generation/markdown) (pro). Preview a set of images before choosing one to export. For a single static asset use an image element.
- [dictation-button](https://uileap.dev/components/dictation-button/markdown) (pro). Add optional voice input to a chat or notes field. Use Voice Orb for an ongoing conversation.
- [speech-player](https://uileap.dev/components/speech-player/markdown) (pro). Offer read aloud controls beside a text answer. Use a dedicated media player for music.
- [meeting-summary](https://uileap.dev/components/meeting-summary/markdown) (pro). Connect call notes to tasks or a recording. Use captions during a live call.
- [reply-draft](https://uileap.dev/components/reply-draft/markdown) (pro). Offer suggested answers with adjustable tone and length. Use a composer to send the message.
- [agent-handoff](https://uileap.dev/components/agent-handoff/markdown) (pro). Explain who is taking over a customer issue, what context was shared and how long a reply may take. Use a regular chat thread when there is no transfer.
- [pii-redaction](https://uileap.dev/components/pii-redaction/markdown) (pro). Show what information reaches a support assistant. Use AI Composer for a conversation. This demo cannot guarantee detection or compliance.
- [response-feedback](https://uileap.dev/components/response-feedback/markdown) (pro). Collect structured feedback on an individual answer. Use a rating scale when a binary vote is too coarse.
- [llm-cost-calculator](https://uileap.dev/components/llm-cost-calculator/markdown) (pro). Compare workloads and inspect the selected model’s cost breakdown. Use Generation Stats for the cost of an actual response.
- [provider-keys](https://uileap.dev/components/provider-keys/markdown) (pro). Let customers manage their own connections in workspace settings. Use a model picker for choosing a chat model or a separate dashboard for usage costs.
- [generation-stats](https://uileap.dev/components/generation-stats/markdown) (pro). Show live throughput, latency and token charges for a single model call. Use Context Window for remaining capacity or a chart for historical spend.
- [ai-translate](https://uileap.dev/components/ai-translate/markdown) (pro). Offer translations beside the source. Require human review for legally sensitive copy.
- [tldr-toggle](https://uileap.dev/components/tldr-toggle/markdown) (pro). Let readers check an overview against the original paragraphs. Use a chat for open questions about multiple documents.
- [connector-setup](https://uileap.dev/components/connector-setup/markdown) (pro). Authorize a workspace integration. Never put OAuth secrets or long-lived tokens in client props.
- [smart-form-fill](https://uileap.dev/components/smart-form-fill/markdown) (pro). Review signatures and unstructured notes before creating a contact. Avoid automatic extraction for sensitive records without an approved service.
- [enrich-column](https://uileap.dev/components/enrich-column/markdown) (pro). Enrich accounts or classify records with a separate result for each row. Use a data grid for spreadsheet editing or an answer panel for one question about an entire dataset.
- [ticket-router](https://uileap.dev/components/ticket-router/markdown) (pro). Show a live support queue with intent, sentiment, confidence and round robin assignment. Use a table for bulk updates or a searchable helpdesk archive.
- [ask-your-data](https://uileap.dev/components/ask-your-data/markdown) (pro). Embed an interactive query in an analytics dashboard or data assistant. Use a fixed chart for metrics that do not require a question.
- [agent-cursor](https://uileap.dev/components/agent-cursor/markdown) (pro). Review suggested edits in a shared document. Use a diff viewer for code or a timeline for an agent run.
- [provider-status](https://uileap.dev/components/provider-status/markdown) (pro). Help teams check which AI services are available during an incident. Use a model card for comparing capabilities or a usage meter for budgets.
- [training-run](https://uileap.dev/components/training-run/markdown) (pro). Inspect one running model job, recover a failure and review final metrics. Use a job table to compare many runs or a static chart for an archived report.
- [ai-command](https://uileap.dev/components/ai-command/markdown) (pro). Combine keyboard search with cited answers and follow-up actions in a command palette. Use a simple combobox when choosing from a short list.
- [starter-prompts](https://uileap.dev/components/starter-prompts/markdown) (pro). Present example tasks before a first message. Use follow-up actions inside a running chat.
- [ai-mascot](https://uileap.dev/components/ai-mascot/markdown) (pro). Give users a quick read on the assistant beside a voice input or reply. Use a progress bar for a measurable job or a timeline for multiple steps.
- [image-reveal](https://uileap.dev/components/image-reveal/markdown) (pro). Preview generated images while they load. Use a simple image for static content.
- [ai-spark](https://uileap.dev/components/ai-spark/markdown) (pro). Show a short generation state in a composer. Use a progress bar for a measurable task.
- [pixel-mascot](https://uileap.dev/components/pixel-mascot/markdown) (pro). Place it beside a draft or in an empty composer to make progress easy to notice. Use a timeline when readers need a breakdown of each operation.
- [ghost-mascot](https://uileap.dev/components/ghost-mascot/markdown) (pro). Show the current phase of an assistant in a message header or empty view. Use a progress bar for measured work or a log for individual steps.
- [cube-mascot](https://uileap.dev/components/cube-mascot/markdown) (pro). Give an assistant a face next to its reply. Use a progress bar for a measurable task.
- [tone-tuner](https://uileap.dev/components/tone-tuner/markdown) (pro). Preview different writing styles before copying. Use an editor to change individual words.
- [upgrade-prompt](https://uileap.dev/components/upgrade-prompt/markdown) (pro). Offer more capacity at a usage limit and show a reset date for people who defer. Use a comparison table for several plans or a usage meter for passive reporting.
- [referral-card](https://uileap.dev/components/referral-card/markdown) (pro). Show a personal referral program in account settings or billing. Use team management for role-based invitations.
- [trial-banner](https://uileap.dev/components/trial-banner/markdown) (pro). Remind a workspace about trial expiry without interrupting its work. Use a usage meter for credits or a dialog for a hard paywall.
- [team-switcher](https://uileap.dev/components/team-switcher/markdown) (pro). Let people move between accounts with separate data and permissions. Use tabs for different views of one account.
- [live-visitors](https://uileap.dev/components/live-visitors/markdown) (pro). Show aggregate activity on a real-time dashboard. Use a time series for historical trends.
- [social-proof-toast](https://uileap.dev/components/social-proof-toast/markdown) (pro). Show real, consented activity without interrupting a task. Avoid using simulated events as customer endorsements.
- [install-snippet](https://uileap.dev/components/install-snippet/markdown) (pro). Help developers configure an SDK. Avoid embedding production secrets in public examples.
- [agent-console](https://uileap.dev/components/agent-console/markdown) (pro). Present several calls in chronological order with usage totals and run controls. Use Tool Call for a single operation or Agent Plan to request approval before starting.

### Charts

- [line-chart](https://uileap.dev/components/line-chart/markdown) (free). Compare time series with a toggleable legend and keyboard scrubbing. Choose a simpler control when only one static value is needed.
- [bar-chart](https://uileap.dev/components/bar-chart/markdown) (free). Compare discrete totals over a short period. Use a line for a continuous trend.
- [donut-chart](https://uileap.dev/components/donut-chart/markdown) (free). Compare a small number of shares in a total. Use bars for close values or many categories.
- [streamgraph](https://uileap.dev/components/streamgraph/markdown) (free). Explore changes in the mix of weekly demand. Use aligned line charts for precise comparisons between series.
- [brush-chart](https://uileap.dev/components/brush-chart/markdown) (free). Focus on a date window inside a longer series. Use a date picker for exact typed dates.
- [waffle-chart](https://uileap.dev/components/waffle-chart/markdown) (free). Compare four to eight parts of one total. Use bars for precise differences or negative values.
- [slope-chart](https://uileap.dev/components/slope-chart/markdown) (free). Track the same items before and after an event. Use a line chart for a longer time series.
- [sparkline](https://uileap.dev/components/sparkline/markdown) (free). Show the shape of a short numeric series. Use a labeled chart when units or exact comparisons matter.
- [gauge](https://uileap.dev/components/gauge/markdown) (free). Compare usage with a fixed capacity. Use a time series for historical change.
- [activity-heatmap](https://uileap.dev/components/activity-heatmap/markdown) (free). Find streaks and gaps across weeks of activity. Select a day to inspect its details. Use a bar chart for precise comparisons or a calendar to pick a booking date.
- [animated-counter](https://uileap.dev/components/animated-counter/markdown) (free). Show changing response counts, balances or other standalone totals. Use plain formatted text in dense tables or when comparing many values.
- [ridgeline](https://uileap.dev/components/ridgeline/markdown) (free). Compare measurements by month, cohort or region. Use individual points for tiny samples. A smoothed density cannot show exact frequencies.
- [treemap](https://uileap.dev/components/treemap/markdown) (free). Compare regions, then inspect a country and its plans. Use a table when small differences need exact comparison.
- [split-bar](https://uileap.dev/components/split-bar/markdown) (pro). Compare traffic, storage or spending across a handful of categories. Use a time series for trends or a table when many precise comparisons matter.

### Concepts

- [data-flow](https://uileap.dev/components/data-flow/markdown) (pro). Explain how events reach different consumers. Avoid treating the animated count as live monitoring data.
- [payment-flow](https://uileap.dev/components/payment-flow/markdown) (pro). Explain a processor fee and the difference between approval and payout. Avoid using the illustration to initiate or confirm an actual payment.
- [dns-resolution](https://uileap.dev/components/dns-resolution/markdown) (pro). Explain why a cached lookup returns faster. Avoid presenting the example as a live DNS lookup.
- [model-training](https://uileap.dev/components/model-training/markdown) (pro). Explain how updates change loss over a training run. Do not present the sample accuracy as benchmark data.
- [observability-trace](https://uileap.dev/components/observability-trace/markdown) (pro). Compare nested service calls within one request. Do not send unfiltered production traces or access tokens to a demo.
- [multi-region-failover](https://uileap.dev/components/multi-region-failover/markdown) (pro). Explain how a healthy region absorbs the other region’s requests. Do not use this sample to route live traffic.
- [vector-search](https://uileap.dev/components/vector-search/markdown) (pro). Demonstrate indexing and ranking with a small set of related articles. Keep production retrieval and embeddings in a separate search service.
- [branch-graph](https://uileap.dev/components/branch-graph/markdown) (pro). Inspect which parents and commits each strategy preserves. Do not use the preview to change a repository.
- [agent-loop](https://uileap.dev/components/agent-loop/markdown) (pro). Show how a tool response can trigger another iteration. Keep tool execution in your own service.
- [mixture-of-experts](https://uileap.dev/components/mixture-of-experts/markdown) (pro). Explain how top-k routing limits active parameters. The weights illustrate routing and do not measure model behavior.
- [speculative-decoding](https://uileap.dev/components/speculative-decoding/markdown) (pro). Compare drafting and checking against target-only decoding. Treat the timing as illustrative.
- [prompt-cache](https://uileap.dev/components/prompt-cache/markdown) (pro). Explain prefix matching, cache writes, reads and expiry in AI onboarding or pricing documentation. Use measured provider usage for billing or a live monitoring dashboard.
- [reasoning-tree](https://uileap.dev/components/reasoning-tree/markdown) (pro). Show why a wider beam can reveal a better answer. Avoid interpreting the scores as live predictions.

### Loading

- [stretch-refresh](https://uileap.dev/components/stretch-refresh/markdown) (pro). Refresh a short activity stream in place. Use pagination for large lists.
- [feedback-morph](https://uileap.dev/components/feedback-morph/markdown) (pro). Ask for feedback after a task while the experience is fresh. Use a dedicated page for long surveys or support requests.
- [morph-loader](https://uileap.dev/components/morph-loader/markdown) (pro). Show the result of a short save, upload or publish action in the space reserved for progress. Use a progress bar when the fraction completed is known.
- [skeleton-morph](https://uileap.dev/components/skeleton-morph/markdown) (pro). Load a short card with predictable dimensions. Use plain placeholders in very long lists.
- [celebrate-button](https://uileap.dev/components/celebrate-button/markdown) (pro). Publish a site or finish a milestone. Avoid repeated routine saves.
- [shatter-button](https://uileap.dev/components/shatter-button/markdown) (pro). Let people reverse a single removal in a short list. Use a dialog when deletion is permanent or affects several records.
- [black-hole](https://uileap.dev/components/black-hole/markdown) (pro). Give a batch archive action a visible destination and offer undo. Avoid decorative delays in frequent editing flows.
- [slide-to-confirm](https://uileap.dev/components/slide-to-confirm/markdown) (pro). Use when an accidental tap could place an order or move funds. For everyday actions use a button. Always offer an accessible way to complete the same action without dragging.
- [charge-session](https://uileap.dev/components/charge-session/markdown) (pro). Explore a simulated charging session for one device. Use telemetry for live control or billing.
- [arming-switch](https://uileap.dev/components/arming-switch/markdown) (pro). Choose when the user needs a deliberate pause before a release or a critical update. Use a switch for a reversible preference. Use a dialog if the user must type an identifier.
- [padlock-toggle](https://uileap.dev/components/padlock-toggle/markdown) (pro). Use for a single prominent privacy setting in a project header or a share dialog. Prefer a standard switch for settings lists or a radio group for three or more permissions.
- [dot-matrix-loader](https://uileap.dev/components/dot-matrix-loader/markdown) (pro). Represent a background transfer with an unknown or known size. Avoid tiny inline indicators below 24 px.

### Data

- [beeswarm](https://uileap.dev/components/beeswarm/markdown) (pro). Compare groups of individual observations across several measures. Use a histogram for very large sets or a table for precise reading.
- [sunburst](https://uileap.dev/components/sunburst/markdown) (pro). Inspect how each team contributes to a monthly bill. Use a table to compare many exact values.
- [sankey-flow](https://uileap.dev/components/sankey-flow/markdown) (pro). Trace which signup channels contribute to retained accounts. Use a bar chart for independent counts or a linear funnel.
- [funnel-chart](https://uileap.dev/components/funnel-chart/markdown) (pro). Compare a sequence of steps with one starting population. Use a flow diagram when visitors can take multiple routes.
- [radar-chart](https://uileap.dev/components/radar-chart/markdown) (pro). Show strengths and gaps across related scores where higher is always better. Use a bar chart for exact rankings or a table for many profiles.
- [realtime-stream](https://uileap.dev/components/realtime-stream/markdown) (pro). Watch latency while a service runs. Use a line chart for historical reports.
- [race-bar-chart](https://uileap.dev/components/race-bar-chart/markdown) (pro). Compare product sales across months. Use a line chart for exact trend comparisons.
- [chord-diagram](https://uileap.dev/components/chord-diagram/markdown) (pro). Inspect exchanges such as ticket handoffs and transfers. Use a Sankey diagram for sequential steps.
- [data-grid](https://uileap.dev/components/data-grid/markdown) (pro). Review and update large sets of records. Provide stable row ids. Validate changes before persisting them.

### Text

- [input](https://uileap.dev/components/input/markdown) (free). Collect a name, address or short identifier. Use a textarea for paragraphs.
- [textarea](https://uileap.dev/components/textarea/markdown) (free). Write review notes and comments with line breaks. Use a rich text editor for formatted content.
- [password-field](https://uileap.dev/components/password-field/markdown) (free). Check a password before submitting a form. Never log or persist the entered password.
- [password-strength](https://uileap.dev/components/password-strength/markdown) (free). Show which password requirements are met as users type. Do not treat this checklist as a security estimate.
- [search-field](https://uileap.dev/components/search-field/markdown) (free). Filter a local list while typing. Guard remote results against stale responses.
- [expanding-search](https://uileap.dev/components/expanding-search/markdown) (free). Find a project without a permanent search field. Use a full search page for complex queries.
- [inline-edit](https://uileap.dev/components/inline-edit/markdown) (free). Rename an item without leaving its context. Use a full form for dependent fields.
- [form-field](https://uileap.dev/components/form-field/markdown) (free). Pair a text field with a persistent label and inline error. Avoid relying on color for validation.

### Toggles

- [radio-cards](https://uileap.dev/components/radio-cards/markdown) (free). Compare mutually exclusive choices with supporting details. Use checkboxes when several choices may apply.
- [billing-toggle](https://uileap.dev/components/billing-toggle/markdown) (free). Compare prices across billing periods. Keep plan selection separate from payment confirmation.
- [checkbox](https://uileap.dev/components/checkbox/markdown) (free). Select independent options or control a list with Select all. Use radio buttons for mutually exclusive choices.
- [radio-group](https://uileap.dev/components/radio-group/markdown) (free). Compare a handful of exclusive choices. Use checkboxes for independent settings.
- [switch](https://uileap.dev/components/switch/markdown) (free). Turn a persistent preference on or off. Use a checkbox for choices applied together on submit.
- [segmented-control](https://uileap.dev/components/segmented-control/markdown) (free). Switch between related views in place. Use navigation links for separate routes.
- [rating](https://uileap.dev/components/rating/markdown) (free). Collect one score on a five-point scale. Use free text when the reason matters.
- [toggle-group](https://uileap.dev/components/toggle-group/markdown) (free). Combine independent formatting controls. Use a radio group for mutually exclusive choices.

### Overlays

- [dialog](https://uileap.dev/components/dialog/markdown) (free). Ask for a decision before changing the workspace. Use inline feedback for routine status updates.
- [drawer](https://uileap.dev/components/drawer/markdown) (free). Review project details beside the current page. Use a full page for a long workflow.
- [bottom-sheet](https://uileap.dev/components/bottom-sheet/markdown) (free). Reveal trip details without leaving the current page. Use a full route for long multi-step forms.
- [popover](https://uileap.dev/components/popover/markdown) (free). Explain a status or offer a small contextual action. Use Dialog for blocking decisions.
- [hover-card](https://uileap.dev/components/hover-card/markdown) (free). Show additional context for a person or a link without moving focus. Use a popover for controls or a tooltip for one short label.
- [tooltip](https://uileap.dev/components/tooltip/markdown) (free). Clarify an icon or show a shortcut. Put essential instructions inline. Interactive content belongs in a popover.
- [share-access](https://uileap.dev/components/share-access/markdown) (pro). Edit individual roles and control who can use a link. Use a small copy action for public URLs.
- [confirm-popover](https://uileap.dev/components/confirm-popover/markdown) (pro). Before deleting a resource or revoking access near the affected item. For reversible changes, offer undo instead.

### Identity

- [pagination](https://uileap.dev/components/pagination/markdown) (free). Browse one page of results at a time. Prefer direct scrolling for short lists.
- [avatar](https://uileap.dev/components/avatar/markdown) (free). Show initials and presence when a profile image is unavailable. Do not rely on a status dot alone.
- [avatar-group](https://uileap.dev/components/avatar-group/markdown) (free). Show who shares a document in limited space. Use a list when all members need equal visibility.
- [badge](https://uileap.dev/components/badge/markdown) (free). Distinguish a published item from a draft. Use a control for an action.
- [presence-stack](https://uileap.dev/components/presence-stack/markdown) (pro). For a document, call or board with a live roster keyed by person ID. For static contributors use a simple avatar group.
- [kbd](https://uileap.dev/components/kbd/markdown) (free). Display a shortcut next to its command. Displaying keys does not register a global shortcut.
- [status-dot](https://uileap.dev/components/status-dot/markdown) (free). Display presence with a text label and distinct shape. Avoid using presence to imply a guaranteed reply.

### Tables

- [sortable-data-table](https://uileap.dev/components/sortable-data-table/markdown) (free). Sort and select records without losing row identity when the order changes. Choose a simpler control when only one static value is needed.
- [tree-table](https://uileap.dev/components/tree-table/markdown) (free). Explore resource costs in a tree with sibling sorting and leaf totals. Choose a simpler control when only one static value is needed.
- [tree-view](https://uileap.dev/components/tree-view/markdown) (free). Navigate nested files or categories where each row has one parent. Use an accordion to reveal prose or a tree table for sortable columns.
- [reorderable-list](https://uileap.dev/components/reorderable-list/markdown) (free). Give people control over the order of their tasks or files. Use a sortable table for data ordered by a column. This list is not virtualized.
- [filter-toolbar](https://uileap.dev/components/filter-toolbar/markdown) (free). Search a list and remove active filters. Use a filter panel for complex conditions.
- [code-block](https://uileap.dev/components/code-block/markdown) (free). Read and copy a formatted code sample. Use an editor for changing source code.
- [json-viewer](https://uileap.dev/components/json-viewer/markdown) (free). Inspect API responses and webhook payloads. Use a table for flat records.

### Motion navigation

- [share-sheet](https://uileap.dev/components/share-sheet/markdown) (pro). Choose access and recipients in a compact panel. Use a permissions editor to revoke individual access.
- [action-morph](https://uileap.dev/components/action-morph/markdown) (pro). Offer a few common creation actions at a fixed corner. Use a full dialog for multi-step forms.
- [morph-nav](https://uileap.dev/components/morph-nav/markdown) (pro). Group a focused set of destinations in a shared header. Use persistent navigation if people need to compare multiple categories.
- [dock](https://uileap.dev/components/dock/markdown) (pro). Switch between editing tools on a board or annotation canvas. Use navigation tabs to change sections, or a single button for an immediate command.
- [liquid-tab-bar](https://uileap.dev/components/liquid-tab-bar/markdown) (pro). Move between a few related views without losing context. Use links for navigation to different pages.
- [orbit-menu](https://uileap.dev/components/orbit-menu/markdown) (pro). Place three to six quick actions beside a photo, note or selected item. Use a dropdown for long labels or more than six options.
- [gooey-menu](https://uileap.dev/components/gooey-menu/markdown) (pro). Keep quick capture actions near a notebook, canvas or project board. Use a regular menu for long lists or actions needing extra context.

### Containers

- [sheet-stack](https://uileap.dev/components/sheet-stack/markdown) (pro). Edit a profile, drill into account preferences or choose a project inside a workspace. Use a dialog for one step or dedicated routes for long flows with deep links.
- [wallet-stack](https://uileap.dev/components/wallet-stack/markdown) (pro). Let people inspect a small set of accounts without losing their place. Use a list or table to compare many balances at once.
- [control-center](https://uileap.dev/components/control-center/markdown) (pro). Offer frequently used workspace preferences without leaving the current task. Use a settings page for large forms or changes requiring approval.
- [holo-card](https://uileap.dev/components/holo-card/markdown) (pro). Give one pass, award or badge a second side. Keep critical account actions outside the card.
- [card-to-article](https://uileap.dev/components/card-to-article/markdown) (pro). Present a small journal, release notes or case studies with cover art. Link to a separate page for long articles that need a shareable address.
- [card-mirror-form](https://uileap.dev/components/card-mirror-form/markdown) (pro). Preview a payment method and check its details before confirming. Use hosted fields when the payment provider must collect all card data.
- [link-unfurl](https://uileap.dev/components/link-unfurl/markdown) (pro). Let people check a destination before sharing a message. Do not fetch untrusted URLs directly from a private network.

### Gallery

- [product-gallery](https://uileap.dev/components/product-gallery/markdown) (pro). Show shoppers how the product changes across different finishes and sizes. Use a carousel for a collection without variants or purchase options.
- [lightbox-gallery](https://uileap.dev/components/lightbox-gallery/markdown) (pro). Present a collection of portraits and landscapes in their original proportions. For one row of slides with no full-screen view, use Carousel.
- [photo-grid](https://uileap.dev/components/photo-grid/markdown) (pro). Display a personal library with favorites and a filmstrip. For a single image, use a figure with a caption.
- [cover-flow](https://uileap.dev/components/cover-flow/markdown) (pro). Let people browse a short collection of albums, places or artwork. Use a grid when people need to compare many images at once.
- [folder-stack](https://uileap.dev/components/folder-stack/markdown) (pro). Preview a small set of photos, project assets or message attachments. Use a grid for large collections or a list when filenames matter more than thumbnails.
- [infinite-moodboard](https://uileap.dev/components/infinite-moodboard/markdown) (pro). Arrange visual references on a pannable wall. Supply meaningful alt text. Use a list for sequential reading.
- [gradient-mesh](https://uileap.dev/components/gradient-mesh/markdown) (pro). Create a theme background, wallpaper or hero. Use a static background for dense data screens.

### Notifications

- [alert](https://uileap.dev/components/alert/markdown) (free). Keep a warning visible near the affected content until the user resolves it. Use a toast for brief feedback or a dialog for decisions that block the task.
- [toast](https://uileap.dev/components/toast/markdown) (free). Confirm a noncritical background action. Keep blocking errors visible next to the relevant control.
- [toast-stack](https://uileap.dev/components/toast-stack/markdown) (free). Show results with undo or retry actions. Use persistent alerts when users must respond.
- [announcement-bar](https://uileap.dev/components/announcement-bar/markdown) (free). Share releases or limited-time events above a page. Keep critical errors and required decisions in the relevant workflow.
- [cookie-consent](https://uileap.dev/components/cookie-consent/markdown) (free). Offer equal choices before loading optional tracking. The panel cannot enforce your script policy by itself.
- [undo-toast](https://uileap.dev/components/undo-toast/markdown) (pro). Inbox triage, moving files to trash or clearing reminders. Use a confirmation step for irreversible operations.

### Progress

- [progress](https://uileap.dev/components/progress/markdown) (free). Report completed work when the total is known. Use a spinner for an unknown total.
- [skeleton](https://uileap.dev/components/skeleton/markdown) (free). Replace a short content preview during loading. Use a progress bar when completion is measurable.
- [stepper](https://uileap.dev/components/stepper/markdown) (free). Navigate a short ordered workflow. Use tabs for unordered sections.
- [countdown](https://uileap.dev/components/countdown/markdown) (free). Count down to a scheduled event. Use a progress bar for unpredictable work.
- [usage-meter](https://uileap.dev/components/usage-meter/markdown) (free). Compare consumption with a fixed allowance. Use progress for a task that ends at completion.
- [onboarding-checklist](https://uileap.dev/components/onboarding-checklist/markdown) (free). Track several reversible setup tasks. Use a stepper for a strict sequence.

### Playful

- [sticker-peel](https://uileap.dev/components/sticker-peel/markdown) (pro). Let people personalize a cover or arrange tokens. Use standard controls for precise layouts.
- [ticket-tear](https://uileap.dev/components/ticket-tear/markdown) (pro). Let someone redeem an event pass, boarding card or coupon. Use an explicit confirmation dialog for destructive changes. For display only, use a card.
- [page-curl](https://uileap.dev/components/page-curl/markdown) (pro). Let readers explore a short visual story or lookbook. Use a document reader for long-form or searchable content.
- [orbit-logos](https://uileap.dev/components/orbit-logos/markdown) (pro). Show integrations grouped by category. Use a searchable list for a large directory.
- [prize-wheel](https://uileap.dev/components/prize-wheel/markdown) (pro). Offer a promotional draw with a confirmed prize. Avoid client-side decisions for monetary rewards.
- [spoiler-dust](https://uileap.dev/components/spoiler-dust/markdown) (pro). Let readers opt into spoilers in a conversation or review. Sensitive information must stay on the server. Hidden content is present in the page.

### Cursors

- [dot-grid](https://uileap.dev/components/dot-grid/markdown) (pro). Add a quiet interactive background to a short section. Use a static surface behind dense data or extended reading.
- [image-trail](https://uileap.dev/components/image-trail/markdown) (pro). Introduce a collection with a short interactive sweep. Keep essential images in an accessible gallery outside the effect.
- [gravity-well](https://uileap.dev/components/gravity-well/markdown) (pro). Explore a photo collection or a team board. Keep dense text and forms still.
- [ink-fluid](https://uileap.dev/components/ink-fluid/markdown) (pro). Add a quiet interactive backdrop to a landing page. Avoid multiple simulations on dense dashboards.
- [gesture-onboarding](https://uileap.dev/components/gesture-onboarding/markdown) (pro). Teach unfamiliar touch controls on first use. Use a checklist for a series of real setup tasks.
- [cursor-trail-draw](https://uileap.dev/components/cursor-trail-draw/markdown) (pro). Draw a quick diagram during a walkthrough. Use a document editor for layers and persistent selections.

### Selection

- [select](https://uileap.dev/components/select/markdown) (free). Pick one team or a status from a fixed list. Use Combobox for typed filtering.
- [combobox](https://uileap.dev/components/combobox/markdown) (free). Find an owner by typing part of a name. Use Input when arbitrary text is valid.
- [multi-select](https://uileap.dev/components/multi-select/markdown) (free). Choose several items from a searchable list. Use a single select when only one answer is valid.
- [morph-select](https://uileap.dev/components/morph-select/markdown) (free). Edit issue properties or assign a teammate. Use a combobox when free text is allowed.
- [chip-group](https://uileap.dev/components/chip-group/markdown) (free). Combine related filters in a small space. Use a searchable picker for a long list.

### Disclosure

- [scroll-area](https://uileap.dev/components/scroll-area/markdown) (free). Constrain a long list within an inspector. Avoid trapping nested scrolling regions.
- [accordion](https://uileap.dev/components/accordion/markdown) (free). Reveal optional answers one at a time. Keep required instructions and error messages visible.
- [expandable-card](https://uileap.dev/components/expandable-card/markdown) (free). Reveal secondary detail inside a summary. Keep required fields visible.
- [resizable-panels](https://uileap.dev/components/resizable-panels/markdown) (free). Adjust an editor or mail layout. Use tabs when one pane at a time is enough.
- [expandable-text](https://uileap.dev/components/expandable-text/markdown) (free). Preview a long passage in limited space. Never truncate a required warning.

### Typography

- [text-reveal](https://uileap.dev/components/text-reveal/markdown) (free). Introduce a heading when a new section appears. Keep paragraphs of essential instructions static.
- [in-view-title](https://uileap.dev/components/in-view-title/markdown) (free). Introduce a new section without moving the surrounding layout. Keep persistent navigation and live status labels steady.
- [text-morph](https://uileap.dev/components/text-morph/markdown) (free). Show a short operation changing from pending to complete. Use a regular paragraph for long or wrapping copy.
- [text-shimmer](https://uileap.dev/components/text-shimmer/markdown) (free). Show an indeterminate task in progress. Use a progress bar for a known percentage.
- [wave-text](https://uileap.dev/components/wave-text/markdown) (free). Add a small acknowledgment to a title or confirmation. Keep paragraphs and critical instructions still.

### Data interactions

- [booking-pill](https://uileap.dev/components/booking-pill/markdown) (pro). Offer a short table or appointment booking flow on a venue page. Use a full form when you need payment details, identity checks or extensive contact information.
- [activity-rings](https://uileap.dev/components/activity-rings/markdown) (pro). Compare several personal goals across a week. Use a meter for a single quota or a heatmap for a year.
- [time-dial](https://uileap.dev/components/time-dial/markdown) (pro). Schedule a call with teammates who may already be on the following day. For recurring meetings across daylight saving changes, resolve each date in a time zone database first.
- [date-reel](https://uileap.dev/components/date-reel/markdown) (pro). Pick a date, time or both without opening a calendar. Use a calendar for comparing multiple weeks.
- [server-rack](https://uileap.dev/components/server-rack/markdown) (pro). Show a small physical fleet and inspect individual failures. Use a table for hundreds of hosts.

### Text effects

- [keycap-keyboard](https://uileap.dev/components/keycap-keyboard/markdown) (pro). Demonstrate typing and keyboard shortcuts in onboarding or a product preview. Use native text fields for forms and private input. Keep the platform keyboard available.
- [slot-text](https://uileap.dev/components/slot-text/markdown) (free). Animate a revenue figure or a short milestone. Avoid frequent motion for rapidly streaming data.
- [sand-text](https://uileap.dev/components/sand-text/markdown) (pro). Highlight a short headline or changing word. Use plain text for paragraphs and essential instructions.
- [code-magic-move](https://uileap.dev/components/code-magic-move/markdown) (pro). Explain a small refactor in a guide or release note. Use a diff viewer for reviewing long files.
- [typewriter-terminal](https://uileap.dev/components/typewriter-terminal/markdown) (pro). Walk developers through an installation or demonstrate a command-line workflow. Use a static code block for one command. This display cannot execute a shell or accept input.

### Themes

- [theme-switch](https://uileap.dev/components/theme-switch/markdown) (free). Provide a direct two-state appearance control. Use a menu for system, light and dark preferences.

### Cards

- [card](https://uileap.dev/components/card/markdown) (free). Inspect a brief without leaving a list. Avoid nesting buttons in a single clickable surface.
- [metric-card](https://uileap.dev/components/metric-card/markdown) (free). Compare a metric with its previous period. Do not calculate relative growth from zero.
- [empty-state](https://uileap.dev/components/empty-state/markdown) (free). Offer a first action when a collection is empty. Show an error when retrieval failed.
- [metric-ticker](https://uileap.dev/components/metric-ticker/markdown) (pro). Show a small group of frequently updated metrics in a dashboard header. Use a chart for long histories or a single card for an infrequent total.

### Glass

- [glass-menu](https://uileap.dev/components/glass-menu/markdown) (pro). Group related actions on a photo or a colorful canvas. Use a plain dropdown on settings screens or a command palette for deep trees.
- [glass-segmented](https://uileap.dev/components/glass-segmented/markdown) (pro). Change between two to five views of a map or photo collection. Use a plain segmented control on a form.
- [glass-card](https://uileap.dev/components/glass-card/markdown) (pro). Feature one host, destination or product with a short description. Use a list for dense results, or a page for a long profile.
- [glass-tabbar](https://uileap.dev/components/glass-tabbar/markdown) (pro). Keep three to five primary sections and one optional action within reach. Use links for separate pages and a sidebar for longer navigation.

### Gestures

- [hold-to-confirm](https://uileap.dev/components/hold-to-confirm/markdown) (free). Require intent before removing a saved draft. Avoid for frequent actions or as the only way to complete a critical task.
- [swipe-actions](https://uileap.dev/components/swipe-actions/markdown) (free). Offer archive and delete on a short list. Do not hide the only way to perform an essential action.
- [reactions](https://uileap.dev/components/reactions/markdown) (free). Add lightweight feedback to a message. Use a poll when choices must be exclusive.

### Menus

- [dropdown-menu](https://uileap.dev/components/dropdown-menu/markdown) (free). Offer secondary actions for a single file or row. Use a select for a persisted form value.
- [context-menu](https://uileap.dev/components/context-menu/markdown) (free). Offer secondary actions for a file, card or row. Keep links and other interactive controls outside this button. Use a dropdown for a dedicated trigger.
- [user-menu](https://uileap.dev/components/user-menu/markdown) (free). Group account actions behind a recognizable identity. Keep primary navigation outside the account menu.

### Activity

- [timeline](https://uileap.dev/components/timeline/markdown) (free). Read recent events in chronological context. Use a table when events need cross-column comparison.
- [comment-thread](https://uileap.dev/components/comment-thread/markdown) (free). Review threaded feedback with replies, reactions and resolution. Use a simpler layout for a single static message.
- [chat-thread](https://uileap.dev/components/chat-thread/markdown) (free). Read and reply to a team conversation. Keep the message transport in the application.

### Media

- [image-compare](https://uileap.dev/components/image-compare/markdown) (free). Compare two images using a shared frame. Avoid comparing mismatched crops.
- [carousel](https://uileap.dev/components/carousel/markdown) (free). Browse ordered release notes one page at a time. Keep essential warnings outside a carousel.
- [card-stack](https://uileap.dev/components/card-stack/markdown) (free). Review one proposal at a time. Use a table for side-by-side comparisons.
- [media-player](https://uileap.dev/components/blocks/media-player/markdown) (pro). Provide compact transport controls for audio. Only supply tracks that you can distribute.
- [file-upload](https://uileap.dev/components/blocks/file-upload/markdown) (free). Queue uploads with per-file progress, cancellation, validation and retry. Use a simpler layout for a single static message.

### Audio & video

- [voice-orb](https://uileap.dev/components/voice-orb/markdown) (pro). Give a voice conversation a visible state even when the transcript is short. Keep explicit controls for mute and end. Avoid relying on color for status.
- [now-playing](https://uileap.dev/components/now-playing/markdown) (pro). Keep controls available while browsing. The visual clock is silent. Connect playing, currentTime and the callbacks to your own media element for audio.
- [voice-recorder](https://uileap.dev/components/voice-recorder/markdown) (pro). Let people review a take before sharing. For real capture use HTTPS or localhost with microphone permission. Save the returned blob in your own service.

### Project & support

- [release-readiness](https://uileap.dev/components/blocks/release-readiness/markdown) (pro). Review the remaining work before a release. Enforce permissions and release checks on the server.
- [availability-picker](https://uileap.dev/components/blocks/availability-picker/markdown) (pro). Find an open slot shared by attendees. Check availability on the server again when booking.
- [smart-scheduler](https://uileap.dev/components/blocks/smart-scheduler/markdown) (pro). Coordinate a group meeting across several calendars in one step. Use a date picker for a single date or a booking page for public appointments.

### Authentication

- [signup-form](https://uileap.dev/components/blocks/signup-form/markdown) (free). Offer registration and sign-in alternatives on one card. Use a sign-in flow for returning users.
- [otp-input](https://uileap.dev/components/blocks/otp-input/markdown) (free). Collect a numeric one-time code with native autofill. Do not store or log verification codes.
- [multi-step-form](https://uileap.dev/components/blocks/multi-step-form/markdown) (pro). Collect related fields across a sequence of steps. Validate submissions again on the server.
- [sign-in](https://uileap.dev/components/blocks/sign-in/markdown) (free). Demonstrate email-first sign-in with editable addresses, verification and provider choices. Do not use demo codes for real account access.
- [onboarding-illustration](https://uileap.dev/components/blocks/onboarding-illustration/markdown) (pro). Introduce the essentials before opening a workspace. Save completion in the host and reject on failure to allow retry.
- [login-centered](https://uileap.dev/components/blocks/login-centered/markdown) (free). Offer a centered passwordless sign-in demo with code entry and provider choices. Never grant account access based on a client-side code.

### Billing

- [wallet-card](https://uileap.dev/components/blocks/wallet-card/markdown) (pro). Review a balance with its recent activity. Use an authenticated ledger for financial transactions.
- [plan-comparison](https://uileap.dev/components/blocks/plan-comparison/markdown) (free). Compare two plans using the same billing period and feature set. Choose a simpler control when only one static value is needed.
- [usage-pricing](https://uileap.dev/components/blocks/usage-pricing/markdown) (pro). Show customers how a change in demand affects a quote. Recalculate the final amount on a trusted service before checkout.
- [delivery-tracker](https://uileap.dev/components/blocks/delivery-tracker/markdown) (pro). Confirm progress from dispatch to signed delivery. Use trusted carrier events. Only set the Delivered stage on confirmation. Provide a distinct id for each shipment and use a masked calling service.

### Marketing

- [logo-marquee](https://uileap.dev/components/blocks/logo-marquee/markdown) (free). Show familiar integrations or customers on a landing page. Use a searchable list for a complete directory.
- [team-showcase](https://uileap.dev/components/blocks/team-showcase/markdown) (pro). Introduce a group with a gallery or a compact directory. Supply approved profiles and public contact details only.
- [testimonial-stage](https://uileap.dev/components/blocks/testimonial-stage/markdown) (pro). Present verified feedback on a product page. Provide stable ids and licensed portraits. Use a list for long reviews.
- [changelog-feed](https://uileap.dev/components/blocks/changelog-feed/markdown) (free). Browse dated releases by change type, month and version. Use a simpler layout for a single static message.
- [site-header](https://uileap.dev/components/blocks/site-header/markdown) (free). Navigate a responsive site with grouped links and a compact mobile menu. Use a simpler layout for a single static message.
- [site-footer](https://uileap.dev/components/blocks/site-footer/markdown) (free). Close a long page with secondary destinations and release notes. Keep critical checkout steps outside the footer.
- [hero-section](https://uileap.dev/components/blocks/hero-section/markdown) (free). Present a product promise and primary action above a working preview. Use a simpler layout for a single static message.
- [faq-section](https://uileap.dev/components/blocks/faq-section/markdown) (free). Help visitors find short answers without leaving the page. Link to a guide for long procedures.
- [contact-section](https://uileap.dev/components/blocks/contact-section/markdown) (free). Offer visitors a choice of ways to contact support. Use a ticket inbox for managing existing conversations.
- [blog-grid](https://uileap.dev/components/blocks/blog-grid/markdown) (free). Filter a journal and return from a story without losing the current page. Use a simpler layout for a single static message.
- [comparison-table](https://uileap.dev/components/blocks/comparison-table/markdown) (free). Explain plan differences when visitors are weighing alternatives. Use cards for a single offer.
- [stats-band](https://uileap.dev/components/blocks/stats-band/markdown) (free). Place verified performance indicators next to product claims. Use a table for precise comparisons or long series.
- [cta-section](https://uileap.dev/components/blocks/cta-section/markdown) (free). Offer one clear next step at a decision point. Keep critical warnings visible instead of using a dismissible promotion.
- [newsletter-signup](https://uileap.dev/components/blocks/newsletter-signup/markdown) (free). Collect newsletter subscriptions with a preview of the next edition. Choose a simpler control when only one static value is needed.

### App shell

- [command-palette](https://uileap.dev/components/blocks/command-palette/markdown) (free). Find grouped commands by multiple words and run the active result. Choose a simpler control when only one static value is needed.
- [notification-center](https://uileap.dev/components/blocks/notification-center/markdown) (free). Review updates, change read state and clear completed notifications. Choose a simpler control when only one static value is needed.
- [selection-toolbar](https://uileap.dev/components/blocks/selection-toolbar/markdown) (pro). Keep the selection count visible next to relevant actions. Return focus to the list when removing the toolbar.
- [workspace-sidebar](https://uileap.dev/components/blocks/workspace-sidebar/markdown) (pro). Navigate between projects while keeping each workspace separate. Use stable workspace and row ids. Route through onNavigate and persist changes in your application.
- [sidebar-rail](https://uileap.dev/components/blocks/sidebar-rail/markdown) (pro). Give a workspace persistent navigation and a mobile drawer. Supply stable ids and route through onNavigate.
- [docs-sidebar](https://uileap.dev/components/blocks/docs-sidebar/markdown) (pro). Keep a searchable page tree next to the reading pane. Supply a unique id per page, a canonical URL and content for each release. Route changes in the host.
- [page-header](https://uileap.dev/components/blocks/page-header/markdown) (free). Manage a record with several related views in a bounded workspace. Use a simple heading for a short article.
- [empty-states](https://uileap.dev/components/blocks/empty-states/markdown) (free). Demonstrate how a recovery action changes an empty view. For a single static prompt use Empty state.

### AI products

- [ai-composer](https://uileap.dev/components/blocks/ai-composer/markdown) (pro). Start a conversation on a blank workspace or collect a prompt with optional context. Use a plain text field for a fixed form without a reply.
- [ai-chat](https://uileap.dev/components/blocks/ai-chat/markdown) (pro). Let someone follow up on an answer, stop a stream or compare retries. Use AI Answer for a single research result.
- [ai-side-panel](https://uileap.dev/components/blocks/ai-side-panel/markdown) (pro). Review a proposed change beside a brief. Use inline editing for individual words.
- [ai-inline-edit](https://uileap.dev/components/blocks/ai-inline-edit/markdown) (pro). Shorten selected copy without leaving a document. Use a rich text editor for formatted selections.
- [ai-answer](https://uileap.dev/components/blocks/ai-answer/markdown) (pro). Present a question with supporting evidence and let readers inspect sources. Avoid sample citations for real decisions. Verify source relevance on your server.
- [model-picker](https://uileap.dev/components/blocks/model-picker/markdown) (pro). Put a selection beside the prompt or show a cost comparison in settings. Avoid adding a menu when only one model is available.
- [model-arena](https://uileap.dev/components/blocks/model-arena/markdown) (pro). Run a blind comparison with streaming answers and a session leaderboard. Use Model card to compare specifications without generating answers.
- [prompt-studio](https://uileap.dev/components/blocks/prompt-studio/markdown) (pro). Test a prompt before promoting a saved version. Keep private keys and production access checks on the server.
- [document-extract](https://uileap.dev/components/blocks/document-extract/markdown) (pro). Review invoices, shipping emails or other structured records before saving. Use AI answer for free-form responses with citations.
- [ai-insight-card](https://uileap.dev/components/blocks/ai-insight-card/markdown) (pro). Investigate one dashboard metric and trace each contributor to a point in time. Use a full chart for many series or a conversation for open-ended research.
- [ai-feature-launch](https://uileap.dev/components/blocks/ai-feature-launch/markdown) (pro). Show members how a new feature works before they opt in. Use a settings page for ongoing administration or a dialog for a required decision.
- [ai-search-bar](https://uileap.dev/components/blocks/ai-search-bar/markdown) (pro). Combine instant lookup and cited answers in a documentation site, support console or app. Use a chat interface for multi-turn conversations or a conventional search box when answers are unavailable.
- [call-insights](https://uileap.dev/components/blocks/call-insights/markdown) (pro). Review a customer conversation before an account meeting or a coaching session. Use a transcript editor to revise recordings or a table to compare many deals.
- [lead-scoring](https://uileap.dev/components/blocks/lead-scoring/markdown) (pro). Review a short queue of trial signups or demo requests before reaching out. Use a table for bulk edits or a health report for existing customers.

### Settings & teams

- [settings-page](https://uileap.dev/components/blocks/settings-page/markdown) (pro). Keep profile, notification, security and billing preferences together. Validate updates on a trusted server and reject failed saves to keep edits available.

### Developer tools

- [integrations](https://uileap.dev/components/blocks/integrations/markdown) (pro). Offer a searchable directory with a settings drawer for each provider. Keep credentials on the server. Reject failed operations and honor cancellation signals.

### Agents

- [agent-run](https://uileap.dev/components/blocks/agent-run/markdown) (pro). Show the changing state of one task inside a conversation. Use Progress for a single numeric value without individual steps.
- [agent-tasks](https://uileap.dev/components/blocks/agent-tasks/markdown) (pro). Show progress across several background jobs. Do not rely on the browser to keep a worker alive.
- [agent-approvals](https://uileap.dev/components/blocks/agent-approvals/markdown) (pro). Ask for permission before an agent posts content or reads a protected library. Use Agent run to track progress after a decision.
- [agent-routines](https://uileap.dev/components/blocks/agent-routines/markdown) (pro). Manage scheduled summaries and reviews. A browser tab cannot guarantee scheduled delivery.
- [agent-orchestrator](https://uileap.dev/components/blocks/agent-orchestrator/markdown) (pro). Monitor research, compare tool calls and tune concurrency. Use Agent run for one agent without parallel tasks.
- [mcp-servers](https://uileap.dev/components/blocks/mcp-servers/markdown) (pro). Manage tool availability, read permissions and token costs for an agent. For approving a single action use Agent approvals.
- [knowledge-base](https://uileap.dev/components/blocks/knowledge-base/markdown) (pro). Inspect the evidence behind answers and tune search across documents. Use a source card when the user only needs to open a citation.
- [eval-suite](https://uileap.dev/components/blocks/eval-suite/markdown) (pro). Check an assistant before rolling out a new model or prompt. Use a prompt editor to iterate on one example or a run log for a single task.

### Analytics

- [account-health](https://uileap.dev/components/blocks/account-health/markdown) (pro). Prepare for a renewal or check why one customer’s engagement changed. Use a table for a portfolio of customers or a chart for deeper historical analysis.

## Combine controls without duplicating ownership

For a queued generation use agent-plan for proposed steps and agent-tasks for independently retryable jobs. Use progress when only an aggregate completion value exists. For an edit to selected words choose ai-inline-edit. Use ai-side-panel when the person needs the document and conversation simultaneously. A connector-setup grant alone cannot authorize publishing. Bind the destination to a separately confirmed action.

For native sheets inspect the App reference and its platform dependencies. A Web bottom-sheet uses DOM focus and browser events. Reuse only the task model across platforms. Keep Android Back, keyboard insets and the system reduced-motion preference in the native adapter.
