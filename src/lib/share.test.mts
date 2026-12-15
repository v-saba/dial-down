import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { parseInstant, readShareParams, readShareRecord, sharePath } from "./share.ts"

describe("share links", () => {
  it("round-trips a countdown into a view link", () => {
    const payload = {
      title: "Launch",
      targetMs: Date.parse("2027-01-01T00:00:00.000Z"),
      anchorMs: Date.parse("2026-12-01T08:30:00.000Z"),
      mode: "days" as const,
    }
    const params = new URLSearchParams(sharePath(payload).slice("/view?".length))
    assert.deepEqual(readShareParams(params), payload)
  })

  it("keeps the title within 80 characters and drops a blank name", () => {
    const path = sharePath({
      title: `  ${"A".repeat(90)}\n`,
      targetMs: Date.parse("2027-01-01T00:00:00.000Z"),
      anchorMs: Date.parse("2026-12-01T08:30:00.000Z"),
      mode: "units",
    })
    const params = new URLSearchParams(path.slice("/view?".length))
    assert.equal(params.get("name")?.length, 80)
    assert.equal(params.get("name")?.includes("\n"), false)

    const unnamed = sharePath({
      title: "   ",
      targetMs: payloadTarget(),
      anchorMs: payloadStart(),
      mode: "hours",
    })
    assert.equal(new URLSearchParams(unnamed.slice("/view?".length)).has("name"), false)
  })

  it("rejects a link that omits the start, the moment, or the format", () => {
    const full = new URLSearchParams(
      sharePath({
        title: "Launch",
        targetMs: payloadTarget(),
        anchorMs: payloadStart(),
        mode: "units",
      }).slice("/view?".length),
    )
    full.delete("from")
    assert.equal(readShareParams(full), null)
    full.set("from", new Date(payloadStart()).toISOString())
    full.delete("to")
    assert.equal(readShareParams(full), null)
    full.set("to", new Date(payloadTarget()).toISOString())
    full.set("as", "weeks")
    assert.equal(readShareParams(full), null)
  })

  it("rejects a clock time that has no timezone", () => {
    assert.equal(parseInstant("2027-01-01T00:00"), null)
    assert.equal(parseInstant("2027-02-31T00:00:00.000Z"), null)
    assert.equal(parseInstant("2027-01-01T00:00:00.000Z"), Date.parse("2027-01-01T00:00:00.000Z"))
  })

  it("reads the first value when a query key is repeated", () => {
    const shared = readShareRecord({
      name: ["Launch", "Other"],
      to: new Date(payloadTarget()).toISOString(),
      from: new Date(payloadStart()).toISOString(),
      as: "hours",
    })
    assert.equal(shared?.title, "Launch")
    assert.equal(shared?.mode, "hours")
  })
})

function payloadTarget(): number {
  return Date.parse("2027-01-01T00:00:00.000Z")
}

function payloadStart(): number {
  return Date.parse("2026-12-01T08:30:00.000Z")
}
