# Countdown Dial — Overview

A countdown dial shows the time between a **start** (also called the anchor) and a **moment** (the target date and time).

## Terms

- **Start / anchor** — the instant the wait begins. The outer ring fills from the start toward the moment.
- **Moment / target** — the date and time the countdown counts toward. It is stored as a local date and time in the editor and as an absolute instant (with timezone) in share links.
- **Phase** — one of:
  - `until` — now is before the moment; the dial counts down.
  - `since` — now is after the moment; the dial counts up from the moment and shows how long ago it was.
  - `now` — now equals the moment exactly.
- **Display formats**:
  - `units` (`D · H · M · S`) — a clock face with day count and `HH:MM:SS`, plus hands on a 12-hour face for hours, minutes, and seconds, and an outer ring showing progress from start to moment.
  - `days` — days remaining (or elapsed) as a decimal with six decimal places. The ring shows the fractional part.
  - `hours` — hours remaining (or elapsed) as a decimal with five decimal places. The ring shows the fractional part.
- **Empty state** — no valid moment is set (the moment field is blank in the editor, or a share link is malformed). The dial shows placeholder dashes and copy is unavailable.

## Core rules

- Before the moment, the outer ring on the units dial fills from 0 at the start to 1 at the moment. If the start is after the moment, the ring stays empty.
- After the moment, the units ring stays full and the reading counts up; the decimal rings show the fractional part of the elapsed value.
- When the start is before the moment, the days ring shows the share of the wait still ahead.
- The dial updates continuously (seconds hands and fractional rings move smoothly unless reduced motion is requested).
- The visible numeric readout always reflects the active display format and phase.
- The screen-reader live announcement is updated only when the phase changes, the countdown's mode or dates change, or a view first loads — never on every tick.
