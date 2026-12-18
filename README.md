# Countdown

A round dial that counts down to a date you choose.

Set when the countdown started and the moment it counts toward. The outer ring fills across that span. Shortcuts such as New Year set the start to the current minute and the moment to that shortcut. Changing the moment by hand leaves the start where you put it.

Share asks which format the link should open with: D · H · M · S, days, or hours. The link opens that dial on its own. The name and dates cannot be edited there, but the viewer can switch the display format; the link's format is only the default.

On this page, switch the display:

- **D · H · M · S** — one clock. The outer ring fills from the start until the moment. Hours, minutes, and seconds are hands on a 12-hour face, with the full count in the middle.
- **Days** — days remaining as a decimal. The ring is the fractional part.
- **Hours** — hours remaining as a decimal. The ring is the fractional part.

After the moment passes, the dial counts up and shows how long ago it was. Clicking or activating the dial copies its current value to the clipboard (decimal formats rounded to four places, trailing zeros removed). A sun and moon switch in the corner changes between the light and dark palettes. The name, both dates, the display, and the theme stay in this browser. A shared link carries its own copy of the countdown, so opening it does not change what is saved here.

## Run locally

```bash
npm install
npm run dev
```

Open the URL printed in the terminal.

## Test

```bash
npm test
```
