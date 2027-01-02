<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/banner-dark.svg">
  <img src=".github/assets/banner-light.svg" width="100%" alt="UILeap · Motion for React and Expo">
</picture>

# UILeap

Animated React & React Native components for developers and AI agents. Explore 153 free React components and two Expo examples with editable source. Try the [live library](https://uileap.dev), run the [preferences example](examples/main.tsx) or start with the [Expo screens](native/README.md).

[MIT](LICENSE) · [Changelog](CHANGELOG.md) · [Verification](.github/workflows/ci.yml) · [Agent instructions](skills/uileap/SKILL.md) · [Contribute](CONTRIBUTING.md)

<table><tr><td width="50%"><a href="https://uileap.dev/components/action-swap"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/action-swap-dark.webp"><img width="100%" alt="Action swap" src=".github/assets/action-swap-light.webp"></picture><br>Action swap</a></td><td width="50%"><a href="https://uileap.dev/components/switch"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/switch-dark.webp"><img width="100%" alt="Switch" src=".github/assets/switch-light.webp"></picture><br>Switch</a></td></tr><tr><td width="50%"><a href="https://uileap.dev/components/accordion"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/accordion-dark.webp"><img width="100%" alt="Accordion" src=".github/assets/accordion-light.webp"></picture><br>Accordion</a></td><td width="50%"><a href="https://uileap.dev/components/agent-plan"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/agent-plan-dark.webp"><img width="100%" alt="Agent plan · Pro preview" src=".github/assets/agent-plan-light.webp"></picture><br>Agent plan · Pro preview</a></td></tr></table>

## Install a component

In a React project configured for [shadcn](https://ui.shadcn.com/docs/installation), install one component or pass several URLs at once.

```sh
npx shadcn@latest add https://uileap.dev/r/button.json https://uileap.dev/r/switch.json
```

With the default components alias, use the button like this.

```tsx
import { Button } from "@/components/uileap/free/button/button";

export function Save() {
  return <Button type="submit">Save changes</Button>;
}
```

The CLI copies source, shared files and the license into your project. Use a bundler with CSS Modules support. If your TypeScript environment lacks CSS module types, copy [css.d.ts](examples/css.d.ts) into your source directory. Customize the typography and colors in [foundation.css](ui/free/foundation.css) and motion in [motion.ts](ui/motion.ts). Preserve keyboard focus and the reduced motion fallback.

## React catalog

Each install link points to the live registry. For this exact release use the [local registry](public/r) or the files under [ui/free](ui/free).

| Component | Use | Install JSON |
| --- | --- | --- |
| [Button](https://uileap.dev/components/button) | A pressable React button with a spring release and a loading indicator that keeps keyboard focus. | [button](https://uileap.dev/r/button.json) |
| [Action button](https://uileap.dev/components/action-button) | A React action button that shows progress, confirms success and permits retry after an error. | [action-button](https://uileap.dev/r/action-button.json) |
| [Signature pad](https://uileap.dev/components/signature-pad) | Draw, replay and export a signature with pressure-sensitive ink. | [signature-pad](https://uileap.dev/r/signature-pad.json) |
| [Hold to confirm](https://uileap.dev/components/hold-to-confirm) | Hold a button to commit a deliberate action. | [hold-to-confirm](https://uileap.dev/r/hold-to-confirm.json) |
| [Icon morph](https://uileap.dev/components/icon-morph) | Switch between paired SVG icons without replacing the control. | [icon-morph](https://uileap.dev/r/icon-morph.json) |
| [Theme switcher](https://uileap.dev/components/theme-switch) | Toggle light and dark themes with a reversible sun and moon transition. | [theme-switch](https://uileap.dev/r/theme-switch.json) |
| [Slot text](https://uileap.dev/components/slot-text) | Roll a changing value into place one character at a time. | [slot-text](https://uileap.dev/r/slot-text.json) |
| [Text morph](https://uileap.dev/components/text-morph) | Move shared characters between successive labels. | [text-morph](https://uileap.dev/r/text-morph.json) |
| [In-view title](https://uileap.dev/components/in-view-title) | Reveal a heading as it enters the viewport. | [in-view-title](https://uileap.dev/r/in-view-title.json) |
| [Text reveal](https://uileap.dev/components/text-reveal) | Reveal a short title word by word with a soft upward entrance. | [text-reveal](https://uileap.dev/r/text-reveal.json) |
| [Wave text](https://uileap.dev/components/wave-text) | Animate a headline outward from a letter with three kinds of motion. | [wave-text](https://uileap.dev/r/wave-text.json) |
| [Text shimmer](https://uileap.dev/components/text-shimmer) | Sweep light through a short status label until a task finishes. | [text-shimmer](https://uileap.dev/r/text-shimmer.json) |
| [Button group](https://uileap.dev/components/button-group) | Group related React buttons in a horizontal or vertical toolbar with a moving highlight and optional menu. | [button-group](https://uileap.dev/r/button-group.json) |
| [Switch](https://uileap.dev/components/switch) | An accessible React switch with a sliding thumb for settings that take effect immediately. | [switch](https://uileap.dev/r/switch.json) |
| [Checkbox](https://uileap.dev/components/checkbox) | A React checkbox with a text label, supporting description and animated mixed state for group selection. | [checkbox](https://uileap.dev/r/checkbox.json) |
| [Tabs](https://uileap.dev/components/tabs) | React tabs with a sliding selection indicator, directional content transitions and scrollable triggers. | [tabs](https://uileap.dev/r/tabs.json) |
| [Accordion](https://uileap.dev/components/accordion) | A single-open React accordion with smooth height changes and keyboard navigation for FAQs and details. | [accordion](https://uileap.dev/r/accordion.json) |
| [Tooltip](https://uileap.dev/components/tooltip) | A keyboard-accessible React tooltip with a short hover delay and instant transitions between nearby controls. | [tooltip](https://uileap.dev/r/tooltip.json) |
| [Dialog](https://uileap.dev/components/dialog) | A modal React dialog with focus management, animated backdrop and an accessible title and description. | [dialog](https://uileap.dev/r/dialog.json) |
| [Dropdown menu](https://uileap.dev/components/dropdown-menu) | An animated React command menu with keyboard selection, disabled items and destructive action styling. | [dropdown-menu](https://uileap.dev/r/dropdown-menu.json) |
| [Input](https://uileap.dev/components/input) | A single-line React input with a visible label, animated hints and accessible validation feedback. | [input](https://uileap.dev/r/input.json) |
| [Textarea](https://uileap.dev/components/input?variant=textarea) | A multiline React textarea that grows with content in supporting browsers and allows vertical resizing. | [textarea](https://uileap.dev/r/textarea.json) |
| [Select](https://uileap.dev/components/select) | A React select for short lists, with an animated value and keyboard navigation. | [select](https://uileap.dev/r/select.json) |
| [Combobox](https://uileap.dev/components/combobox) | A searchable React combobox with inline filtering, keyboard selection and a clear action. | [combobox](https://uileap.dev/r/combobox.json) |
| [Radio group](https://uileap.dev/components/radio-group) | A React radio group with native form controls, annotated rows and a sliding selection outline. | [radio-group](https://uileap.dev/r/radio-group.json) |
| [Slider](https://uileap.dev/components/slider) | A React slider for a single value or a bounded range with a thumb readout and rolling digits. | [slider](https://uileap.dev/r/slider.json) |
| [Progress](https://uileap.dev/components/progress) | A determinate React progress bar with a synchronized percentage and completion check. | [progress](https://uileap.dev/r/progress.json) |
| [Toast](https://uileap.dev/components/toast) | A dismissible React toast with an optional description, automatic timeout and swipe gesture. | [toast](https://uileap.dev/r/toast.json) |
| [Popover](https://uileap.dev/components/popover) | A React popover with anchored positioning, focus return and a compact animated panel. | [popover](https://uileap.dev/r/popover.json) |
| [Bottom sheet](https://uileap.dev/components/bottom-sheet) | A draggable React bottom sheet with two heights, a scrollable body and keyboard dismissal. | [bottom-sheet](https://uileap.dev/r/bottom-sheet.json) |
| [Action swap](https://uileap.dev/components/action-swap) | Switch labels and icons in place with a smooth width transition. | [action-swap](https://uileap.dev/r/action-swap.json) |
| [Activity heatmap](https://uileap.dev/components/activity-heatmap) | Explore daily contributions in a React calendar heatmap with keyboard navigation, intensity filters and selectable dates. | [activity-heatmap](https://uileap.dev/r/activity-heatmap.json) |
| [Alert](https://uileap.dev/components/alert) | Show a persistent inline message that changes with the task and collapses when dismissed. | [alert](https://uileap.dev/r/alert.json) |
| [Animated counter](https://uileap.dev/components/animated-counter) | Roll each digit as a total changes, including carries, decimals and thousands separators. | [animated-counter](https://uileap.dev/r/animated-counter.json) |
| [Announcement bar](https://uileap.dev/components/announcement-bar) | Rotate short announcements with optional actions, countdowns and remembered dismissal. | [announcement-bar](https://uileap.dev/r/announcement-bar.json) |
| [Color picker](https://uileap.dev/components/color-picker) | Choose a color and inspect its contrast. | [color-picker](https://uileap.dev/r/color-picker.json) |
| [Date range picker](https://uileap.dev/components/date-range-picker) | Select a reporting interval using presets or two dates. | [date-range-picker](https://uileap.dev/r/date-range-picker.json) |
| [Chat thread](https://uileap.dev/components/chat-thread) | Read and reply to a team conversation. | [chat-thread](https://uileap.dev/r/chat-thread.json) |
| [Filter toolbar](https://uileap.dev/components/filter-toolbar) | Search a list and remove active filters. | [filter-toolbar](https://uileap.dev/r/filter-toolbar.json) |
| [File dropzone](https://uileap.dev/components/file-dropzone) | Choose local files before upload. | [file-dropzone](https://uileap.dev/r/file-dropzone.json) |
| [Brush chart](https://uileap.dev/components/brush-chart) | Focus on a date window inside a longer series. | [brush-chart](https://uileap.dev/r/brush-chart.json) |
| [Expanding button group](https://uileap.dev/components/expanding-button-group) | Reveal a compact action label on demand. | [expanding-button-group](https://uileap.dev/r/expanding-button-group.json) |
| [Avatar](https://uileap.dev/components/avatar) | Show initials and presence when a profile image is unavailable. | [avatar](https://uileap.dev/r/avatar.json) |
| [Avatar group](https://uileap.dev/components/avatar-group) | Show who shares a document in limited space. | [avatar-group](https://uileap.dev/r/avatar-group.json) |
| [Badge](https://uileap.dev/components/badge) | Distinguish a published item from a draft. | [badge](https://uileap.dev/r/badge.json) |
| [Bar chart](https://uileap.dev/components/bar-chart) | Compare discrete totals over a short period. | [bar-chart](https://uileap.dev/r/bar-chart.json) |
| [Billing toggle](https://uileap.dev/components/billing-toggle) | Compare prices across billing periods. | [billing-toggle](https://uileap.dev/r/billing-toggle.json) |
| [Breadcrumb](https://uileap.dev/components/breadcrumb) | Navigate back through a hierarchy. | [breadcrumb](https://uileap.dev/r/breadcrumb.json) |
| [Calendar](https://uileap.dev/components/calendar) | Pick a day with the month always in view. | [calendar](https://uileap.dev/r/calendar.json) |
| [Card](https://uileap.dev/components/card) | Inspect a brief without leaving a list. | [card](https://uileap.dev/r/card.json) |
| [Card stack](https://uileap.dev/components/card-stack) | Review one proposal at a time. | [card-stack](https://uileap.dev/r/card-stack.json) |
| [Carousel](https://uileap.dev/components/carousel) | Browse ordered release notes one page at a time. | [carousel](https://uileap.dev/r/carousel.json) |
| [Chip group](https://uileap.dev/components/chip-group) | Combine related filters in a small space. | [chip-group](https://uileap.dev/r/chip-group.json) |
| [Code block](https://uileap.dev/components/code-block) | Read and copy a formatted code sample. | [code-block](https://uileap.dev/r/code-block.json) |
| [Confirm morph](https://uileap.dev/components/confirm-morph) | Confirm a reversible destructive action inline. | [confirm-morph](https://uileap.dev/r/confirm-morph.json) |
| [Copy button](https://uileap.dev/components/copy-button) | Copy a specific string with immediate feedback. | [copy-button](https://uileap.dev/r/copy-button.json) |
| [Countdown](https://uileap.dev/components/countdown) | Count down to a scheduled event. | [countdown](https://uileap.dev/r/countdown.json) |
| [Date picker](https://uileap.dev/components/date-picker) | Set a single deadline from a compact field. | [date-picker](https://uileap.dev/r/date-picker.json) |
| [Donut chart](https://uileap.dev/components/donut-chart) | Compare a small number of shares in a total. | [donut-chart](https://uileap.dev/r/donut-chart.json) |
| [Drawer](https://uileap.dev/components/drawer) | Review project details beside the current page. | [drawer](https://uileap.dev/r/drawer.json) |
| [Elastic slider](https://uileap.dev/components/elastic-slider) | Adjust a bounded value with direct feedback. | [elastic-slider](https://uileap.dev/r/elastic-slider.json) |
| [Empty state](https://uileap.dev/components/empty-state) | Offer a first action when a collection is empty. | [empty-state](https://uileap.dev/r/empty-state.json) |
| [Expandable card](https://uileap.dev/components/expandable-card) | Reveal secondary detail inside a summary. | [expandable-card](https://uileap.dev/r/expandable-card.json) |
| [Expandable text](https://uileap.dev/components/expandable-text) | Preview a long passage in limited space. | [expandable-text](https://uileap.dev/r/expandable-text.json) |
| [Expanding search](https://uileap.dev/components/expanding-search) | Find a project without a permanent search field. | [expanding-search](https://uileap.dev/r/expanding-search.json) |
| [Floating button group](https://uileap.dev/components/floating-button-group) | Switch tools without leaving the canvas. | [floating-button-group](https://uileap.dev/r/floating-button-group.json) |
| [Waffle chart](https://uileap.dev/components/waffle-chart) | Show shares as countable units in a grid. | [waffle-chart](https://uileap.dev/r/waffle-chart.json) |
| [Slope chart](https://uileap.dev/components/slope-chart) | Follow a change in value and rank across two periods. | [slope-chart](https://uileap.dev/r/slope-chart.json) |
| [Treemap](https://uileap.dev/components/treemap) | Explore nested totals by drilling into a treemap. | [treemap](https://uileap.dev/r/treemap.json) |
| [Ridgeline](https://uileap.dev/components/ridgeline) | Compare smoothed distributions on a shared axis. | [ridgeline](https://uileap.dev/r/ridgeline.json) |
| [Streamgraph](https://uileap.dev/components/streamgraph) | Track how several categories change together over time. | [streamgraph](https://uileap.dev/r/streamgraph.json) |
| [Ruler slider](https://uileap.dev/components/ruler-slider) | Scrub a numbered tape under a fixed needle. | [ruler-slider](https://uileap.dev/r/ruler-slider.json) |
| [Range histogram slider](https://uileap.dev/components/range-histogram-slider) | Filter a distribution with two independently adjustable handles. | [range-histogram-slider](https://uileap.dev/r/range-histogram-slider.json) |
| [Resizable panels](https://uileap.dev/components/resizable-panels) | Divide a workspace into resizable panes with keyboard and pointer controls. | [resizable-panels](https://uileap.dev/r/resizable-panels.json) |
| [JSON viewer](https://uileap.dev/components/json-viewer) | Explore nested JSON, find a value and copy its path. | [json-viewer](https://uileap.dev/r/json-viewer.json) |
| [Phone input](https://uileap.dev/components/phone-input) | Choose a calling code, format local digits and submit an international number. | [phone-input](https://uileap.dev/r/phone-input.json) |
| [Cookie consent](https://uileap.dev/components/cookie-consent) | Ask about optional cookies and let visitors revisit their choices. | [cookie-consent](https://uileap.dev/r/cookie-consent.json) |
| [User menu](https://uileap.dev/components/user-menu) | Open an account menu from an avatar with theme and presence controls. | [user-menu](https://uileap.dev/r/user-menu.json) |
| [Toast stack](https://uileap.dev/components/toast-stack) | Queue transient notifications and update a task in place. | [toast-stack](https://uileap.dev/r/toast-stack.json) |
| [Swipe actions](https://uileap.dev/components/swipe-actions) | Reveal inbox actions with a horizontal swipe or a keyboard menu. | [swipe-actions](https://uileap.dev/r/swipe-actions.json) |
| [Morph select](https://uileap.dev/components/morph-select) | Expand a compact selection into a grouped list with optional search. | [morph-select](https://uileap.dev/r/morph-select.json) |
| [Logo marquee](https://uileap.dev/components/blocks/logo-marquee) | Loop integration marks with a pause control and a static reduced motion layout. | [logo-marquee](https://uileap.dev/r/logo-marquee.json) |
| [FAQ section](https://uileap.dev/components/blocks/faq-section) | Answer questions with an accordion, category navigation or full text search. | [faq-section](https://uileap.dev/r/faq-section.json) |
| [Stats band](https://uileap.dev/components/blocks/stats-band) | Count up to a set of metrics with contextual notes and small charts. | [stats-band](https://uileap.dev/r/stats-band.json) |
| [CTA section](https://uileap.dev/components/blocks/cta-section) | Present a primary action in a centered panel, a split feature or a dismissible banner. | [cta-section](https://uileap.dev/r/cta-section.json) |
| [Page header](https://uileap.dev/components/blocks/page-header) | Keep project actions and tabs within reach as the project summary folds on scroll. | [page-header](https://uileap.dev/r/page-header.json) |
| [Site footer](https://uileap.dev/components/blocks/site-footer) | Combine site navigation, a newsletter and service status in a responsive footer. | [site-footer](https://uileap.dev/r/site-footer.json) |
| [Contact section](https://uileap.dev/components/blocks/contact-section) | Collect a message, offer contact channels or show office hours in local time. | [contact-section](https://uileap.dev/r/contact-section.json) |
| [Sign up form](https://uileap.dev/components/blocks/signup-form) | Create an account with a provider or a validated form and optional product updates. | [signup-form](https://uileap.dev/r/signup-form.json) |
| [Comparison table](https://uileap.dev/components/blocks/comparison-table) | Compare products by feature group and hide identical rows. | [comparison-table](https://uileap.dev/r/comparison-table.json) |
| [Empty states](https://uileap.dev/components/blocks/empty-states) | Recover from empty searches, lost connections, an empty inbox and missing pages. | [empty-states](https://uileap.dev/r/empty-states.json) |
| [Plan comparison](https://uileap.dev/components/blocks/plan-comparison) | Compare two plans using the same billing period and feature set. | [plan-comparison](https://uileap.dev/r/plan-comparison.json) |
| [Command palette](https://uileap.dev/components/blocks/command-palette) | Find grouped commands by multiple words and run the active result. | [command-palette](https://uileap.dev/r/command-palette.json) |
| [Notification center](https://uileap.dev/components/blocks/notification-center) | Review updates, change read state and clear completed notifications. | [notification-center](https://uileap.dev/r/notification-center.json) |
| [Centered login](https://uileap.dev/components/blocks/login-centered) | Offer a centered passwordless sign-in demo with code entry and provider choices. | [login-centered](https://uileap.dev/r/login-centered.json) |
| [Mention input](https://uileap.dev/components/mention-input) | Tag people and channels in a text update while storing stable IDs. | [mention-input](https://uileap.dev/r/mention-input.json) |
| [Rich text editor](https://uileap.dev/components/rich-text-editor) | Edit short release notes and inspect Markdown or HTML beside the draft. | [rich-text-editor](https://uileap.dev/r/rich-text-editor.json) |
| [Line chart](https://uileap.dev/components/line-chart) | Compare time series with a toggleable legend and keyboard scrubbing. | [line-chart](https://uileap.dev/r/line-chart.json) |
| [Sortable data table](https://uileap.dev/components/sortable-data-table) | Sort and select records without losing row identity when the order changes. | [sortable-data-table](https://uileap.dev/r/sortable-data-table.json) |
| [Tree table](https://uileap.dev/components/tree-table) | Explore resource costs in a tree with sibling sorting and leaf totals. | [tree-table](https://uileap.dev/r/tree-table.json) |
| [Newsletter signup](https://uileap.dev/components/blocks/newsletter-signup) | Collect newsletter subscriptions with a preview of the next edition. | [newsletter-signup](https://uileap.dev/r/newsletter-signup.json) |
| [Comment thread](https://uileap.dev/components/comment-thread) | Review threaded feedback with replies, reactions and resolution. | [comment-thread](https://uileap.dev/r/comment-thread.json) |
| [File upload](https://uileap.dev/components/blocks/file-upload) | Queue uploads with per-file progress, cancellation, validation and retry. | [file-upload](https://uileap.dev/r/file-upload.json) |
| [Changelog feed](https://uileap.dev/components/blocks/changelog-feed) | Browse dated releases by change type, month and version. | [changelog-feed](https://uileap.dev/r/changelog-feed.json) |
| [Sign in](https://uileap.dev/components/blocks/sign-in) | Demonstrate email-first sign-in with editable addresses, verification and provider choices. | [sign-in](https://uileap.dev/r/sign-in.json) |
| [Site header](https://uileap.dev/components/blocks/site-header) | Navigate a responsive site with grouped links and a compact mobile menu. | [site-header](https://uileap.dev/r/site-header.json) |
| [Hero section](https://uileap.dev/components/blocks/hero-section) | Present a product promise and primary action above a working preview. | [hero-section](https://uileap.dev/r/hero-section.json) |
| [Blog grid](https://uileap.dev/components/blocks/blog-grid) | Filter a journal and return from a story without losing the current page. | [blog-grid](https://uileap.dev/r/blog-grid.json) |
| [Split button](https://uileap.dev/components/split-button) | Pair a primary button with a menu of related actions. | [split-button](https://uileap.dev/r/split-button.json) |
| [Hover card](https://uileap.dev/components/hover-card) | Preview a profile or reference on hover, focus or tap. | [hover-card](https://uileap.dev/r/hover-card.json) |
| [Tree view](https://uileap.dev/components/tree-view) | Browse nested folders and choose a file with the keyboard or pointer. | [tree-view](https://uileap.dev/r/tree-view.json) |
| [Reorderable list](https://uileap.dev/components/reorderable-list) | Reorder a short list using drag handles or the keyboard. | [reorderable-list](https://uileap.dev/r/reorderable-list.json) |
| [Context menu](https://uileap.dev/components/context-menu) | Open a menu at the pointer or below a keyboard or touch target. | [context-menu](https://uileap.dev/r/context-menu.json) |
| [Gauge](https://uileap.dev/components/gauge) | Compare usage with a fixed capacity. | [gauge](https://uileap.dev/r/gauge.json) |
| [Number field](https://uileap.dev/components/number-field) | Adjust a bounded quantity in single steps. | [number-field](https://uileap.dev/r/number-field.json) |
| [Money input](https://uileap.dev/components/money-input) | Enter a price with currency-specific precision. | [money-input](https://uileap.dev/r/money-input.json) |
| [Scrub input](https://uileap.dev/components/scrub-input) | Fine-tune a numeric setting without leaving the canvas. | [scrub-input](https://uileap.dev/r/scrub-input.json) |
| [Tag input](https://uileap.dev/components/tag-input) | Turn free text into removable, distinct tags. | [tag-input](https://uileap.dev/r/tag-input.json) |
| [Shortcut recorder](https://uileap.dev/components/shortcut-recorder) | Capture a keyboard shortcut in settings. | [shortcut-recorder](https://uileap.dev/r/shortcut-recorder.json) |
| [Time picker](https://uileap.dev/components/time-picker) | Choose a local time in hours and minutes. | [time-picker](https://uileap.dev/r/time-picker.json) |
| [Password field](https://uileap.dev/components/password-field) | Check a password before submitting a form. | [password-field](https://uileap.dev/r/password-field.json) |
| [Password strength](https://uileap.dev/components/password-strength) | Show which password requirements are met as users type. | [password-strength](https://uileap.dev/r/password-strength.json) |
| [Search field](https://uileap.dev/components/search-field) | Filter a local list while typing. | [search-field](https://uileap.dev/r/search-field.json) |
| [Inline edit](https://uileap.dev/components/inline-edit) | Rename an item without leaving its context. | [inline-edit](https://uileap.dev/r/inline-edit.json) |
| [Form field](https://uileap.dev/components/form-field) | Pair a text field with a persistent label and inline error. | [form-field](https://uileap.dev/r/form-field.json) |
| [Radio cards](https://uileap.dev/components/radio-cards) | Compare mutually exclusive choices with supporting details. | [radio-cards](https://uileap.dev/r/radio-cards.json) |
| [Segmented control](https://uileap.dev/components/segmented-control) | Switch between related views in place. | [segmented-control](https://uileap.dev/r/segmented-control.json) |
| [Rating](https://uileap.dev/components/rating) | Collect one score on a five-point scale. | [rating](https://uileap.dev/r/rating.json) |
| [Toggle group](https://uileap.dev/components/toggle-group) | Combine independent formatting controls. | [toggle-group](https://uileap.dev/r/toggle-group.json) |
| [Pagination](https://uileap.dev/components/pagination) | Browse one page of results at a time. | [pagination](https://uileap.dev/r/pagination.json) |
| [Kbd](https://uileap.dev/components/kbd) | Display a shortcut next to its command. | [kbd](https://uileap.dev/r/kbd.json) |
| [Status dot](https://uileap.dev/components/status-dot) | Display presence with a text label and distinct shape. | [status-dot](https://uileap.dev/r/status-dot.json) |
| [Skeleton](https://uileap.dev/components/skeleton) | Replace a short content preview during loading. | [skeleton](https://uileap.dev/r/skeleton.json) |
| [Stepper](https://uileap.dev/components/stepper) | Navigate a short ordered workflow. | [stepper](https://uileap.dev/r/stepper.json) |
| [Usage meter](https://uileap.dev/components/usage-meter) | Compare consumption with a fixed allowance. | [usage-meter](https://uileap.dev/r/usage-meter.json) |
| [Onboarding checklist](https://uileap.dev/components/onboarding-checklist) | Track several reversible setup tasks. | [onboarding-checklist](https://uileap.dev/r/onboarding-checklist.json) |
| [Multi-select](https://uileap.dev/components/multi-select) | Choose several items from a searchable list. | [multi-select](https://uileap.dev/r/multi-select.json) |
| [Scroll area](https://uileap.dev/components/scroll-area) | Constrain a long list within an inspector. | [scroll-area](https://uileap.dev/r/scroll-area.json) |
| [Metric card](https://uileap.dev/components/metric-card) | Compare a metric with its previous period. | [metric-card](https://uileap.dev/r/metric-card.json) |
| [Reactions](https://uileap.dev/components/reactions) | Add lightweight feedback to a message. | [reactions](https://uileap.dev/r/reactions.json) |
| [Timeline](https://uileap.dev/components/timeline) | Read recent events in chronological context. | [timeline](https://uileap.dev/r/timeline.json) |
| [Image compare](https://uileap.dev/components/image-compare) | Compare two images using a shared frame. | [image-compare](https://uileap.dev/r/image-compare.json) |
| [OTP input](https://uileap.dev/components/blocks/otp-input) | Collect a numeric one-time code with native autofill. | [otp-input](https://uileap.dev/r/otp-input.json) |
| [Sparkline](https://uileap.dev/components/sparkline) | Show the shape of a short numeric series. | [sparkline](https://uileap.dev/r/sparkline.json) |
| [Focus Timer](https://uileap.dev/components/focus-timer) | Track a focus or break session with a draggable minute dial. | [focus-timer](https://uileap.dev/r/focus-timer.json) |
| [Storage Cleanup](https://uileap.dev/components/storage-cleanup) | Preview storage savings by category and undo the simulated cleanup. | [storage-cleanup](https://uileap.dev/r/storage-cleanup.json) |
| [Copy Review](https://uileap.dev/components/copy-review) | Review suggested rewrites one by one and undo individual decisions. | [copy-review](https://uileap.dev/r/copy-review.json) |
| [Shadow Editor](https://uileap.dev/components/shadow-editor) | Position a light source and copy a CSS box shadow. | [shadow-editor](https://uileap.dev/r/shadow-editor.json) |
| [Split the Bill](https://uileap.dev/components/split-the-bill) | Split a restaurant bill including tips and allocate every remaining cent. | [split-the-bill](https://uileap.dev/r/split-the-bill.json) |
| [Art Picker](https://uileap.dev/components/art-picker) | Browse three landscape prints and download the selected SVG. | [art-picker](https://uileap.dev/r/art-picker.json) |
| [Canvas Expand](https://uileap.dev/components/canvas-expand) | Expand a photo to a new aspect ratio and compare lighting options. | [canvas-expand](https://uileap.dev/r/canvas-expand.json) |
| [Photo Palette](https://uileap.dev/components/photo-palette) | Sample colors from a photo and check contrast before copying a hex value. | [photo-palette](https://uileap.dev/r/photo-palette.json) |
| [Index Scrubber](https://uileap.dev/components/index-scrubber) | Jump to a section of an alphabetical list by dragging or using the keyboard. | [index-scrubber](https://uileap.dev/r/index-scrubber.json) |

## Expo

[Bottom sheet](https://uileap.dev/app/components/bottom-sheet) includes [Trip details](native/App.tsx) and [Seat picker](native/SeatPicker.tsx). See the [Expo setup](native/README.md) for switching screens.

## AI tools

Install the public skill for compatible agents. With shadcn 4.24.1 the CLI installs into the current project under `.agents/skills/uileap` or `.claude/skills/uileap`. Check the destination when using another version. Inspect the [skill files](skills/uileap) before installing. For Claude Code use `uileap-skill-claude.json` in place of `uileap-skill.json`.

```sh
npx shadcn@latest add https://uileap.dev/r/uileap-skill.json
```

The [documentation index](https://uileap.dev/llms.txt) and free registry are public. Remote MCP requires sign-in. In Codex, connect with OAuth using the commands below. For clients without OAuth, configure a personal token through the client's secret store. Keep credentials out of prompts and source control.

```sh
codex mcp add uileap --url https://uileap.dev/api/mcp
codex mcp login uileap
```

[Pro access](https://uileap.dev/pricing) is required for Pro source and premium skills. The Agent plan recording above is a preview only.

## Run and verify

Use Node 24 and npm. Run `npm ci` then `npm run dev` and open http://127.0.0.1:4173. The example keeps state in memory.

- `npm run check` checks types, lint, file targets and exact registry content.
- `npm run test:install` serves the local registry on loopback, runs the shadcn CLI in a temporary project, bundles the components and checks types. npm registry access may be required.
- `CHROME=/path/to/chrome npm run test:browser` checks keyboard interaction, theme, reduced motion and layout at three widths.
- In `native/`, run `npm ci`, `npx tsc --noEmit` and `npx expo export --platform web`.

## License and releases

This repository contains a generated snapshot of the free catalog. See [CONTRIBUTING](CONTRIBUTING.md) for the release workflow and [SECURITY](SECURITY.md) for private reports. You may use, modify, redistribute and sell the MIT-licensed code, including in commercial products. Keep the [copyright and license notice](LICENSE) in copies or substantial portions. See [third-party notices](THIRD-PARTY-NOTICES.md). The license grants no rights to separate Pro products or trademarks.
