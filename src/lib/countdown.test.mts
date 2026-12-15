import assert from "node:assert/strict"
import { describe, it } from "node:test"
import {
  MS,
  fractionPart,
  hourHand,
  nextNewYear,
  parseLocalInput,
  presetDate,
  readCountdown,
  toLocalInput,
} from "./countdown.ts"

describe("readCountdown", () => {
  it("splits a future span into dial readings", () => {
    const now = 1_700_000_000_000
    const span =
      2 * MS.day + 3 * MS.hour + 30 * MS.minute + 10 * MS.second + 500
    const reading = readCountdown(now, now + span, now)

    assert.equal(reading.phase, "until")
    assert.equal(reading.days, 2)
    assert.equal(reading.hours, 3)
    assert.equal(reading.minutes, 30)
    assert.equal(reading.seconds, 10)
    assert.ok(Math.abs(reading.daysGauge - 1) < 1e-12)
    assert.ok(Math.abs(reading.approach) < 1e-12)
    assert.ok(
      Math.abs(reading.hoursGauge - (3 * MS.hour + 30 * MS.minute + 10_500) / MS.day) <
        1e-12,
    )
    assert.ok(
      Math.abs(reading.minutesGauge - (30 * MS.minute + 10_500) / MS.hour) < 1e-12,
    )
    assert.ok(Math.abs(reading.secondsGauge - 10_500 / MS.minute) < 1e-12)
    assert.ok(Math.abs(reading.daysExact - span / MS.day) < 1e-12)
    assert.ok(Math.abs(reading.hoursExact - span / MS.hour) < 1e-12)
    assert.ok(Math.abs(fractionPart(reading.daysExact) - reading.hoursGauge) < 1e-12)
  })

  it("marks the midpoint of the wait on the days dial", () => {
    const reading = readCountdown(500, 1000, 0)
    assert.equal(reading.phase, "until")
    assert.ok(Math.abs(reading.daysGauge - 0.5) < 1e-12)
    assert.ok(Math.abs(reading.approach - 0.5) < 1e-12)
  })

  it("counts upward after the moment and empties the days dial", () => {
    const target = 5_000
    const reading = readCountdown(target + 90 * MS.minute, target, target - MS.day)
    assert.equal(reading.phase, "since")
    assert.equal(reading.days, 0)
    assert.equal(reading.hours, 1)
    assert.equal(reading.minutes, 30)
    assert.equal(reading.daysGauge, 0)
    assert.equal(reading.approach, 1)
  })

  it("treats equal timestamps as the moment itself", () => {
    const reading = readCountdown(42, 42, 0)
    assert.equal(reading.phase, "now")
    assert.equal(reading.daysExact, 0)
    assert.equal(reading.hoursExact, 0)
    assert.equal(reading.daysGauge, 0)
    assert.equal(reading.approach, 1)
  })

  it("keeps the outer ring empty when the clock is still before the anchor", () => {
    const reading = readCountdown(0, 1_000, 100)
    assert.equal(reading.daysGauge, 1)
    assert.equal(reading.approach, 0)
  })
})

describe("hourHand", () => {
  it("places remaining hours on a 12-hour face", () => {
    assert.equal(hourHand(0), 0)
    assert.ok(Math.abs(hourHand(6 / 24) - 0.5) < 1e-12)
    assert.ok(Math.abs(hourHand(14 / 24) - 2 / 12) < 1e-12)
    assert.equal(hourHand(0.5), 0)
  })
})

describe("fractionPart", () => {
  it("is zero on whole numbers and on empty spans", () => {
    assert.equal(fractionPart(21), 0)
    assert.equal(fractionPart(0), 0)
    assert.equal(fractionPart(-3), 0)
    assert.ok(Math.abs(fractionPart(21.25) - 0.25) < 1e-12)
  })
})

describe("presets and local input", () => {
  it("picks the coming New Year", () => {
    const next = nextNewYear(new Date(2026, 11, 11, 12, 0, 0))
    assert.equal(next.getFullYear(), 2027)
    assert.equal(next.getMonth(), 0)
    assert.equal(next.getDate(), 1)
    assert.equal(next.getHours(), 0)
    assert.equal(next.getMinutes(), 0)
  })

  it("rolls to the following year once 1 January has started", () => {
    const atMidnight = nextNewYear(new Date(2026, 0, 1, 0, 0, 0, 0))
    assert.equal(atMidnight.getFullYear(), 2027)

    const justBefore = new Date(2026, 0, 1, 0, 0, 0, 0)
    justBefore.setMilliseconds(-1)
    assert.equal(nextNewYear(justBefore).getFullYear(), 2026)
  })

  it("builds tomorrow, a week, and an hour from the current clock", () => {
    const now = new Date(2026, 11, 31, 15, 45, 10)
    const tomorrow = presetDate("tomorrow", now)
    assert.equal(tomorrow.getFullYear(), 2027)
    assert.equal(tomorrow.getMonth(), 0)
    assert.equal(tomorrow.getDate(), 1)
    assert.equal(tomorrow.getHours(), 0)

    const week = presetDate("week", now)
    assert.equal(week.getTime() - now.getTime(), 7 * MS.day)

    const hour = presetDate("hour", now)
    assert.equal(hour.getTime() - now.getTime(), MS.hour)
  })

  it("round-trips a local date input and rejects impossible dates", () => {
    const date = new Date(2027, 0, 1, 9, 5, 0, 0)
    assert.equal(toLocalInput(date), "2027-01-01T09:05")
    assert.equal(parseLocalInput("2027-01-01T09:05")?.getTime(), date.getTime())
    assert.equal(parseLocalInput("2027-02-31T00:00"), null)
    assert.equal(parseLocalInput("2027-01-01"), null)
    assert.equal(parseLocalInput(""), null)
  })
})
