import type { Mode, Phase, Reading } from "./countdown.ts"

let wholeFormat: Intl.NumberFormat | null = null
let dayFormat: Intl.NumberFormat | null = null
let hourFormat: Intl.NumberFormat | null = null
let momentFormat: Intl.DateTimeFormat | null = null

export function pad2(value: number): string {
  return String(value).padStart(2, "0")
}

export function formatWhole(value: number): string {
  wholeFormat ??= new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 })
  return wholeFormat.format(value)
}

export function formatDays(value: number): string {
  dayFormat ??= new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 6,
    maximumFractionDigits: 6,
  })
  return dayFormat.format(value)
}

export function formatHours(value: number): string {
  hourFormat ??= new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 5,
    maximumFractionDigits: 5,
  })
  return hourFormat.format(value)
}

export function formatMoment(date: Date): string {
  momentFormat ??= new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZoneName: "short",
  })
  return momentFormat.format(date)
}

export function qty(value: number, singular: string): string {
  return `${formatWhole(value)} ${value === 1 ? singular : `${singular}s`}`
}

export function joinParts(parts: string[]): string {
  if (parts.length === 0) return qty(0, "second")
  if (parts.length === 1) return parts[0] ?? qty(0, "second")
  if (parts.length === 2) return `${parts[0]} and ${parts[1]}`
  return `${parts.slice(0, -1).join(", ")}, and ${parts[parts.length - 1]}`
}

export function clockPhrase(reading: Reading): string {
  const parts = [
    reading.days > 0 ? qty(reading.days, "day") : null,
    reading.hours > 0 ? qty(reading.hours, "hour") : null,
    reading.minutes > 0 ? qty(reading.minutes, "minute") : null,
    reading.seconds > 0 || (reading.days === 0 && reading.hours === 0 && reading.minutes === 0)
      ? qty(reading.seconds, "second")
      : null,
  ].filter((part): part is string => part !== null)
  return joinParts(parts)
}

export function momentName(title: string): string {
  const trimmed = title.trim()
  return trimmed || "this moment"
}

export function spoken(reading: Reading, mode: Mode, title: string): string {
  const name = momentName(title)
  if (reading.phase === "now") return `It is ${name}.`
  const relation = reading.phase === "until" ? "until" : "since"
  if (mode === "days") return `${formatDays(reading.daysExact)} days ${relation} ${name}.`
  if (mode === "hours") return `${formatHours(reading.hoursExact)} hours ${relation} ${name}.`
  return `${clockPhrase(reading)} ${relation} ${name}.`
}

export function caption(mode: Mode, phase: Phase | "empty"): string {
  if (phase === "empty") {
    return "Choose a date and time. The dial starts as soon as the moment is set."
  }
  if (phase === "now") return "That's the moment."
  if (mode === "days") {
    return phase === "since"
      ? "Days since that moment, as a decimal. The ring is the fraction."
      : "Days left, as a decimal. The ring is the fraction."
  }
  if (mode === "hours") {
    return phase === "since"
      ? "Hours since that moment, as a decimal. The ring is the fraction."
      : "Hours left, as a decimal. The ring is the fraction."
  }
  if (phase === "since") {
    return "Counting up from that moment. The outer ring is full, and the hands show how long it has been on a 12-hour face."
  }
  return "The outer ring fills from the start until the moment. The hands are the hours, minutes, and seconds on a 12-hour face."
}

export function relationWord(phase: Phase): string {
  if (phase === "since") return "Since"
  if (phase === "now") return "At"
  return "Until"
}

/** Rounds to at most four decimal places and trims trailing zeros. */
export function formatDecimal4(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return "0"
  const fixed = value.toFixed(4)
  const trimmed = fixed.replace(/\.?0+$/, "")
  return trimmed === "" ? "0" : trimmed
}

/** Value copied when the dial is activated, in the active display format. */
export function copyValue(reading: Reading, mode: Mode): string {
  if (mode === "units") {
    return `${reading.days}d ${pad2(reading.hours)}:${pad2(reading.minutes)}:${pad2(reading.seconds)}`
  }
  if (mode === "days") return formatDecimal4(reading.daysExact)
  return formatDecimal4(reading.hoursExact)
}
