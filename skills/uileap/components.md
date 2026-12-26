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
- [action-swap](https://uileap.dev/components/action-swap/markdown) (free). Keep a related action and its result in the same position. Use a dialog for irreversible changes.

### Sliders

- [slider](https://uileap.dev/components/slider/markdown) (free). Adjust volume or narrow a budget interval. Provide a numeric field when exact entry is essential.

### Navigation

- [tabs](https://uileap.dev/components/tabs/markdown) (free). Switch between related views of the same project. Use links for independent destinations with their own URLs.
- [mega-menu-morph](https://uileap.dev/components/mega-menu-morph/markdown) (pro). Offer several related destinations under a small number of top-level sections. Use a plain link when a section has a single destination.

### AI interactions

- [agent-plan](https://uileap.dev/components/agent-plan/markdown) (pro). Let a person confirm steps and pause execution. Do not use client state as an authorization check.
- [image-generation](https://uileap.dev/components/image-generation/markdown) (pro). Preview a set of images before choosing one to export. For a single static asset use an image element.
- [ai-translate](https://uileap.dev/components/ai-translate/markdown) (pro). Offer translations beside the source. Require human review for legally sensitive copy.
- [connector-setup](https://uileap.dev/components/connector-setup/markdown) (pro). Authorize a workspace integration. Never put OAuth secrets or long-lived tokens in client props.

### Loading

- [feedback-morph](https://uileap.dev/components/feedback-morph/markdown) (pro). Ask for feedback after a task while the experience is fresh. Use a dedicated page for long surveys or support requests.

### Text

- [input](https://uileap.dev/components/input/markdown) (free). Collect a name, address or short identifier. Use a textarea for paragraphs.
- [textarea](https://uileap.dev/components/textarea/markdown) (free). Write review notes and comments with line breaks. Use a rich text editor for formatted content.

### Toggles

- [checkbox](https://uileap.dev/components/checkbox/markdown) (free). Select independent options or control a list with Select all. Use radio buttons for mutually exclusive choices.
- [radio-group](https://uileap.dev/components/radio-group/markdown) (free). Compare a handful of exclusive choices. Use checkboxes for independent settings.
- [switch](https://uileap.dev/components/switch/markdown) (free). Turn a persistent preference on or off. Use a checkbox for choices applied together on submit.

### Overlays

- [dialog](https://uileap.dev/components/dialog/markdown) (free). Ask for a decision before changing the workspace. Use inline feedback for routine status updates.
- [bottom-sheet](https://uileap.dev/components/bottom-sheet/markdown) (free). Reveal trip details without leaving the current page. Use a full route for long multi-step forms.
- [popover](https://uileap.dev/components/popover/markdown) (free). Explain a status or offer a small contextual action. Use Dialog for blocking decisions.
- [tooltip](https://uileap.dev/components/tooltip/markdown) (free). Clarify an icon or show a shortcut. Put essential instructions inline. Interactive content belongs in a popover.

### Motion navigation

- [morph-nav](https://uileap.dev/components/morph-nav/markdown) (pro). Group a focused set of destinations in a shared header. Use persistent navigation if people need to compare multiple categories.

### Containers

- [wallet-stack](https://uileap.dev/components/wallet-stack/markdown) (pro). Let people inspect a small set of accounts without losing their place. Use a list or table to compare many balances at once.

### Notifications

- [toast](https://uileap.dev/components/toast/markdown) (free). Confirm a noncritical background action. Keep blocking errors visible next to the relevant control.

### Progress

- [progress](https://uileap.dev/components/progress/markdown) (free). Report completed work when the total is known. Use a spinner for an unknown total.

### Selection

- [select](https://uileap.dev/components/select/markdown) (free). Pick one team or a status from a fixed list. Use Combobox for typed filtering.
- [combobox](https://uileap.dev/components/combobox/markdown) (free). Find an owner by typing part of a name. Use Input when arbitrary text is valid.

### Disclosure

- [accordion](https://uileap.dev/components/accordion/markdown) (free). Reveal optional answers one at a time. Keep required instructions and error messages visible.

### Menus

- [dropdown-menu](https://uileap.dev/components/dropdown-menu/markdown) (free). Offer secondary actions for a single file or row. Use a select for a persisted form value.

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
