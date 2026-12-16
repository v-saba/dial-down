export const MS = {
  second: 1000,
  minute: 60_000,
  hour: 3_600_000,
  day: 86_400_000,
} as const

export const MODES = ["units", "days", "hours"] as const
export type Mode = (typeof MODES)[number]

export type Phase = "until" | "since" | "now"

export type Reading = {
  phase: Phase
  days: number
  hours: number
  minutes: number
  seconds: number
  /** Hours dial: remainder of the current day, from 0 to 1. */
  hoursGauge: number
  /** Minutes dial: remainder of the current hour, from 0 to 1. */
  minutesGauge: number
  /** Seconds dial: remainder of the current minute, from 0 to 1. */
  secondsGauge: number
  /** Days dial: share of the whole wait still ahead, from 0 to 1. */
  daysGauge: number
  /** Outer ring: 0 when the wait begins, 1 once the moment is reached. */
  approach: number
  daysExact: number
  hoursExact: number
}

export type PresetId = "year" | "tomorrow" | "week" | "hour"

const LOCAL_INPUT = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/

export function clamp01(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0
  if (value >= 1) return 1
  return value
}

/** Hour hand on a 12-hour face. `hoursGauge` is the fraction of a day. */
export function hourHand(hoursGauge: number): number {
  if (!Number.isFinite(hoursGauge) || hoursGauge <= 0) return 0
  const wrapped = (hoursGauge * 2) % 1
  return wrapped <= 0 ? 0 : wrapped
}

/** Fractional part of a positive duration. Zero at each whole number. */
export function fractionPart(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0
  const part = value - Math.floor(value)
  return part >= 1 ? 0 : part
}

function daysGauge(now: number, anchor: number, target: number): number {
  if (now >= target) return 0
  const span = target - anchor
  if (!(span > 0)) return 1
  const elapsed = (now - anchor) / span
  if (elapsed <= 0) return 1
  if (elapsed >= 1) return 0
  return 1 - elapsed
}

export function readCountdown(now: number, target: number, anchor: number): Reading {
  const delta = target - now
  let phase: Phase = "now"
  if (delta > 0) phase = "until"
  else if (delta < 0) phase = "since"
  const abs = Math.abs(delta)
  const days = Math.floor(abs / MS.day)
  const hours = Math.floor((abs % MS.day) / MS.hour)
  const minutes = Math.floor((abs % MS.hour) / MS.minute)
  const seconds = Math.floor((abs % MS.minute) / MS.second)
  const gauge = daysGauge(now, anchor, target)

  return {
    phase,
    days,
    hours,
    minutes,
    seconds,
    hoursGauge: (abs % MS.day) / MS.day,
    minutesGauge: (abs % MS.hour) / MS.hour,
    secondsGauge: (abs % MS.minute) / MS.minute,
    daysGauge: gauge,
    approach: delta <= 0 ? 1 : 1 - gauge,
    daysExact: abs / MS.day,
    hoursExact: abs / MS.hour,
  }
}

export function nextNewYear(now: Date): Date {
  const upcoming = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0)
  if (upcoming.getTime() > now.getTime()) return upcoming
  return new Date(now.getFullYear() + 1, 0, 1, 0, 0, 0, 0)
}

export function presetDate(id: PresetId, now: Date): Date {
  switch (id) {
    case "year":
      return nextNewYear(now)
    case "tomorrow":
      return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0)
    case "week":
      return new Date(now.getTime() + 7 * MS.day)
    case "hour":
      return new Date(now.getTime() + MS.hour)
  }
}

export function toLocalInput(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0")
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function parseLocalInput(value: string): Date | null {
  const match = LOCAL_INPUT.exec(value)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const hour = Number(match[4])
  const minute = Number(match[5])
  if (month < 1 || month > 12 || hour > 23 || minute > 59) return null
  const date = new Date(year, month - 1, day, hour, minute, 0, 0)
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day ||
    date.getHours() !== hour ||
    date.getMinutes() !== minute
  ) {
    return null
  }
  return date
}
