# Choose by task

Use search_components first and compare the top two or three relevant get_component references. Without MCP, start with https://uileap.dev/llms.txt and open the linked Markdown. The tables below are a build-time reference. Confirm current availability and license before installation.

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

- [button](https://uileap.dev/components/button/markdown) (free). Use for a single action such as saving edits or sending a form. Use a link to navigate to another page. Search by primary action.
- [action-button](https://uileap.dev/components/action-button/markdown) (free). Save a draft or submit a short request in place. For uploads with measurable progress, show a progress bar. Search by asynchronous submit.
- [split-button](https://uileap.dev/components/split-button/markdown) (free). Offer a common action with a few alternatives, such as publishing or saving a draft. Use a dropdown menu when no action is the default. Search by secondary actions.
- [button-group](https://uileap.dev/components/button-group/markdown) (free). Place related commands such as Undo and Redo together. Use tabs when selecting an action replaces a content panel. Search by grouped actions.
- [floating-button-group](https://uileap.dev/components/floating-button-group/markdown) (free). Switch tools without leaving the canvas. Keep primary navigation outside the toolbar. Search by floating toolbar.
- [expanding-button-group](https://uileap.dev/components/expanding-button-group/markdown) (free). Reveal a compact action label on demand. Keep destructive actions explicit. Search by expandable actions.
- [copy-button](https://uileap.dev/components/copy-button/markdown) (free). Copy a specific string with immediate feedback. Use a download for files. Search by copy to clipboard.
- [action-swap](https://uileap.dev/components/action-swap/markdown) (free). Keep a related action and its result in the same position. Use a dialog for irreversible changes. Search by replace action.
- [icon-morph](https://uileap.dev/components/icon-morph/markdown) (free). Show the result of a compact button action. Use a visible explanation when an icon alone could be ambiguous. Search by icon transition.
- [confirm-morph](https://uileap.dev/components/confirm-morph/markdown) (free). Confirm a reversible destructive action inline. Use a dialog for complex consequences. Search by confirm action.
- [cart-fly](https://uileap.dev/components/cart-fly/markdown) (pro). Confirm repeated purchases without navigating away from a grid. Avoid decorative movement when adding an item requires a separate form. Search by add to cart.

### Special inputs

- [number-field](https://uileap.dev/components/number-field/markdown) (free). Adjust a bounded quantity in single steps. Use decimal entry for currency. Search by numeric stepper.
- [money-input](https://uileap.dev/components/money-input/markdown) (free). Enter a price with currency-specific precision. Keep payment calculations in minor units. Search by currency amount.
- [phone-input](https://uileap.dev/components/phone-input/markdown) (free). Collect a contact number before verification. Length checks cannot verify ownership or carrier. Search by telephone number.
- [scrub-input](https://uileap.dev/components/scrub-input/markdown) (free). Fine-tune a numeric setting without leaving the canvas. Use a number field for exact counts. Search by drag to adjust.
- [tag-input](https://uileap.dev/components/tag-input/markdown) (free). Turn free text into removable, distinct tags. Use a multi-select for a closed vocabulary. Search by token editor.
- [mention-input](https://uileap.dev/components/mention-input/markdown) (free). Tag people and channels in a text update while storing stable IDs. Choose a simpler control when only one static value is needed. Search by user mentions.
- [shortcut-recorder](https://uileap.dev/components/shortcut-recorder/markdown) (free). Capture a keyboard shortcut in settings. Avoid overriding browser and assistive shortcuts. Search by keyboard bindings.
- [quantity-morph](https://uileap.dev/components/quantity-morph/markdown) (pro). Use in cart lines, product lists or menus with whole units and known stock. Use a number field for typed quantities, fractions or prices. Search by shopping cart quantity.

### Sliders

- [slider](https://uileap.dev/components/slider/markdown) (free). Adjust volume or narrow a budget interval. Provide a numeric field when exact entry is essential. Search by numeric range.
- [elastic-slider](https://uileap.dev/components/elastic-slider/markdown) (free). Adjust a bounded value with direct feedback. Offer numeric input when exact entry is essential. Search by spring slider.
- [range-histogram-slider](https://uileap.dev/components/range-histogram-slider/markdown) (free). Narrow prices while keeping their distribution visible. Use a plain range for sparse data. Search by price distribution.
- [ruler-slider](https://uileap.dev/components/ruler-slider/markdown) (free). Pick a precise height or distance. Use a field for arbitrary precision. Search by measurement scale.
- [window-range](https://uileap.dev/components/window-range/markdown) (pro). Compare trends over precise intervals in a report or dashboard. Use a calendar for dates without a trend series. Search by interval selection.
- [lens-range](https://uileap.dev/components/lens-range/markdown) (pro). Choose a price or salary band using benchmarks as reference points. Use number inputs when users must type an exact amount. Search by precise range.

### Pickers

- [calendar](https://uileap.dev/components/calendar/markdown) (free). Pick a day with the month always in view. Use a range picker for two endpoints. Search by month view.
- [date-picker](https://uileap.dev/components/date-picker/markdown) (free). Set a single deadline from a compact field. Keep a calendar visible for repeated date entry. Search by choose date.
- [date-range-picker](https://uileap.dev/components/date-range-picker/markdown) (free). Select a reporting interval using presets or two dates. Use one date field for a deadline. Search by date interval.
- [time-picker](https://uileap.dev/components/time-picker/markdown) (free). Choose a local time in hours and minutes. Collect the time zone separately for remote meetings. Search by choose time.
- [color-picker](https://uileap.dev/components/color-picker/markdown) (free). Choose a color and inspect its contrast. Use named tokens when only fixed brand colors are allowed. Search by palette picker.
- [emoji-picker](https://uileap.dev/components/emoji-picker/markdown) (pro). Add an emoji to a message, comment, project name or personal status. Use a short row of reaction buttons when only a few fixed choices are available. Search by reaction selector.

### Editors

- [rich-text-editor](https://uileap.dev/components/rich-text-editor/markdown) (free). Edit short release notes and inspect Markdown or HTML beside the draft. Use a document engine for collaborative editing or exact Markdown round trips. Search by formatted text editor.
- [signature-pad](https://uileap.dev/components/signature-pad/markdown) (free). Capture handwritten initials or approve a delivery on a shared screen. Offer a typed alternative when a user cannot draw. Legal identity verification belongs to the signing service. Search by draw signature.
- [file-dropzone](https://uileap.dev/components/file-dropzone/markdown) (free). Choose local files before upload. Keep server-side validation and storage in the application. Search by drag and drop files.
- [avatar-upload](https://uileap.dev/components/avatar-upload/markdown) (pro). Account settings, onboarding and team profiles where each person has one photo. Use a file list for multiple attachments or a full editor for rotation and freeform cropping. Search by profile picture.

### Navigation

- [tabs](https://uileap.dev/components/tabs/markdown) (free). Switch between related views of the same project. Use links for independent destinations with their own URLs. Search by tab navigation.
- [breadcrumb](https://uileap.dev/components/breadcrumb/markdown) (free). Navigate back through a hierarchy. Use tabs for views at the same level. Search by navigation trail.
- [mega-menu-morph](https://uileap.dev/components/mega-menu-morph/markdown) (pro). Offer several related destinations under a small number of top-level sections. Use a plain link when a section has a single destination. Search by site navigation.
- [toc-progress](https://uileap.dev/components/toc-progress/markdown) (pro). Place beside long guides, documentation or a policy with several headings. Use tabs when sections replace each other. Short articles may only need ordinary links. Search by table of contents.

### AI interactions

- [agent-status](https://uileap.dev/components/agent-status/markdown) (pro). Keep a background task visible above a composer or in a header. Use Agent Run for the complete trace or Agent Approvals for a queue. Search by assistant progress.
- [tool-call](https://uileap.dev/components/tool-call/markdown) (pro). Show the tools used in a single assistant turn. Use Agent Run for the entire workflow or Agent Approvals for a queue. Search by function execution.
- [agent-plan](https://uileap.dev/components/agent-plan/markdown) (pro). Let a person confirm steps and pause execution. Do not use client state as an authorization check. Search by task breakdown.
- [agent-timeline](https://uileap.dev/components/agent-timeline/markdown) (pro). Trace a slow multi-agent job across workers. Choose Agent Run for a step list or Tool Call for arguments and results. Search by execution trace.
- [context-window](https://uileap.dev/components/context-window/markdown) (pro). Explain token limits and automatic compaction in a model session. Use a usage meter for billing or a simple quota. Search by token budget.
- [reasoning-block](https://uileap.dev/components/reasoning-block/markdown) (pro). Keep a public activity log above a response. Use a spinner for work without a summary. Search by thinking disclosure.
- [source-cards](https://uileap.dev/components/source-cards/markdown) (pro). Let readers verify a generated answer against the pages that support it. Use a searchable list for large result sets or a single link for one reference. Search by cited references.
- [model-card](https://uileap.dev/components/model-card/markdown) (pro). Help developers estimate spend and choose a model for a workload. Use a model picker to switch a chat session without reviewing prices. Search by model details.
- [ai-workflow](https://uileap.dev/components/ai-workflow/markdown) (pro). Route product feedback, review step outputs and retry failures. Use Agent Timeline for parallel runs or Agent Routines for schedules. Search by workflow diagram.
- [code-suggestion](https://uileap.dev/components/code-suggestion/markdown) (pro). Preview a small patch before saving the file. Choose AI Inline Edit for prose or AI Answer for a read-only response. Search by code review.
- [ghost-text](https://uileap.dev/components/ghost-text/markdown) (pro). Offer short continuations while composing a description, reply or review. Avoid predictions in secrets, verification codes and literal identifiers. Search by inline autocomplete.
- [image-generation](https://uileap.dev/components/image-generation/markdown) (pro). Preview a set of images before choosing one to export. For a single static asset use an image element. Search by generate images.
- [dictation-button](https://uileap.dev/components/dictation-button/markdown) (pro). Add optional voice input to a chat or notes field. Use Voice Orb for an ongoing conversation. Search by speech to text.
- [speech-player](https://uileap.dev/components/speech-player/markdown) (pro). Offer read aloud controls beside a text answer. Use a dedicated media player for music. Search by text to speech.
- [meeting-summary](https://uileap.dev/components/meeting-summary/markdown) (pro). Connect call notes to tasks or a recording. Use captions during a live call. Search by meeting notes.
- [reply-draft](https://uileap.dev/components/reply-draft/markdown) (pro). Offer suggested answers with adjustable tone and length. Use a composer to send the message. Search by suggested response.
- [agent-handoff](https://uileap.dev/components/agent-handoff/markdown) (pro). Explain who is taking over a customer issue, what context was shared and how long a reply may take. Use a regular chat thread when there is no transfer. Search by transfer conversation.
- [pii-redaction](https://uileap.dev/components/pii-redaction/markdown) (pro). Show what information reaches a support assistant. Use AI Composer for a conversation. This demo cannot guarantee detection or compliance. Search by privacy masking.
- [response-feedback](https://uileap.dev/components/response-feedback/markdown) (pro). Collect structured feedback on an individual answer. Use a rating scale when a binary vote is too coarse. Search by rate answer.
- [llm-cost-calculator](https://uileap.dev/components/llm-cost-calculator/markdown) (pro). Compare workloads and inspect the selected model’s cost breakdown. Use Generation Stats for the cost of an actual response. Search by token pricing.
- [provider-keys](https://uileap.dev/components/provider-keys/markdown) (pro). Let customers manage their own connections in workspace settings. Use a model picker for choosing a chat model or a separate dashboard for usage costs. Search by provider credentials.
- [generation-stats](https://uileap.dev/components/generation-stats/markdown) (pro). Show live throughput, latency and token charges for a single model call. Use Context Window for remaining capacity or a chart for historical spend. Search by inference speed.
- [ai-translate](https://uileap.dev/components/ai-translate/markdown) (pro). Offer translations beside the source. Require human review for legally sensitive copy. Search by language translation.
- [tldr-toggle](https://uileap.dev/components/tldr-toggle/markdown) (pro). Let readers check an overview against the original paragraphs. Use a chat for open questions about multiple documents. Search by short summary.
- [connector-setup](https://uileap.dev/components/connector-setup/markdown) (pro). Authorize a workspace integration. Never put OAuth secrets or long-lived tokens in client props. Search by account integration.
- [smart-form-fill](https://uileap.dev/components/smart-form-fill/markdown) (pro). Review signatures and unstructured notes before creating a contact. Avoid automatic extraction for sensitive records without an approved service. Search by autofill fields.
- [enrich-column](https://uileap.dev/components/enrich-column/markdown) (pro). Enrich accounts or classify records with a separate result for each row. Use a data grid for spreadsheet editing or an answer panel for one question about an entire dataset. Search by table enrichment.
- [ticket-router](https://uileap.dev/components/ticket-router/markdown) (pro). Show a live support queue with intent, sentiment, confidence and round robin assignment. Use a table for bulk updates or a searchable helpdesk archive. Search by support triage.
- [ask-your-data](https://uileap.dev/components/ask-your-data/markdown) (pro). Embed an interactive query in an analytics dashboard or data assistant. Use a fixed chart for metrics that do not require a question. Search by natural language analytics.
- [agent-cursor](https://uileap.dev/components/agent-cursor/markdown) (pro). Review suggested edits in a shared document. Use a diff viewer for code or a timeline for an agent run. Search by collaborative cursor.
- [provider-status](https://uileap.dev/components/provider-status/markdown) (pro). Help teams check which AI services are available during an incident. Use a model card for comparing capabilities or a usage meter for budgets. Search by service health.
- [training-run](https://uileap.dev/components/training-run/markdown) (pro). Inspect one running model job, recover a failure and review final metrics. Use a job table to compare many runs or a static chart for an archived report. Search by fine tuning.
- [ai-command](https://uileap.dev/components/ai-command/markdown) (pro). Combine keyboard search with cited answers and follow-up actions in a command palette. Use a simple combobox when choosing from a short list. Search by prompt command.
- [starter-prompts](https://uileap.dev/components/starter-prompts/markdown) (pro). Present example tasks before a first message. Use follow-up actions inside a running chat. Search by conversation starters.
- [ai-mascot](https://uileap.dev/components/ai-mascot/markdown) (pro). Give users a quick read on the assistant beside a voice input or reply. Use a progress bar for a measurable job or a timeline for multiple steps. Search by assistant character.
- [image-reveal](https://uileap.dev/components/image-reveal/markdown) (pro). Preview generated images while they load. Use a simple image for static content. Search by image transition.
- [ai-spark](https://uileap.dev/components/ai-spark/markdown) (pro). Show a short generation state in a composer. Use a progress bar for a measurable task. Search by assistant indicator.
- [pixel-mascot](https://uileap.dev/components/pixel-mascot/markdown) (pro). Place it beside a draft or in an empty composer to make progress easy to notice. Use a timeline when readers need a breakdown of each operation. Search by pixel character.
- [ghost-mascot](https://uileap.dev/components/ghost-mascot/markdown) (pro). Show the current phase of an assistant in a message header or empty view. Use a progress bar for measured work or a log for individual steps. Search by ghost character.
- [cube-mascot](https://uileap.dev/components/cube-mascot/markdown) (pro). Give an assistant a face next to its reply. Use a progress bar for a measurable task. Search by cube character.
- [tone-tuner](https://uileap.dev/components/tone-tuner/markdown) (pro). Preview different writing styles before copying. Use an editor to change individual words. Search by rewrite style.
- [upgrade-prompt](https://uileap.dev/components/upgrade-prompt/markdown) (pro). Offer more capacity at a usage limit and show a reset date for people who defer. Use a comparison table for several plans or a usage meter for passive reporting. Search by paid plan upgrade.
- [referral-card](https://uileap.dev/components/referral-card/markdown) (pro). Show a personal referral program in account settings or billing. Use team management for role-based invitations. Search by invite friends.
- [trial-banner](https://uileap.dev/components/trial-banner/markdown) (pro). Remind a workspace about trial expiry without interrupting its work. Use a usage meter for credits or a dialog for a hard paywall. Search by trial expiration.
- [team-switcher](https://uileap.dev/components/team-switcher/markdown) (pro). Let people move between accounts with separate data and permissions. Use tabs for different views of one account. Search by workspace selector.
- [live-visitors](https://uileap.dev/components/live-visitors/markdown) (pro). Show aggregate activity on a real-time dashboard. Use a time series for historical trends. Search by realtime analytics, top pages, top pages by visits, most visited pages, page views, visitor count, active users, traffic ranking, live traffic, website analytics dashboard, traffic sources.
- [social-proof-toast](https://uileap.dev/components/social-proof-toast/markdown) (pro). Show real, consented activity without interrupting a task. Avoid using simulated events as customer endorsements. Search by recent signups.
- [install-snippet](https://uileap.dev/components/install-snippet/markdown) (pro). Help developers configure an SDK. Avoid embedding production secrets in public examples. Search by installation command.
- [agent-console](https://uileap.dev/components/agent-console/markdown) (pro). Present several calls in chronological order with usage totals and run controls. Use Tool Call for a single operation or Agent Plan to request approval before starting. Search by agent operations.

### Charts

- [line-chart](https://uileap.dev/components/line-chart/markdown) (free). Compare time series with a toggleable legend and keyboard scrubbing. Choose a simpler control when only one static value is needed. Search by time series, traffic trend, traffic over time, analytics dashboard, historical trends.
- [bar-chart](https://uileap.dev/components/bar-chart/markdown) (free). Compare discrete totals over a short period. Use a line for a continuous trend. Search by category comparison, top pages, page popularity, category ranking.
- [donut-chart](https://uileap.dev/components/donut-chart/markdown) (free). Compare a small number of shares in a total. Use bars for close values or many categories. Search by share of total.
- [streamgraph](https://uileap.dev/components/streamgraph/markdown) (free). Explore changes in the mix of weekly demand. Use aligned line charts for precise comparisons between series. Search by stacked trends.
- [brush-chart](https://uileap.dev/components/brush-chart/markdown) (free). Focus on a date window inside a longer series. Use a date picker for exact typed dates. Search by zoom timeline.
- [waffle-chart](https://uileap.dev/components/waffle-chart/markdown) (free). Compare four to eight parts of one total. Use bars for precise differences or negative values. Search by percentage grid.
- [slope-chart](https://uileap.dev/components/slope-chart/markdown) (free). Track the same items before and after an event. Use a line chart for a longer time series. Search by before and after.
- [sparkline](https://uileap.dev/components/sparkline/markdown) (free). Show the shape of a short numeric series. Use a labeled chart when units or exact comparisons matter. Search by inline trend.
- [gauge](https://uileap.dev/components/gauge/markdown) (free). Compare usage with a fixed capacity. Use a time series for historical change. Search by progress dial.
- [activity-heatmap](https://uileap.dev/components/activity-heatmap/markdown) (free). Find streaks and gaps across weeks of activity. Select a day to inspect its details. Use a bar chart for precise comparisons or a calendar to pick a booking date. Search by contribution calendar, daily activity.
- [animated-counter](https://uileap.dev/components/animated-counter/markdown) (free). Show changing response counts, balances or other standalone totals. Use plain formatted text in dense tables or when comparing many values. Search by rolling number, count up, odometer.
- [ridgeline](https://uileap.dev/components/ridgeline/markdown) (free). Compare measurements by month, cohort or region. Use individual points for tiny samples. A smoothed density cannot show exact frequencies. Search by distribution curves.
- [treemap](https://uileap.dev/components/treemap/markdown) (free). Compare regions, then inspect a country and its plans. Use a table when small differences need exact comparison. Search by hierarchy visualization.
- [split-bar](https://uileap.dev/components/split-bar/markdown) (pro). Compare traffic, storage or spending across a handful of categories. Use a time series for trends or a table when many precise comparisons matter. Search by proportional breakdown.

### Concepts

- [data-flow](https://uileap.dev/components/data-flow/markdown) (pro). Explain how events reach different consumers. Avoid treating the animated count as live monitoring data. Search by data pipeline.
- [payment-flow](https://uileap.dev/components/payment-flow/markdown) (pro). Explain a processor fee and the difference between approval and payout. Avoid using the illustration to initiate or confirm an actual payment. Search by transaction diagram.
- [dns-resolution](https://uileap.dev/components/dns-resolution/markdown) (pro). Explain why a cached lookup returns faster. Avoid presenting the example as a live DNS lookup. Search by domain lookup.
- [model-training](https://uileap.dev/components/model-training/markdown) (pro). Explain how updates change loss over a training run. Do not present the sample accuracy as benchmark data. Search by learning process.
- [observability-trace](https://uileap.dev/components/observability-trace/markdown) (pro). Compare nested service calls within one request. Do not send unfiltered production traces or access tokens to a demo. Search by request trace.
- [multi-region-failover](https://uileap.dev/components/multi-region-failover/markdown) (pro). Explain how a healthy region absorbs the other region’s requests. Do not use this sample to route live traffic. Search by disaster recovery.
- [vector-search](https://uileap.dev/components/vector-search/markdown) (pro). Demonstrate indexing and ranking with a small set of related articles. Keep production retrieval and embeddings in a separate search service. Search by embedding similarity.
- [branch-graph](https://uileap.dev/components/branch-graph/markdown) (pro). Inspect which parents and commits each strategy preserves. Do not use the preview to change a repository. Search by commit history.
- [agent-loop](https://uileap.dev/components/agent-loop/markdown) (pro). Show how a tool response can trigger another iteration. Keep tool execution in your own service. Search by agent iteration.
- [mixture-of-experts](https://uileap.dev/components/mixture-of-experts/markdown) (pro). Explain how top-k routing limits active parameters. The weights illustrate routing and do not measure model behavior. Search by expert routing.
- [speculative-decoding](https://uileap.dev/components/speculative-decoding/markdown) (pro). Compare drafting and checking against target-only decoding. Treat the timing as illustrative. Search by draft tokens.
- [prompt-cache](https://uileap.dev/components/prompt-cache/markdown) (pro). Explain prefix matching, cache writes, reads and expiry in AI onboarding or pricing documentation. Use measured provider usage for billing or a live monitoring dashboard. Search by cached tokens.
- [reasoning-tree](https://uileap.dev/components/reasoning-tree/markdown) (pro). Show why a wider beam can reveal a better answer. Avoid interpreting the scores as live predictions. Search by branching thoughts.

### Loading

- [stretch-refresh](https://uileap.dev/components/stretch-refresh/markdown) (pro). Refresh a short activity stream in place. Use pagination for large lists. Search by pull to refresh.
- [feedback-morph](https://uileap.dev/components/feedback-morph/markdown) (pro). Ask for feedback after a task while the experience is fresh. Use a dedicated page for long surveys or support requests. Search by send feedback.
- [morph-loader](https://uileap.dev/components/morph-loader/markdown) (pro). Show the result of a short save, upload or publish action in the space reserved for progress. Use a progress bar when the fraction completed is known. Search by loading indicator.
- [skeleton-morph](https://uileap.dev/components/skeleton-morph/markdown) (pro). Load a short card with predictable dimensions. Use plain placeholders in very long lists. Search by loading placeholder.
- [celebrate-button](https://uileap.dev/components/celebrate-button/markdown) (pro). Publish a site or finish a milestone. Avoid repeated routine saves. Search by success celebration.
- [shatter-button](https://uileap.dev/components/shatter-button/markdown) (pro). Let people reverse a single removal in a short list. Use a dialog when deletion is permanent or affects several records. Search by destructive effect.
- [black-hole](https://uileap.dev/components/black-hole/markdown) (pro). Give a batch archive action a visible destination and offer undo. Avoid decorative delays in frequent editing flows. Search by gravity animation.
- [slide-to-confirm](https://uileap.dev/components/slide-to-confirm/markdown) (pro). Use when an accidental tap could place an order or move funds. For everyday actions use a button. Always offer an accessible way to complete the same action without dragging. Search by swipe confirmation.
- [charge-session](https://uileap.dev/components/charge-session/markdown) (pro). Explore a simulated charging session for one device. Use telemetry for live control or billing. Search by charging progress.
- [arming-switch](https://uileap.dev/components/arming-switch/markdown) (pro). Choose when the user needs a deliberate pause before a release or a critical update. Use a switch for a reversible preference. Use a dialog if the user must type an identifier. Search by safety toggle.
- [padlock-toggle](https://uileap.dev/components/padlock-toggle/markdown) (pro). Use for a single prominent privacy setting in a project header or a share dialog. Prefer a standard switch for settings lists or a radio group for three or more permissions. Search by lock state.
- [dot-matrix-loader](https://uileap.dev/components/dot-matrix-loader/markdown) (pro). Represent a background transfer with an unknown or known size. Avoid tiny inline indicators below 24 px. Search by pixel loader.

### Data

- [beeswarm](https://uileap.dev/components/beeswarm/markdown) (pro). Compare groups of individual observations across several measures. Use a histogram for very large sets or a table for precise reading. Search by point distribution.
- [sunburst](https://uileap.dev/components/sunburst/markdown) (pro). Inspect how each team contributes to a monthly bill. Use a table to compare many exact values. Search by radial hierarchy.
- [sankey-flow](https://uileap.dev/components/sankey-flow/markdown) (pro). Trace which signup channels contribute to retained accounts. Use a bar chart for independent counts or a linear funnel. Search by flow visualization.
- [funnel-chart](https://uileap.dev/components/funnel-chart/markdown) (pro). Compare a sequence of steps with one starting population. Use a flow diagram when visitors can take multiple routes. Search by conversion stages, conversion funnel.
- [radar-chart](https://uileap.dev/components/radar-chart/markdown) (pro). Show strengths and gaps across related scores where higher is always better. Use a bar chart for exact rankings or a table for many profiles. Search by spider chart.
- [realtime-stream](https://uileap.dev/components/realtime-stream/markdown) (pro). Watch latency while a service runs. Use a line chart for historical reports. Search by streaming data.
- [race-bar-chart](https://uileap.dev/components/race-bar-chart/markdown) (pro). Compare product sales across months. Use a line chart for exact trend comparisons. Search by ranking over time, leaderboard, traffic ranking, ranked list, animated ranking, bar chart race, top performers.
- [chord-diagram](https://uileap.dev/components/chord-diagram/markdown) (pro). Inspect exchanges such as ticket handoffs and transfers. Use a Sankey diagram for sequential steps. Search by relationships matrix.
- [data-grid](https://uileap.dev/components/data-grid/markdown) (pro). Review and update large sets of records. Provide stable row ids. Validate changes before persisting them. Search by spreadsheet, editable table.
- [focus-timer](https://uileap.dev/components/focus-timer/markdown) (free). Track a focus or break session with a draggable minute dial. Choose a simpler display when no user interaction is needed. Search by pomodoro, countdown, productivity, duration.
- [storage-cleanup](https://uileap.dev/components/storage-cleanup/markdown) (free). Preview storage savings by category and undo the simulated cleanup. Choose a simpler display when no user interaction is needed. Search by disk, space, cleanup, files, undo.
- [split-the-bill](https://uileap.dev/components/split-the-bill/markdown) (free). Split a restaurant bill including tips and allocate every remaining cent. Choose a simpler display when no user interaction is needed. Search by tip, calculator, dinner, money, equal, shares.

### Text

- [input](https://uileap.dev/components/input/markdown) (free). Collect a name, address or short identifier. Use a textarea for paragraphs. Search by text field.
- [textarea](https://uileap.dev/components/textarea/markdown) (free). Write review notes and comments with line breaks. Use a rich text editor for formatted content. Search by multiline text.
- [password-field](https://uileap.dev/components/password-field/markdown) (free). Check a password before submitting a form. Never log or persist the entered password. Search by password entry.
- [password-strength](https://uileap.dev/components/password-strength/markdown) (free). Show which password requirements are met as users type. Do not treat this checklist as a security estimate. Search by credential quality.
- [search-field](https://uileap.dev/components/search-field/markdown) (free). Filter a local list while typing. Guard remote results against stale responses. Search by search input, filter results, filter rows.
- [expanding-search](https://uileap.dev/components/expanding-search/markdown) (free). Find a project without a permanent search field. Use a full search page for complex queries. Search by compact search.
- [inline-edit](https://uileap.dev/components/inline-edit/markdown) (free). Rename an item without leaving its context. Use a full form for dependent fields. Search by editable label.
- [form-field](https://uileap.dev/components/form-field/markdown) (free). Pair a text field with a persistent label and inline error. Avoid relying on color for validation. Search by form validation.
- [copy-review](https://uileap.dev/components/copy-review/markdown) (free). Review suggested rewrites one by one and undo individual decisions. Choose a simpler display when no user interaction is needed. Search by editorial, text, approvals, accept, changes.

### Toggles

- [radio-cards](https://uileap.dev/components/radio-cards/markdown) (free). Compare mutually exclusive choices with supporting details. Use checkboxes when several choices may apply. Search by single choice cards.
- [billing-toggle](https://uileap.dev/components/billing-toggle/markdown) (free). Compare prices across billing periods. Keep plan selection separate from payment confirmation. Search by monthly yearly.
- [checkbox](https://uileap.dev/components/checkbox/markdown) (free). Select independent options or control a list with Select all. Use radio buttons for mutually exclusive choices. Search by boolean selection.
- [radio-group](https://uileap.dev/components/radio-group/markdown) (free). Compare a handful of exclusive choices. Use checkboxes for independent settings. Search by exclusive options.
- [switch](https://uileap.dev/components/switch/markdown) (free). Turn a persistent preference on or off. Use a checkbox for choices applied together on submit. Search by toggle setting.
- [segmented-control](https://uileap.dev/components/segmented-control/markdown) (free). Switch between related views in place. Use navigation links for separate routes. Search by period filter, date range switcher, period selector.
- [rating](https://uileap.dev/components/rating/markdown) (free). Collect one score on a five-point scale. Use free text when the reason matters. Search by star score.
- [toggle-group](https://uileap.dev/components/toggle-group/markdown) (free). Combine independent formatting controls. Use a radio group for mutually exclusive choices. Search by toolbar selection.

### Overlays

- [dialog](https://uileap.dev/components/dialog/markdown) (free). Ask for a decision before changing the workspace. Use inline feedback for routine status updates. Search by modal window, confirm a destructive action, delete confirmation.
- [drawer](https://uileap.dev/components/drawer/markdown) (free). Review project details beside the current page. Use a full page for a long workflow. Search by slide out panel.
- [bottom-sheet](https://uileap.dev/components/bottom-sheet/markdown) (free). Reveal trip details without leaving the current page. Use a full route for long multi-step forms. Search by mobile tray.
- [popover](https://uileap.dev/components/popover/markdown) (free). Explain a status or offer a small contextual action. Use Dialog for blocking decisions. Search by floating content.
- [hover-card](https://uileap.dev/components/hover-card/markdown) (free). Show additional context for a person or a link without moving focus. Use a popover for controls or a tooltip for one short label. Search by preview on hover.
- [tooltip](https://uileap.dev/components/tooltip/markdown) (free). Clarify an icon or show a shortcut. Put essential instructions inline. Interactive content belongs in a popover. Search by help hint.
- [share-access](https://uileap.dev/components/share-access/markdown) (pro). Edit individual roles and control who can use a link. Use a small copy action for public URLs. Search by collaboration permissions.
- [confirm-popover](https://uileap.dev/components/confirm-popover/markdown) (pro). Before deleting a resource or revoking access near the affected item. For reversible changes, offer undo instead. Search by inline confirmation.

### Identity

- [pagination](https://uileap.dev/components/pagination/markdown) (free). Browse one page of results at a time. Prefer direct scrolling for short lists. Search by page navigation.
- [avatar](https://uileap.dev/components/avatar/markdown) (free). Show initials and presence when a profile image is unavailable. Do not rely on a status dot alone. Search by profile image.
- [avatar-group](https://uileap.dev/components/avatar-group/markdown) (free). Show who shares a document in limited space. Use a list when all members need equal visibility. Search by team avatars.
- [badge](https://uileap.dev/components/badge/markdown) (free). Distinguish a published item from a draft. Use a control for an action. Search by status label.
- [presence-stack](https://uileap.dev/components/presence-stack/markdown) (pro). For a document, call or board with a live roster keyed by person ID. For static contributors use a simple avatar group. Search by online members.
- [kbd](https://uileap.dev/components/kbd/markdown) (free). Display a shortcut next to its command. Displaying keys does not register a global shortcut. Search by keyboard shortcut.
- [status-dot](https://uileap.dev/components/status-dot/markdown) (free). Display presence with a text label and distinct shape. Avoid using presence to imply a guaranteed reply. Search by availability indicator.

### Tables

- [sortable-data-table](https://uileap.dev/components/sortable-data-table/markdown) (free). Sort and select records without losing row identity when the order changes. Choose a simpler control when only one static value is needed. Search by sort rows, data table, ranked list, top pages, visitor breakdown.
- [tree-table](https://uileap.dev/components/tree-table/markdown) (free). Explore resource costs in a tree with sibling sorting and leaf totals. Choose a simpler control when only one static value is needed. Search by hierarchical table.
- [tree-view](https://uileap.dev/components/tree-view/markdown) (free). Navigate nested files or categories where each row has one parent. Use an accordion to reveal prose or a tree table for sortable columns. Search by folder navigation.
- [reorderable-list](https://uileap.dev/components/reorderable-list/markdown) (free). Give people control over the order of their tasks or files. Use a sortable table for data ordered by a column. This list is not virtualized. Search by drag to reorder, ranked list, sortable list, drag and drop list.
- [filter-toolbar](https://uileap.dev/components/filter-toolbar/markdown) (free). Search a list and remove active filters. Use a filter panel for complex conditions. Search by filter data, search and filter, table controls.
- [code-block](https://uileap.dev/components/code-block/markdown) (free). Read and copy a formatted code sample. Use an editor for changing source code. Search by syntax highlighting.
- [json-viewer](https://uileap.dev/components/json-viewer/markdown) (free). Inspect API responses and webhook payloads. Use a table for flat records. Search by structured object viewer.

### Motion navigation

- [share-sheet](https://uileap.dev/components/share-sheet/markdown) (pro). Choose access and recipients in a compact panel. Use a permissions editor to revoke individual access. Search by share links.
- [action-morph](https://uileap.dev/components/action-morph/markdown) (pro). Offer a few common creation actions at a fixed corner. Use a full dialog for multi-step forms. Search by action transition.
- [morph-nav](https://uileap.dev/components/morph-nav/markdown) (pro). Group a focused set of destinations in a shared header. Use persistent navigation if people need to compare multiple categories. Search by navigation change.
- [dock](https://uileap.dev/components/dock/markdown) (pro). Switch between editing tools on a board or annotation canvas. Use navigation tabs to change sections, or a single button for an immediate command. Search by application launcher.
- [liquid-tab-bar](https://uileap.dev/components/liquid-tab-bar/markdown) (pro). Move between a few related views without losing context. Use links for navigation to different pages. Search by bottom navigation.
- [orbit-menu](https://uileap.dev/components/orbit-menu/markdown) (pro). Place three to six quick actions beside a photo, note or selected item. Use a dropdown for long labels or more than six options. Search by radial menu.
- [gooey-menu](https://uileap.dev/components/gooey-menu/markdown) (pro). Keep quick capture actions near a notebook, canvas or project board. Use a regular menu for long lists or actions needing extra context. Search by expanding menu.

### Containers

- [sheet-stack](https://uileap.dev/components/sheet-stack/markdown) (pro). Edit a profile, drill into account preferences or choose a project inside a workspace. Use a dialog for one step or dedicated routes for long flows with deep links. Search by nested panels.
- [wallet-stack](https://uileap.dev/components/wallet-stack/markdown) (pro). Let people inspect a small set of accounts without losing their place. Use a list or table to compare many balances at once. Search by stacked passes.
- [control-center](https://uileap.dev/components/control-center/markdown) (pro). Offer frequently used workspace preferences without leaving the current task. Use a settings page for large forms or changes requiring approval. Search by quick settings.
- [holo-card](https://uileap.dev/components/holo-card/markdown) (pro). Give one pass, award or badge a second side. Keep critical account actions outside the card. Search by holographic effect.
- [card-to-article](https://uileap.dev/components/card-to-article/markdown) (pro). Present a small journal, release notes or case studies with cover art. Link to a separate page for long articles that need a shareable address. Search by article expansion.
- [card-mirror-form](https://uileap.dev/components/card-mirror-form/markdown) (pro). Preview a payment method and check its details before confirming. Use hosted fields when the payment provider must collect all card data. Search by payment card form.
- [link-unfurl](https://uileap.dev/components/link-unfurl/markdown) (pro). Let people check a destination before sharing a message. Do not fetch untrusted URLs directly from a private network. Search by link preview.

### Gallery

- [product-gallery](https://uileap.dev/components/product-gallery/markdown) (pro). Show shoppers how the product changes across different finishes and sizes. Use a carousel for a collection without variants or purchase options. Search by product photos.
- [lightbox-gallery](https://uileap.dev/components/lightbox-gallery/markdown) (pro). Present a collection of portraits and landscapes in their original proportions. For one row of slides with no full-screen view, use Carousel. Search by full screen photos.
- [photo-grid](https://uileap.dev/components/photo-grid/markdown) (pro). Display a personal library with favorites and a filmstrip. For a single image, use a figure with a caption. Search by image gallery.
- [cover-flow](https://uileap.dev/components/cover-flow/markdown) (pro). Let people browse a short collection of albums, places or artwork. Use a grid when people need to compare many images at once. Search by album browser.
- [folder-stack](https://uileap.dev/components/folder-stack/markdown) (pro). Preview a small set of photos, project assets or message attachments. Use a grid for large collections or a list when filenames matter more than thumbnails. Search by file folders.
- [infinite-moodboard](https://uileap.dev/components/infinite-moodboard/markdown) (pro). Arrange visual references on a pannable wall. Supply meaningful alt text. Use a list for sequential reading. Search by infinite canvas.
- [gradient-mesh](https://uileap.dev/components/gradient-mesh/markdown) (pro). Create a theme background, wallpaper or hero. Use a static background for dense data screens. Search by color background.

### Notifications

- [alert](https://uileap.dev/components/alert/markdown) (free). Keep a warning visible near the affected content until the user resolves it. Use a toast for brief feedback or a dialog for decisions that block the task. Search by inline notification.
- [toast](https://uileap.dev/components/toast/markdown) (free). Confirm a noncritical background action. Keep blocking errors visible next to the relevant control. Search by temporary message.
- [toast-stack](https://uileap.dev/components/toast-stack/markdown) (free). Show results with undo or retry actions. Use persistent alerts when users must respond. Search by notification stack.
- [announcement-bar](https://uileap.dev/components/announcement-bar/markdown) (free). Share releases or limited-time events above a page. Keep critical errors and required decisions in the relevant workflow. Search by site notice.
- [cookie-consent](https://uileap.dev/components/cookie-consent/markdown) (free). Offer equal choices before loading optional tracking. The panel cannot enforce your script policy by itself. Search by privacy preferences.
- [undo-toast](https://uileap.dev/components/undo-toast/markdown) (pro). Inbox triage, moving files to trash or clearing reminders. Use a confirmation step for irreversible operations. Search by reverse action.

### Progress

- [progress](https://uileap.dev/components/progress/markdown) (free). Report completed work when the total is known. Use a spinner for an unknown total. Search by completion bar.
- [skeleton](https://uileap.dev/components/skeleton/markdown) (free). Replace a short content preview during loading. Use a progress bar when completion is measurable. Search by loading placeholder.
- [stepper](https://uileap.dev/components/stepper/markdown) (free). Navigate a short ordered workflow. Use tabs for unordered sections. Search by ordered steps.
- [countdown](https://uileap.dev/components/countdown/markdown) (free). Count down to a scheduled event. Use a progress bar for unpredictable work. Search by time remaining.
- [usage-meter](https://uileap.dev/components/usage-meter/markdown) (free). Compare consumption with a fixed allowance. Use progress for a task that ends at completion. Search by storage quota, plan limits, storage usage, quota remaining.
- [onboarding-checklist](https://uileap.dev/components/onboarding-checklist/markdown) (free). Track several reversible setup tasks. Use a stepper for a strict sequence. Search by setup tasks.

### Playful

- [sticker-peel](https://uileap.dev/components/sticker-peel/markdown) (pro). Let people personalize a cover or arrange tokens. Use standard controls for precise layouts. Search by peel effect.
- [ticket-tear](https://uileap.dev/components/ticket-tear/markdown) (pro). Let someone redeem an event pass, boarding card or coupon. Use an explicit confirmation dialog for destructive changes. For display only, use a card. Search by ticket interaction.
- [page-curl](https://uileap.dev/components/page-curl/markdown) (pro). Let readers explore a short visual story or lookbook. Use a document reader for long-form or searchable content. Search by magazine turn.
- [orbit-logos](https://uileap.dev/components/orbit-logos/markdown) (pro). Show integrations grouped by category. Use a searchable list for a large directory. Search by brand orbit.
- [prize-wheel](https://uileap.dev/components/prize-wheel/markdown) (pro). Offer a promotional draw with a confirmed prize. Avoid client-side decisions for monetary rewards. Search by random prize.
- [spoiler-dust](https://uileap.dev/components/spoiler-dust/markdown) (pro). Let readers opt into spoilers in a conversation or review. Sensitive information must stay on the server. Hidden content is present in the page. Search by hidden content.

### Cursors

- [dot-grid](https://uileap.dev/components/dot-grid/markdown) (pro). Add a quiet interactive background to a short section. Use a static surface behind dense data or extended reading. Search by interactive dots.
- [image-trail](https://uileap.dev/components/image-trail/markdown) (pro). Introduce a collection with a short interactive sweep. Keep essential images in an accessible gallery outside the effect. Search by pointer image effect.
- [gravity-well](https://uileap.dev/components/gravity-well/markdown) (pro). Explore a photo collection or a team board. Keep dense text and forms still. Search by attraction effect.
- [ink-fluid](https://uileap.dev/components/ink-fluid/markdown) (pro). Add a quiet interactive backdrop to a landing page. Avoid multiple simulations on dense dashboards. Search by fluid background.
- [gesture-onboarding](https://uileap.dev/components/gesture-onboarding/markdown) (pro). Teach unfamiliar touch controls on first use. Use a checklist for a series of real setup tasks. Search by gesture tutorial.
- [cursor-trail-draw](https://uileap.dev/components/cursor-trail-draw/markdown) (pro). Draw a quick diagram during a walkthrough. Use a document editor for layers and persistent selections. Search by pointer drawing.

### Selection

- [select](https://uileap.dev/components/select/markdown) (free). Pick one team or a status from a fixed list. Use Combobox for typed filtering. Search by option picker.
- [combobox](https://uileap.dev/components/combobox/markdown) (free). Find an owner by typing part of a name. Use Input when arbitrary text is valid. Search by searchable select.
- [multi-select](https://uileap.dev/components/multi-select/markdown) (free). Choose several items from a searchable list. Use a single select when only one answer is valid. Search by multiple options.
- [morph-select](https://uileap.dev/components/morph-select/markdown) (free). Edit issue properties or assign a teammate. Use a combobox when free text is allowed. Search by dropdown transition.
- [chip-group](https://uileap.dev/components/chip-group/markdown) (free). Combine related filters in a small space. Use a searchable picker for a long list. Search by filter pills.

### Disclosure

- [scroll-area](https://uileap.dev/components/scroll-area/markdown) (free). Constrain a long list within an inspector. Avoid trapping nested scrolling regions. Search by scroll container.
- [accordion](https://uileap.dev/components/accordion/markdown) (free). Reveal optional answers one at a time. Keep required instructions and error messages visible. Search by collapsible sections.
- [expandable-card](https://uileap.dev/components/expandable-card/markdown) (free). Reveal secondary detail inside a summary. Keep required fields visible. Search by card details.
- [resizable-panels](https://uileap.dev/components/resizable-panels/markdown) (free). Adjust an editor or mail layout. Use tabs when one pane at a time is enough. Search by split panes.
- [expandable-text](https://uileap.dev/components/expandable-text/markdown) (free). Preview a long passage in limited space. Never truncate a required warning. Search by read more.

### Typography

- [text-reveal](https://uileap.dev/components/text-reveal/markdown) (free). Introduce a heading when a new section appears. Keep paragraphs of essential instructions static. Search by text entrance.
- [in-view-title](https://uileap.dev/components/in-view-title/markdown) (free). Introduce a new section without moving the surrounding layout. Keep persistent navigation and live status labels steady. Search by scroll reveal.
- [text-morph](https://uileap.dev/components/text-morph/markdown) (free). Show a short operation changing from pending to complete. Use a regular paragraph for long or wrapping copy. Search by word transition.
- [text-shimmer](https://uileap.dev/components/text-shimmer/markdown) (free). Show an indeterminate task in progress. Use a progress bar for a known percentage. Search by loading text.
- [wave-text](https://uileap.dev/components/wave-text/markdown) (free). Add a small acknowledgment to a title or confirmation. Keep paragraphs and critical instructions still. Search by animated letters.

### Data interactions

- [booking-pill](https://uileap.dev/components/booking-pill/markdown) (pro). Offer a short table or appointment booking flow on a venue page. Use a full form when you need payment details, identity checks or extensive contact information. Search by reservation action.
- [activity-rings](https://uileap.dev/components/activity-rings/markdown) (pro). Compare several personal goals across a week. Use a meter for a single quota or a heatmap for a year. Search by fitness progress.
- [time-dial](https://uileap.dev/components/time-dial/markdown) (pro). Schedule a call with teammates who may already be on the following day. For recurring meetings across daylight saving changes, resolve each date in a time zone database first. Search by clock input.
- [date-reel](https://uileap.dev/components/date-reel/markdown) (pro). Pick a date, time or both without opening a calendar. Use a calendar for comparing multiple weeks. Search by date selector.
- [server-rack](https://uileap.dev/components/server-rack/markdown) (pro). Show a small physical fleet and inspect individual failures. Use a table for hundreds of hosts. Search by infrastructure display.

### Text effects

- [keycap-keyboard](https://uileap.dev/components/keycap-keyboard/markdown) (pro). Demonstrate typing and keyboard shortcuts in onboarding or a product preview. Use native text fields for forms and private input. Keep the platform keyboard available. Search by keyboard simulation.
- [slot-text](https://uileap.dev/components/slot-text/markdown) (free). Animate a revenue figure or a short milestone. Avoid frequent motion for rapidly streaming data. Search by rolling text.
- [sand-text](https://uileap.dev/components/sand-text/markdown) (pro). Highlight a short headline or changing word. Use plain text for paragraphs and essential instructions. Search by particle typography.
- [code-magic-move](https://uileap.dev/components/code-magic-move/markdown) (pro). Explain a small refactor in a guide or release note. Use a diff viewer for reviewing long files. Search by code transition.
- [typewriter-terminal](https://uileap.dev/components/typewriter-terminal/markdown) (pro). Walk developers through an installation or demonstrate a command-line workflow. Use a static code block for one command. This display cannot execute a shell or accept input. Search by command animation.

### Themes

- [theme-switch](https://uileap.dev/components/theme-switch/markdown) (free). Provide a direct two-state appearance control. Use a menu for system, light and dark preferences. Search by dark mode.

### Cards

- [card](https://uileap.dev/components/card/markdown) (free). Inspect a brief without leaving a list. Avoid nesting buttons in a single clickable surface. Search by content container.
- [metric-card](https://uileap.dev/components/metric-card/markdown) (free). Compare a metric with its previous period. Do not calculate relative growth from zero. Search by dashboard metric, kpi card, stat tile, summary metric, website analytics dashboard, visitor count.
- [empty-state](https://uileap.dev/components/empty-state/markdown) (free). Offer a first action when a collection is empty. Show an error when retrieval failed. Search by no results.
- [metric-ticker](https://uileap.dev/components/metric-ticker/markdown) (pro). Show a small group of frequently updated metrics in a dashboard header. Use a chart for long histories or a single card for an infrequent total. Search by stats ticker.

### Glass

- [glass-menu](https://uileap.dev/components/glass-menu/markdown) (pro). Group related actions on a photo or a colorful canvas. Use a plain dropdown on settings screens or a command palette for deep trees. Search by translucent menu.
- [glass-segmented](https://uileap.dev/components/glass-segmented/markdown) (pro). Change between two to five views of a map or photo collection. Use a plain segmented control on a form. Search by glass switcher.
- [glass-card](https://uileap.dev/components/glass-card/markdown) (pro). Feature one host, destination or product with a short description. Use a list for dense results, or a page for a long profile. Search by translucent panel.
- [glass-tabbar](https://uileap.dev/components/glass-tabbar/markdown) (pro). Keep three to five primary sections and one optional action within reach. Use links for separate pages and a sidebar for longer navigation. Search by glass navigation.

### Gestures

- [hold-to-confirm](https://uileap.dev/components/hold-to-confirm/markdown) (free). Require intent before removing a saved draft. Avoid for frequent actions or as the only way to complete a critical task. Search by long press confirmation.
- [swipe-actions](https://uileap.dev/components/swipe-actions/markdown) (free). Offer archive and delete on a short list. Do not hide the only way to perform an essential action. Search by row gestures.
- [reactions](https://uileap.dev/components/reactions/markdown) (free). Add lightweight feedback to a message. Use a poll when choices must be exclusive. Search by emoji reactions.

### Menus

- [dropdown-menu](https://uileap.dev/components/dropdown-menu/markdown) (free). Offer secondary actions for a single file or row. Use a select for a persisted form value. Search by action menu.
- [context-menu](https://uileap.dev/components/context-menu/markdown) (free). Offer secondary actions for a file, card or row. Keep links and other interactive controls outside this button. Use a dropdown for a dedicated trigger. Search by right click.
- [user-menu](https://uileap.dev/components/user-menu/markdown) (free). Group account actions behind a recognizable identity. Keep primary navigation outside the account menu. Search by account dropdown.

### Activity

- [timeline](https://uileap.dev/components/timeline/markdown) (free). Read recent events in chronological context. Use a table when events need cross-column comparison. Search by event history.
- [comment-thread](https://uileap.dev/components/comment-thread/markdown) (free). Review threaded feedback with replies, reactions and resolution. Use a simpler layout for a single static message. Search by discussion replies.
- [chat-thread](https://uileap.dev/components/chat-thread/markdown) (free). Read and reply to a team conversation. Keep the message transport in the application. Search by conversation messages.

### Media

- [image-compare](https://uileap.dev/components/image-compare/markdown) (free). Compare two images using a shared frame. Avoid comparing mismatched crops. Search by before after photos.
- [carousel](https://uileap.dev/components/carousel/markdown) (free). Browse ordered release notes one page at a time. Keep essential warnings outside a carousel. Search by slider gallery.
- [card-stack](https://uileap.dev/components/card-stack/markdown) (free). Review one proposal at a time. Use a table for side-by-side comparisons. Search by stacked cards.
- [media-player](https://uileap.dev/components/blocks/media-player/markdown) (pro). Provide compact transport controls for audio. Only supply tracks that you can distribute. Search by video controls.
- [file-upload](https://uileap.dev/components/blocks/file-upload/markdown) (free). Queue uploads with per-file progress, cancellation, validation and retry. Use a simpler layout for a single static message. Search by file transfer.
- [activity-terrain](https://uileap.dev/components/blocks/activity-terrain/markdown) (pro). Find peak load and compare errors, deployments and visits at the same hour. Use a line chart to show trends over several months. Search by activity heatmap, contribution chart, daily activity.
- [revenue-globe](https://uileap.dev/components/blocks/revenue-globe/markdown) (pro). Show a global payment stream alongside leading cities on a dashboard. Prefer a table or chart for precise comparisons over longer periods. Search by geographic sales, revenue map, world globe.
- [semantic-zoom](https://uileap.dev/components/blocks/semantic-zoom/markdown) (pro). Trace a blocked task back to its team. For flat queues, use a table. Search by zoomable canvas, detail levels, semantic navigation.
- [layout-morph](https://uileap.dev/components/blocks/layout-morph/markdown) (pro). Browse a small collection of works and creators without losing the current item. For a large or paginated catalog use a virtualized list. Search by grid list transition, layout switch, expand card.
- [exploded-view](https://uileap.dev/components/blocks/exploded-view/markdown) (pro). Explain how a screen is assembled. Use a gallery when screens are independent. Search by 3D product layers, exploded diagram, assembly.
- [audio-trimmer](https://uileap.dev/components/audio-trimmer/markdown) (pro). Select a short excerpt from a recording or preview a seamless loop. Use a multitrack editor for mixing, mixing automation or effects. Search by trim recording.
- [shadow-editor](https://uileap.dev/components/shadow-editor/markdown) (free). Position a light source and copy a CSS box shadow. Choose a simpler display when no user interaction is needed. Search by css, designer, light, direction, blur.
- [art-picker](https://uileap.dev/components/art-picker/markdown) (free). Browse three landscape prints and download the selected SVG. Choose a simpler display when no user interaction is needed. Search by gallery, illustration, swipe, carousel, save.

### Audio & video

- [voice-orb](https://uileap.dev/components/voice-orb/markdown) (pro). Give a voice conversation a visible state even when the transcript is short. Keep explicit controls for mute and end. Avoid relying on color for status. Search by voice assistant.
- [now-playing](https://uileap.dev/components/now-playing/markdown) (pro). Keep controls available while browsing. The visual clock is silent. Connect playing, currentTime and the callbacks to your own media element for audio. Search by music playback.
- [voice-recorder](https://uileap.dev/components/voice-recorder/markdown) (pro). Let people review a take before sharing. For real capture use HTTPS or localhost with microphone permission. Save the returned blob in your own service. Search by record audio.

### Project & support

- [release-readiness](https://uileap.dev/components/blocks/release-readiness/markdown) (pro). Review the remaining work before a release. Enforce permissions and release checks on the server. Search by deployment checklist.
- [availability-picker](https://uileap.dev/components/blocks/availability-picker/markdown) (pro). Find an open slot shared by attendees. Check availability on the server again when booking. Search by scheduling slots.
- [support-widget](https://uileap.dev/components/blocks/support-widget/markdown) (pro). Offer contextual help in a workspace with a compact support launcher. Use a dedicated inbox for multiple conversations or long case histories. Search by help center, customer support, live chat.
- [smart-scheduler](https://uileap.dev/components/blocks/smart-scheduler/markdown) (pro). Coordinate a group meeting across several calendars in one step. Use a date picker for a single date or a booking page for public appointments. Search by calendar planning.

### Authentication

- [signup-form](https://uileap.dev/components/blocks/signup-form/markdown) (free). Offer registration and sign-in alternatives on one card. Use a sign-in flow for returning users. Search by create account.
- [otp-input](https://uileap.dev/components/blocks/otp-input/markdown) (free). Collect a numeric one-time code with native autofill. Do not store or log verification codes. Search by verification code.
- [multi-step-form](https://uileap.dev/components/blocks/multi-step-form/markdown) (pro). Collect related fields across a sequence of steps. Validate submissions again on the server. Search by form wizard.
- [sign-in](https://uileap.dev/components/blocks/sign-in/markdown) (free). Demonstrate email-first sign-in with editable addresses, verification and provider choices. Do not use demo codes for real account access. Search by account login.
- [onboarding-illustration](https://uileap.dev/components/blocks/onboarding-illustration/markdown) (pro). Introduce the essentials before opening a workspace. Save completion in the host and reject on failure to allow retry. Search by welcome graphic.
- [login-centered](https://uileap.dev/components/blocks/login-centered/markdown) (free). Offer a centered passwordless sign-in demo with code entry and provider choices. Never grant account access based on a client-side code. Search by authentication form.
- [login-immersive](https://uileap.dev/components/blocks/login-immersive/markdown) (pro). Prototype email links and provider choices in a focused sign-in flow. For real access control, use a server-backed sign-in flow. Search by immersive login.
- [login-split](https://uileap.dev/components/blocks/login-split/markdown) (pro). Use for a desktop sign-in experience with provider alternatives. Use a dedicated passkey flow for passwordless login. Search by split screen login.

### Billing

- [wallet-card](https://uileap.dev/components/blocks/wallet-card/markdown) (pro). Review a balance with its recent activity. Use an authenticated ledger for financial transactions. Search by payment pass.
- [plan-comparison](https://uileap.dev/components/blocks/plan-comparison/markdown) (free). Compare two plans using the same billing period and feature set. Choose a simpler control when only one static value is needed. Search by pricing tiers.
- [usage-pricing](https://uileap.dev/components/blocks/usage-pricing/markdown) (pro). Show customers how a change in demand affects a quote. Recalculate the final amount on a trusted service before checkout. Search by metered billing, usage based pricing.
- [delivery-tracker](https://uileap.dev/components/blocks/delivery-tracker/markdown) (pro). Confirm progress from dispatch to signed delivery. Use trusted carrier events. Only set the Delivered stage on confirmation. Provide a distinct id for each shipment and use a masked calling service. Search by shipment tracking.
- [billing-overview](https://uileap.dev/components/blocks/billing-overview/markdown) (pro). Let a workspace owner compare a prorated plan change and retry failed invoices. This is a simulated settings view. Use hosted payment fields, live quotes and server-side authorization for real billing. No payment credentials are sent. Search by subscription details, billing dashboard.
- [cancel-flow](https://uileap.dev/components/blocks/cancel-flow/markdown) (pro). Use in a subscription settings page. Use a confirmation dialog for a single action. Search by cancel subscription.
- [seat-map](https://uileap.dev/components/blocks/seat-map/markdown) (pro). Reserve up to six seats in the included concert hall. Use a custom plan for another venue geometry. Search by seat selection, booking, venue seating.

### Marketing

- [logo-marquee](https://uileap.dev/components/blocks/logo-marquee/markdown) (free). Show familiar integrations or customers on a landing page. Use a searchable list for a complete directory. Search by client logos.
- [team-showcase](https://uileap.dev/components/blocks/team-showcase/markdown) (pro). Introduce a group with a gallery or a compact directory. Supply approved profiles and public contact details only. Search by staff directory.
- [testimonial-stage](https://uileap.dev/components/blocks/testimonial-stage/markdown) (pro). Present verified feedback on a product page. Provide stable ids and licensed portraits. Use a list for long reviews. Search by customer reviews.
- [changelog-feed](https://uileap.dev/components/blocks/changelog-feed/markdown) (free). Browse dated releases by change type, month and version. Use a simpler layout for a single static message. Search by release notes.
- [site-header](https://uileap.dev/components/blocks/site-header/markdown) (free). Navigate a responsive site with grouped links and a compact mobile menu. Use a simpler layout for a single static message. Search by website navigation.
- [site-footer](https://uileap.dev/components/blocks/site-footer/markdown) (free). Close a long page with secondary destinations and release notes. Keep critical checkout steps outside the footer. Search by footer links.
- [hero-section](https://uileap.dev/components/blocks/hero-section/markdown) (free). Present a product promise and primary action above a working preview. Use a simpler layout for a single static message. Search by landing introduction.
- [faq-section](https://uileap.dev/components/blocks/faq-section/markdown) (free). Help visitors find short answers without leaving the page. Link to a guide for long procedures. Search by common questions.
- [contact-section](https://uileap.dev/components/blocks/contact-section/markdown) (free). Offer visitors a choice of ways to contact support. Use a ticket inbox for managing existing conversations. Search by contact form.
- [blog-grid](https://uileap.dev/components/blocks/blog-grid/markdown) (free). Filter a journal and return from a story without losing the current page. Use a simpler layout for a single static message. Search by article cards.
- [comparison-table](https://uileap.dev/components/blocks/comparison-table/markdown) (free). Explain plan differences when visitors are weighing alternatives. Use cards for a single offer. Search by feature matrix.
- [stats-band](https://uileap.dev/components/blocks/stats-band/markdown) (free). Place verified performance indicators next to product claims. Use a table for precise comparisons or long series. Search by marketing numbers.
- [cta-section](https://uileap.dev/components/blocks/cta-section/markdown) (free). Offer one clear next step at a decision point. Keep critical warnings visible instead of using a dismissible promotion. Search by call to action.
- [newsletter-signup](https://uileap.dev/components/blocks/newsletter-signup/markdown) (free). Collect newsletter subscriptions with a preview of the next edition. Choose a simpler control when only one static value is needed. Search by mailing list.

### App shell

- [command-palette](https://uileap.dev/components/blocks/command-palette/markdown) (free). Find grouped commands by multiple words and run the active result. Choose a simpler control when only one static value is needed. Search by keyboard commands.
- [notification-center](https://uileap.dev/components/blocks/notification-center/markdown) (free). Review updates, change read state and clear completed notifications. Choose a simpler control when only one static value is needed. Search by activity inbox, activity feed.
- [selection-toolbar](https://uileap.dev/components/blocks/selection-toolbar/markdown) (pro). Keep the selection count visible next to relevant actions. Return focus to the list when removing the toolbar. Search by selection actions.
- [workspace-sidebar](https://uileap.dev/components/blocks/workspace-sidebar/markdown) (pro). Navigate between projects while keeping each workspace separate. Use stable workspace and row ids. Route through onNavigate and persist changes in your application. Search by project navigation, workspace navigation, sidebar navigation.
- [sidebar-rail](https://uileap.dev/components/blocks/sidebar-rail/markdown) (pro). Give a workspace persistent navigation and a mobile drawer. Supply stable ids and route through onNavigate. Search by collapsible navigation, sidebar navigation, app sidebar, navigation rail.
- [docs-sidebar](https://uileap.dev/components/blocks/docs-sidebar/markdown) (pro). Keep a searchable page tree next to the reading pane. Supply a unique id per page, a canonical URL and content for each release. Route changes in the host. Search by documentation navigation, documentation sidebar, table of contents.
- [inbox-sidebar](https://uileap.dev/components/blocks/inbox-sidebar/markdown) (pro). Use for a mailbox with quick actions and a compact folder rail. This sample stores mail in memory. Persist changes outside the component and pass an onSend handler to connect a trusted outbox. Search by mail folders, mail navigation, inbox navigation.
- [page-header](https://uileap.dev/components/blocks/page-header/markdown) (free). Manage a record with several related views in a bounded workspace. Use a simple heading for a short article. Search by section heading.
- [empty-states](https://uileap.dev/components/blocks/empty-states/markdown) (free). Demonstrate how a recovery action changes an empty view. For a single static prompt use Empty state. Search by blank screens.

### AI products

- [ai-composer](https://uileap.dev/components/blocks/ai-composer/markdown) (pro). Start a conversation on a blank workspace or collect a prompt with optional context. Use a plain text field for a fixed form without a reply. Search by chat input.
- [ai-chat](https://uileap.dev/components/blocks/ai-chat/markdown) (pro). Let someone follow up on an answer, stop a stream or compare retries. Use AI Answer for a single research result. Search by assistant conversation.
- [ai-side-panel](https://uileap.dev/components/blocks/ai-side-panel/markdown) (pro). Review a proposed change beside a brief. Use inline editing for individual words. Search by assistant panel.
- [ai-inline-edit](https://uileap.dev/components/blocks/ai-inline-edit/markdown) (pro). Shorten selected copy without leaving a document. Use a rich text editor for formatted selections. Search by rewrite selection.
- [ai-answer](https://uileap.dev/components/blocks/ai-answer/markdown) (pro). Present a question with supporting evidence and let readers inspect sources. Avoid sample citations for real decisions. Verify source relevance on your server. Search by generated response.
- [model-picker](https://uileap.dev/components/blocks/model-picker/markdown) (pro). Put a selection beside the prompt or show a cost comparison in settings. Avoid adding a menu when only one model is available. Search by model selector.
- [model-arena](https://uileap.dev/components/blocks/model-arena/markdown) (pro). Run a blind comparison with streaming answers and a session leaderboard. Use Model card to compare specifications without generating answers. Search by model comparison, model leaderboard, compare models.
- [prompt-studio](https://uileap.dev/components/blocks/prompt-studio/markdown) (pro). Test a prompt before promoting a saved version. Keep private keys and production access checks on the server. Search by prompt templates.
- [document-extract](https://uileap.dev/components/blocks/document-extract/markdown) (pro). Review invoices, shipping emails or other structured records before saving. Use AI answer for free-form responses with citations. Search by document parsing.
- [ai-insight-card](https://uileap.dev/components/blocks/ai-insight-card/markdown) (pro). Investigate one dashboard metric and trace each contributor to a point in time. Use a full chart for many series or a conversation for open-ended research. Search by analytics insights, analytics summary, data insights.
- [ai-feature-launch](https://uileap.dev/components/blocks/ai-feature-launch/markdown) (pro). Show members how a new feature works before they opt in. Use a settings page for ongoing administration or a dialog for a required decision. Search by product announcement.
- [ai-search-bar](https://uileap.dev/components/blocks/ai-search-bar/markdown) (pro). Combine instant lookup and cited answers in a documentation site, support console or app. Use a chat interface for multi-turn conversations or a conventional search box when answers are unavailable. Search by natural language search.
- [call-insights](https://uileap.dev/components/blocks/call-insights/markdown) (pro). Review a customer conversation before an account meeting or a coaching session. Use a transcript editor to revise recordings or a table to compare many deals. Search by call summary.
- [lead-scoring](https://uileap.dev/components/blocks/lead-scoring/markdown) (pro). Review a short queue of trial signups or demo requests before reaching out. Use a table for bulk edits or a health report for existing customers. Search by sales prospects.

### Settings & teams

- [settings-page](https://uileap.dev/components/blocks/settings-page/markdown) (pro). Keep profile, notification, security and billing preferences together. Validate updates on a trusted server and reject failed saves to keep edits available. Search by account preferences.
- [team-members](https://uileap.dev/components/blocks/team-members/markdown) (pro). Manage a small team and its pending invitations. Provide onAction to authorize and persist mutations on your server. Use pagination for large teams. Search by team administration.
- [security-settings](https://uileap.dev/components/blocks/security-settings/markdown) (pro). Offer a guided security tab in account settings. Use a dedicated credential manager for developer keys. Search by account protection.
- [roles-permissions](https://uileap.dev/components/blocks/roles-permissions/markdown) (pro). Edit group grants, duplicate a role and review pending changes. Use a read-only summary when members cannot change access. Search by access control, team permissions, role matrix.

### Developer tools

- [integrations](https://uileap.dev/components/blocks/integrations/markdown) (pro). Offer a searchable directory with a settings drawer for each provider. Keep credentials on the server. Reject failed operations and honor cancellation signals. Search by connected apps.
- [api-keys](https://uileap.dev/components/blocks/api-keys/markdown) (pro). Use in developer settings when a server issues secrets once and retains only masked metadata. This example uses simulated values. Authorize operations on the server, validate scopes and return only the public record and a one-time secret. Supply both mutation handlers for a connected list. Search by developer credentials.
- [webhooks](https://uileap.dev/components/blocks/webhooks/markdown) (pro). Monitor endpoint health and investigate delivery errors. Use a server-side delivery service for real webhook processing. Search by event delivery, retry requests, webhook log.

### Analytics

- [revenue-explorer](https://uileap.dev/components/blocks/revenue-explorer/markdown) (pro). Compare acquisition, expansion and churn for a monthly subscription product. Use aggregated monthly records with one base currency. Provide your own dated conversion rates. Sample rates are illustrative. Search by subscription revenue, revenue analytics, financial dashboard.
- [journey-flow](https://uileap.dev/components/blocks/journey-flow/markdown) (pro). Compare acquisition channels and explore where users leave a funnel. Use a single metric or a bar chart for independent totals. Search by customer journey.
- [cohort-retention](https://uileap.dev/components/blocks/cohort-retention/markdown) (pro). Check whether newer groups stay active longer and compare self-serve and sales-led signups. Use a journey diagram to compare branching steps, or a line chart to show one overall trend. Search by retention heatmap, cohort analysis, customer churn.
- [uptime-status](https://uileap.dev/components/blocks/uptime-status/markdown) (pro). Show current service health, recent latency and a history of interruptions in a status page. Use a dedicated monitoring console for alerts, search and raw logs. Search by service health, incident history, status page.
- [usage-forecast](https://uileap.dev/components/blocks/usage-forecast/markdown) (pro). Warn customers when metered usage may exceed their limit. Use a single meter for a fixed allowance without forecasts. Search by usage prediction, budget limit, resource consumption.
- [mrr-waterfall](https://uileap.dev/components/blocks/mrr-waterfall/markdown) (pro). Explain changes between opening and closing MRR to a finance team. Use a trend chart to compare many years. Search by recurring revenue, subscription churn, expansion revenue.
- [metric-explorer](https://uileap.dev/components/blocks/metric-explorer/markdown) (pro). Let people switch among four KPIs and inspect individual dates without leaving the page. Use a static tile for a single number or a dashboard for simultaneous charts. Search by analytics dashboard, time series, metric comparison.
- [account-health](https://uileap.dev/components/blocks/account-health/markdown) (pro). Prepare for a renewal or check why one customer’s engagement changed. Use a table for a portfolio of customers or a chart for deeper historical analysis. Search by customer retention.

### Agents

- [agent-run](https://uileap.dev/components/blocks/agent-run/markdown) (pro). Show the changing state of one task inside a conversation. Use Progress for a single numeric value without individual steps. Search by execution progress.
- [agent-memory](https://uileap.dev/components/blocks/agent-memory/markdown) (pro). Give users control over assistant personalization. Keep secrets and credentials out of memory. Search by AI memory, saved context, agent preferences.
- [agent-tasks](https://uileap.dev/components/blocks/agent-tasks/markdown) (pro). Show progress across several background jobs. Do not rely on the browser to keep a worker alive. Search by agent jobs.
- [agent-approvals](https://uileap.dev/components/blocks/agent-approvals/markdown) (pro). Ask for permission before an agent posts content or reads a protected library. Use Agent run to track progress after a decision. Search by human approval.
- [agent-routines](https://uileap.dev/components/blocks/agent-routines/markdown) (pro). Manage scheduled summaries and reviews. A browser tab cannot guarantee scheduled delivery. Search by scheduled jobs.
- [agent-orchestrator](https://uileap.dev/components/blocks/agent-orchestrator/markdown) (pro). Monitor research, compare tool calls and tune concurrency. Use Agent run for one agent without parallel tasks. Search by multi agent coordination.
- [mcp-servers](https://uileap.dev/components/blocks/mcp-servers/markdown) (pro). Manage tool availability, read permissions and token costs for an agent. For approving a single action use Agent approvals. Search by tool connections.
- [knowledge-base](https://uileap.dev/components/blocks/knowledge-base/markdown) (pro). Inspect the evidence behind answers and tune search across documents. Use a source card when the user only needs to open a citation. Search by document library.
- [eval-suite](https://uileap.dev/components/blocks/eval-suite/markdown) (pro). Check an assistant before rolling out a new model or prompt. Use a prompt editor to iterate on one example or a run log for a single task. Search by model evaluation.

## Combine controls without duplicating ownership

For a queued generation use agent-plan for proposed steps and agent-tasks for independently retryable jobs. Use progress when only an aggregate completion value exists. For an edit to selected words choose ai-inline-edit. Use ai-side-panel when the person needs the document and conversation simultaneously. A connector-setup grant alone cannot authorize publishing. Bind the destination to a separately confirmed action.

For native sheets inspect the App reference and its platform dependencies. A Web bottom-sheet uses DOM focus and browser events. Reuse only the task model across platforms. Keep Android Back, keyboard insets and the system reduced-motion preference in the native adapter.
