# Build from semantic roles

## Map the host first

Inspect an existing form, an overlay and a destructive action in both themes. Record their surface, text, border, focus, error and selected roles. Inspect the installed foundation file and the variables the chosen component consumes. Prefer the project's variables and map them once at the integration boundary. The following host names are illustrative. Bind them to actual values before use.

~~~css
.editor {
  --ms-surface: var(--panel);
  --ms-foreground: var(--text);
  --ms-border: var(--divider);
  --ms-text-secondary: var(--secondary-text);
  --ms-font-body: var(--body-family);
  --ms-text-base: var(--body-size);
  --studio-fill: var(--primary-action);
  --studio-on: var(--on-primary);
}
~~~

Inspect the resolved computed variables on the rendered element and in portaled content. A portal outside the boundary needs the same theme provider or a scoped portal root. For native controls pass a theme object through the existing provider. Map surface and foreground as a pair. Respond to scheme changes without remounting input state.

## Color decisions

- Use semantic roles in product UI. Reject new raw hex, numeric color functions, direct palette classes and one-off gradient fills in ordinary controls. Define necessary literals in the host token source. Keep a neutral default when a component has no meaningful accent.
- Indicate success only after confirmation. Pair error text with the invalid field. Use an icon, shape or text cue for current selection. Keep destructive intent visible before the final action.
- Keep licensed marks accurate. Data series require distinguishable markers and a legend. A marketing backdrop can use a restrained gradient if text remains readable across its entire range. A decorative purple wash behind every panel is inappropriate. Test the weakest contrast point.
- Before accepting a brand override inspect normal, hover, active, focus, selected, disabled, loading and error. Compare foreground against the actual composited background. Verify the result again in dark mode and high contrast. A darker overlay may reduce contrast.

## Hierarchy and type

Use a single page title, section headings for real regions and body text for instructions. Choose host roles for display, heading, body, label, caption and code. UILeap uses Geist for headings, Inter for text and controls, and monospace for code. Keep user font preferences and installed fallbacks. Use the established regular and medium weights for ordinary controls. Reserve stronger emphasis for a meaningful difference such as a total. Resist shrinking every label to fit a narrow toolbar.

Use tabular numbers for changing amounts. Wrap long names and localized date strings. Keep identifiers selectable. Test mixed CJK and Latin text, large OS text and long unbroken values. Native Text must respect font scaling. Fixed line boxes can cut off descenders and diacritics.

## Layout decisions

Start with a shared content edge. Use the existing spacing scale. Keep a field closer to its hint than to the next field. Align controls on their content baseline. Use a divider when items share a surface, a new surface when a region behaves independently and a shadow where content actually floats. Avoid a card around every row. Use one radius family. For an inset panel start with outer radius minus inset, then inspect corners at actual scale.

Use the project's icon set, stroke weight and optical alignment. A compact icon can sit inside a larger target. Keep icon-only actions named. Let primary actions follow reading order and group destructive actions separately. In a short dialog choose one dominant action. In a dashboard the page action and each row's secondary menu have different emphasis.

## Before and after

A draft uses a saturated inline background, tiny uppercase title and three equally strong buttons. Map the background to the panel role, replace the duplicated title with the actual task, keep Save as the primary button, use Cancel as secondary and put removal in a separately confirmed action. Verify that a visitor can identify the next step without distinguishing color.

## Carry decisions across sessions

Use Node 20+ from the host root. Set UILEAP to the installed public skill folder. Keep the task description general and free of credentials, customer data or private source. Inspect the project theme before making a new record.

~~~sh
export UILEAP="$HOME/.agents/skills/uileap"
node "$UILEAP/studio.mjs" search "carousel editor"
node "$UILEAP/studio.mjs" init "carousel editor"
node "$UILEAP/studio.mjs" override inspector inspector.patch.json
node "$UILEAP/studio.mjs" resolve inspector
~~~

Search returns ranked task profiles with matched terms, density, layout, candidate slugs and a business constraint. Inspect the live decision table in components.md. The general profile handles unknown terms. For a mobile editor resolve the editor task and also inspect the native profile. App examples cover sheets, not an entire native editor.

Init writes design-system/MASTER.json once. Replace suggested role references with the actual project variables during design setup. For a page override supply a JSON file such as the following.

~~~json
{"density":"balanced","tokens":{"surface":"--inspector-panel"},"guard":"Keep the selected slide visible when the drawer closes."}
~~~

Override creates design-system/pages/inspector.json once. Edit existing records explicitly after approval. Supported fields are intent, profile, layout, regions, narrow, behavior, density (compact, balanced or spacious), tokens, components and guard. Token roles merge individually. Arrays replace inherited arrays. Resolve lists overridden keys and the effective rules. A missing page inherits all project defaults. Do not apply a page-level change globally. After a shared change compare at least two page resolutions. Theme records guide implementation and do not change the application's CSS on their own.

## Choose a direction from the task

Run studio.mjs search with product and workflow terms. Separate an industry constraint from the screen structure. For “finance dashboard” adopt the precision of currency formatting and the dashboard layout. For “clinic settings” combine the privacy constraint with the host form. Inspect recommendation.actionPairs in both themes. Those pairs are proposals for a new palette. Assign approved values once in the host theme and consume named roles in components. Never replace a customer's theme during search.

| Context | Preserve | Remove when it competes |
| --- | --- | --- |
| Financial review | Aligned signs, units, decimal points and date column | Animated totals that hide the actual amount |
| Editorial | Reading measure, byline, references and a stable baseline | Repeated panels around paragraphs |
| Creative work | Neutral chrome, clear selection and faithful exports | Brand tint on the artwork itself |
| Service forms | Persistent labels, clear error text, safe spacing | Placeholder-only labels and unearned urgency |

## Surfaces and optical alignment

Start with document flow. Add a boundary when regions can be moved, dismissed or selected independently. For concentric rounded shapes subtract the actual inset from the outer radius and compare against the closest host radius. Inspect the inner highlight in both themes. Align text baselines before centering icons by their painted bounds. Reserve expansion space for translated counts. Sample the darkest and lightest parts of any photograph behind text. If either fails, move the label to a solid surface. Treat logo artwork as an asset with its own clear space. Verify the small monochrome mark separately from the full wordmark.

## Develop a visual idea across routes

Build the identity around the product's output. A sequence can use related crops, light, negative space or a repeated geometric construction. Choose a source of variation with a reason. If every subject can be exchanged without changing the meaning, revisit the concept. Draw at least one recognizable subject when content calls for it. Treat posters as artwork with their own palette, independent of application chrome. Reuse artwork as a small cue beside a queue label. Keep its title in real text. For authentication keep attention on the form. For the public entry page show the product in use or one deliberate composition using actual content. In the studio reduce display typography in favor of fast object recognition.

For generated illustrations reserve a measurable title band. Test the longest heading against the highest painted part of each drawing, including wave crests and irregular edges. Scale or translate the artwork below that band when it conflicts. Keep the original title available as an accessible name and in the editor. In a text-only result row wrap the full name so that nearly identical jobs can still be distinguished. Check hover contrast as well as rest. Prefer an outline or underline over fading an entire control.
