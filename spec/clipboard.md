# Copying the dial value

Clicking (or activating by keyboard) the dial face copies the countdown's current value at that instant in the active display format.

## Copied value

- **Units (`D · H · M · S`)**: `<days>d HH:MM:SS` — days as a plain integer without grouping separators (zero days is `0d`), hours/minutes/seconds zero-padded. Example: `2d 03:04:05`, `0d 00:00:05`. The same format is used while counting up (`since`).
- **Days**: the exact decimal day count rounded to at most four decimal places, with trailing zeros removed. Example: `12.3456`, `12.5`, `12`.
- **Hours**: the exact decimal hour count rounded to at most four decimal places, with trailing zeros removed. Example: `1.5`.
- The value is computed at the moment of activation, not from a stale display update.
- On a shared view, the copied value follows the viewer's currently selected display format.
- In the empty state (no valid moment) there is no dial to activate and nothing is copied.

## Interaction and feedback

- The whole dial face is an accessible button with an accessible name describing the copy action and visible focus styling; `Enter` and `Space` activate it.
- On success, a compact "Copied" pill appears directly above the dial, horizontally centered, without shifting layout.
- The pill uses the global theme tokens (card background, foreground text, border, shadow) so it matches both light and dark themes.
- It dismisses automatically after about 1.4 seconds; activating again resets the timer.
- The entrance animation plays only when reduced motion is not requested.
- The pop-up is a polite live status so keyboard and screen-reader users hear "Copied".
- If the clipboard write fails or is unavailable, the pop-up shows "Couldn't copy" instead.
- Copy feedback works on both the editor page and shared view.
