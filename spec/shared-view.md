# Shared view (`/view`)

A share link opens a countdown on its own. The link carries its own copy of the countdown and never reads or changes the viewer's saved editor settings.

## Share link

- The share dialog asks which format to use and produces a link to `/view` with:
  - `name` — optional (omitted when blank), limited to 80 characters, newlines removed.
  - `to` — the moment as an ISO 8601 instant with a timezone (`Z` or offset).
  - `from` — the start as an ISO 8601 instant with a timezone.
  - `as` — one of `units`, `days`, or `hours`.
- Copying the link uses the clipboard and reports "Copied"; if clipboard access fails, the link field is focused and selected.
- The dialog explains that the chosen format is the link's default and that viewers can switch the format on the shared page.

## Validation

- A link is valid only when `to` and `from` are valid absolute instants and `as` is a supported format. A time without a timezone, an impossible date, a missing parameter, or an unsupported format makes the link invalid.
- When a query key appears more than once, the first value is used.
- **Given** an invalid link, **when** it opens, **then** the page shows the heading "Countdown", the message "This link is missing a start or a moment.", a theme switch, and a "Make your own" link, with no dial.

## Display

- The shared view shows the countdown name (or "Countdown" when blank), the dial, a readout, and a "Make your own" link.
- The name, start, and moment are read-only; there are no inputs, presets, or share button.
- The readout shows the caption for the active format and phase, the moment with "Until"/"Since"/"At", and the start labelled "Started".
- Dates are localized to the viewer's browser after hydration without a server/client mismatch.
- The shared view includes the same Display picker as the editor, so the viewer can switch between `D · H · M · S`, `Days`, and `Hours`.
- The format opens with the link's `as` value by default.
- `as` is required and validated as before, but it only suggests the initial/default display format.
- Switching format updates the dial, caption, readout, copy value, and announcements immediately.
- The chosen format is session-only: it is not written to `localStorage`, does not change the link, does not change the owner's saved settings, and resets to `as` on reload.
- Name, start, and moment remain read-only on shared links.
- The share dialog and README no longer claim the format is locked; they describe the format as the link's default.
