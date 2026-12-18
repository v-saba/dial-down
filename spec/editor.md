# Editor (`/`)

The local editor lets a visitor set a name, a start, a moment, and a display format. Changes are saved in this browser.

## Defaults and persistence

- **Given** no saved settings and no prior visit, **when** the editor loads, **then** it shows a countdown named "New Year" targeting the next 1 January at 00:00 local time, started at the current time, in the `units` display format.
- **When** the visitor changes the name, start, moment, or display format, **then** the change is saved to `localStorage` immediately and survives a reload.
- **When** storage is unavailable or rejects writes, **then** the editor keeps working for the current visit without an error.
- **When** another tab changes the saved settings, **then** this tab updates to the new values.
- Saved values that are missing, malformed, or invalid fall back to their defaults (title up to 80 characters, valid mode, valid or blank moment, finite start).

## Name

- The name accepts up to 80 characters and appears in the browser tab title as `<name> · Countdown`; a blank name or the literal "Countdown" shows the title "Countdown".
- The visible heading remains "Countdown"; the name field is a labelled text input.

## Start and moment fields

- Both fields are `datetime-local` inputs edited to the minute.
- A valid start or moment is committed immediately as the user types and updates the dial.
- While the user is editing, an empty or incomplete draft does not change the committed countdown: the dial stays visible and Share stays enabled for the last valid moment.
- Leaving a field with an invalid or empty draft restores the committed value.
- If the start is after the moment and the moment is still in the future, the helper text explains that the outer ring stays empty.

## Shortcuts

- **New Year** — next 1 January at 00:00 local time; start is the current minute.
- **Tomorrow** — next local midnight; start is the current minute.
- **One week** — seven 24-hour days from now; start is the current minute.
- **One hour** — one hour from now; start is the current minute.
- **When** the current name is blank or one of the shortcut labels, choosing a shortcut replaces the name with that shortcut's label; a custom name is preserved.
- Choosing a shortcut replaces the moment and resets the start to the current minute.

## Display picker

- Offers `D · H · M · S`, `Days`, and `Hours`.
- Selecting a format updates the dial, caption, and copy value immediately and is saved with the settings.
- The picker is a radio group labelled "Display" and described by the caption text.
- Arrow keys move between options; only the selected option is in the tab order.

## Share

- Share is disabled when there is no valid moment.
- Otherwise Share opens the share dialog for the current name, moment, start, and format.

## Dial and readout

- The page shows the active dial and a readout with the caption for the current format and phase, plus the moment's local date/time with "Until", "Since", or "At".
- Dates are formatted in the visitor's locale and timezone after hydration; server-rendered markup does not show a mismatched date.
