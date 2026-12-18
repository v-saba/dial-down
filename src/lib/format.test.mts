import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { MS, readCountdown } from "./countdown.ts"
import {
  caption,
  clockPhrase,
  copyValue,
  formatDecimal4,
  joinParts,
  momentName,
  pad2,
  qty,
  relationWord,
  spoken,
} from "./format.ts"

const start = 1_700_000_000_000

describe("format helpers", () => {
  it("pads numbers and pluralizes quantities", () => {
    assert.equal(pad2(3), "03")
    assert.equal(pad2(12), "12")
    assert.equal(qty(1, "day"), "1 day")
    assert.equal(qty(2, "day"), "2 days")
    assert.equal(qty(0, "second"), "0 seconds")
  })

  it("joins phrases with commas and and", () => {
    assert.equal(joinParts([]), "0 seconds")
    assert.equal(joinParts(["one"]), "one")
    assert.equal(joinParts(["one", "two"]), "one and two")
    assert.equal(joinParts(["one", "two", "three"]), "one, two, and three")
  })
})

describe("clockPhrase", () => {
  it("lists every non-zero unit and omits zero units", () => {
    const reading = readCountdown(
      start,
      start + 2 * MS.day + 3 * MS.hour + 4 * MS.minute + 5 * MS.second,
      start,
    )
    assert.equal(clockPhrase(reading), "2 days, 3 hours, 4 minutes, and 5 seconds")
  })

  it("always speaks seconds when all larger units are zero", () => {
    const reading = readCountdown(start, start + 5 * MS.second, start)
    assert.equal(clockPhrase(reading), "5 seconds")
    const zero = readCountdown(start, start, start)
    assert.equal(clockPhrase(zero), "0 seconds")
  })
})

describe("spoken and captions", () => {
  it("describes the moment itself", () => {
    const reading = readCountdown(start, start, start)
    assert.equal(spoken(reading, "units", "Launch"), "It is Launch.")
    assert.equal(spoken(reading, "units", "  "), "It is this moment.")
    assert.equal(momentName("  "), "this moment")
  })

  it("uses until before and since after the moment", () => {
    const until = readCountdown(start, start + 90 * MS.second, start)
    assert.equal(spoken(until, "units", "Launch"), "1 minute and 30 seconds until Launch.")
    assert.equal(spoken(until, "units", ""), "1 minute and 30 seconds until this moment.")

    const since = readCountdown(start + 90 * MS.second, start, start - MS.day)
    assert.equal(spoken(since, "units", "Launch"), "1 minute and 30 seconds since Launch.")
  })

  it("formats decimal modes with fixed decimals", () => {
    const reading = readCountdown(start, start + MS.day * 12.3456, start)
    const days = spoken(reading, "days", "Launch")
    assert.match(days, /^12[.,]3456\d\d days until Launch\.$/)
    const hours = spoken(reading, "hours", "Launch")
    assert.match(hours, /^296[.,]29\d\d\d hours until Launch\.$/)
  })

  it("explains each display mode", () => {
    assert.equal(
      caption("units", "empty"),
      "Choose a date and time. The dial starts as soon as the moment is set.",
    )
    assert.equal(caption("days", "until"), "Days left, as a decimal. The ring is the fraction.")
    assert.equal(caption("hours", "until"), "Hours left, as a decimal. The ring is the fraction.")
    assert.match(caption("units", "since"), /^Counting up from that moment\./)
    assert.equal(caption("units", "now"), "That's the moment.")
  })

  it("labels relations", () => {
    assert.equal(relationWord("until"), "Until")
    assert.equal(relationWord("since"), "Since")
    assert.equal(relationWord("now"), "At")
  })
})

describe("copyValue", () => {
  it("formats the units reading as days and HH:MM:SS", () => {
    const reading = readCountdown(
      start,
      start + 2 * MS.day + 3 * MS.hour + 4 * MS.minute + 5 * MS.second + 900,
      start,
    )
    assert.equal(copyValue(reading, "units"), "2d 03:04:05")

    const zeroDays = readCountdown(start, start + 5 * MS.second, start)
    assert.equal(copyValue(zeroDays, "units"), "0d 00:00:05")
  })

  it("rounds decimal formats to four places and trims trailing zeros", () => {
    assert.equal(formatDecimal4(12.3456), "12.3456")
    assert.equal(formatDecimal4(12.5), "12.5")
    assert.equal(formatDecimal4(12), "12")
    assert.equal(formatDecimal4(1.23456), "1.2346")
    assert.equal(formatDecimal4(0), "0")

    const days = readCountdown(start, start + 12.5 * MS.day, start)
    assert.equal(copyValue(days, "days"), "12.5")
    const hours = readCountdown(start, start + 90 * MS.minute, start)
    assert.equal(copyValue(hours, "hours"), "1.5")
  })
})
