# Theme, accessibility, and motion

## Theme

- Light and dark themes are available from a two-option radio group labelled "Color theme" in the page header. Each option has an accessible name ("Light theme", "Dark theme").
- The selected theme is saved in `localStorage` and applied before first paint, with no flash of the wrong theme.
- **Given** no saved theme, **then** the theme follows the system `prefers-color-scheme` and updates live if the system preference changes.
- Choosing a theme persists it; changing the system preference afterwards does not override an explicitly chosen theme.
- **When** the theme changes in another tab, **then** this tab applies the new theme to the page as well as the control.
- The theme radio group supports arrow keys (left/up previous, right/down next) with roving `tabIndex`.
- Theme colors drive all surfaces, including the dial and any transient pop-ups.

## Keyboard and controls

- All buttons and inputs are reachable and operable by keyboard with visible focus indicators.
- Radio groups (display format, theme) use arrow-key navigation.
- The display picker is labelled "Display" and described by the caption text.

## Screen reader and announcements

- The dial graphics are decorative (hidden from assistive technology); the readout and dial values carry the information.
- A polite live region announces the current reading when the view loads, when the countdown dates or display format change, and when the countdown crosses the moment to start counting up.
- The live region does not announce every second while the countdown ticks.
- Copy feedback is announced politely (see clipboard spec).

## Reduced motion

- When `prefers-reduced-motion: reduce` is set, the timer repaints at most once per second instead of every animation frame, and transitions/animations (dial value fade, picker knob, copy pop-up) are disabled or instant.
