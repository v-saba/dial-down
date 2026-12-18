import { MODES, type Mode } from "./countdown.ts"

function isMode(value: string): value is Mode {
  return MODES.includes(value as Mode)
}

const INSTANT =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})$/

export type SharePayload = {
  title: string
  targetMs: number
  anchorMs: number
  mode: Mode
}

export type ShareRecord = Record<string, string | string[] | undefined>

export type SharedCountdown = { ok: false } | ({ ok: true } & SharePayload)

function first(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? ""
  return value ?? ""
}

/** Absolute timestamp. A value without a timezone is rejected so a shared link means one instant. */
export function parseInstant(value: string): number | null {
  const match = INSTANT.exec(value)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const hour = Number(match[4])
  const minute = Number(match[5])
  const second = match[6] ? Number(match[6]) : 0
  if (month < 1 || month > 12 || day < 1 || day > 31 || hour > 23 || minute > 59 || second > 59) {
    return null
  }
  const ms = Date.parse(value)
  if (!Number.isFinite(ms)) return null
  const date = new Date(ms)
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day ||
    date.getUTCHours() !== hour ||
    date.getUTCMinutes() !== minute ||
    date.getUTCSeconds() !== second
  ) {
    return null
  }
  return ms
}

export function sharePath(payload: SharePayload): string {
  const params = new URLSearchParams()
  const name = payload.title.replace(/[\r\n]/g, " ").trim().slice(0, 80)
  if (name) params.set("name", name)
  params.set("to", new Date(payload.targetMs).toISOString())
  params.set("from", new Date(payload.anchorMs).toISOString())
  params.set("as", payload.mode)
  return `/view?${params.toString()}`
}

export function readShareParams(params: URLSearchParams): SharePayload | null {
  const targetMs = parseInstant(params.get("to") ?? "")
  const anchorMs = parseInstant(params.get("from") ?? "")
  const mode = params.get("as")
  if (targetMs === null || anchorMs === null) return null
  if (!mode || !isMode(mode)) return null
  return {
    title: (params.get("name") ?? "").slice(0, 80),
    targetMs,
    anchorMs,
    mode,
  }
}

export function readShareRecord(record: ShareRecord): SharePayload | null {
  const params = new URLSearchParams()
  for (const key of ["name", "to", "from", "as"] as const) {
    const value = first(record[key])
    if (value) params.set(key, value)
  }
  return readShareParams(params)
}
