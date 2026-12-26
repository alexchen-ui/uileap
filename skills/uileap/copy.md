# Write for the current state

Use sentence case for headings, labels, actions, tabs, statuses and menu entries. Preserve proper names, product capitalization, identifiers, shortcuts and acronyms such as API. Avoid uppercase transforms and widely tracked labels. Omit eyebrow labels, overlines and decorative category text above headings. If a heading needs context, name the object in it.

| Situation | Avoid | Prefer |
| --- | --- | --- |
| Heading | SETTINGS above Profile settings | Profile settings |
| Save profile | Submit | Save profile |
| Destructive prompt | Are you sure? | Delete “June draft”? |
| Confirmation | OK | Delete draft |
| Validation | Invalid input | Enter an email address with an @ sign. |
| Failed autosave | Error 500 | Changes are still on this device. Try saving again. |
| No matches | Nothing here | No matches for “May”. Clear filters. |
| Partial batch | Done | 4 of 6 slides are ready. Retry 2 failed slides. |
| Interrupted generation | Failed | Generation stopped. Keep the draft or start again. |

Use the same verb for the same operation throughout a flow. Distinguish Save draft, Schedule and Publish. Describe when an action takes effect, how a person can reverse it and what remains available on failure. Claim local persistence only if it exists. Reserve “Copied” for a successful clipboard write. On denial offer manual selection. A reconnect prompt should name the provider and explain the permission required.

For a form, use a persistent label and a concrete example only when the format is unusual. Keep optional hints brief. Show the password length error after attempted validation and clear it when valid. Never print secrets, stack traces, tokens or raw service errors. Preserve non-sensitive drafts. Identify the exact failing field and provide a remedy.

Use the host translation API and pass translate where available. Pass numbers, dates and names as parameters to complete messages. Use locale-aware formatting, plural rules and direction. Avoid concatenating translated fragments. Match the accessible name to the visible action. Check CJK composition, long German labels and right-to-left navigation. Keep visible focus when a message appears.

Read the screen once in order. Remove repeated nouns, filler assurances and headings that only restate the navigation. Try the error message without its surrounding illustration. A reader should still know what happened and what to do next.

## Write from the last confirmed event

| Event | Preferred message | Misleading message |
| --- | --- | --- |
| Server accepted an export | Export queued | Download ready |
| Two of six slides failed | 4 of 6 ready. Retry 2 slides. | Something went wrong |
| Payment provider redirected | Checking payment | Pro activated |
| Access expired | Reconnect to schedule this post | Publish now |
| Draft remains local | Saved on this device | Synced |

Avoid decorative uppercase category labels above a self-explanatory heading. Read the action in isolation and in the screen reader's controls list. Include the object when identical labels target different rows. Keep status announcements brief and give translators whole sentences with plural forms.
