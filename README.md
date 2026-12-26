<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/banner-dark.svg">
  <img src=".github/assets/banner-light.svg" width="100%" alt="UILeap · Motion for React and Expo">
</picture>

# UILeap

Build interactive interfaces with editable React source, CSS Modules and Motion. Try the [live library](https://uileap.dev), run the [preferences example](examples/main.tsx) or start with the [Expo screens](native/README.md).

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
| [Gauge](https://uileap.dev/components/gauge) | Compare usage with a fixed capacity. | [gauge](https://uileap.dev/r/gauge.json) |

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
