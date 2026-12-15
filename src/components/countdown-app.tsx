"use client"

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react"
import Link from "next/link"
import { Moon, Share2, Sun } from "lucide-react"
import { cn } from "cn"
import { Button } from "@/components/ui/button"
import { ClockFace, type ClockHandle } from "@/components/clock-face"
import { Dial, type DialHandle } from "@/components/dial"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ModePicker } from "@/components/mode-picker"
import { ShareDialog } from "@/components/share-dialog"
import {
  fractionPart,
  hourHand,
  parseLocalInput,
  presetDate,
  readCountdown,
  toLocalInput,
  type Mode,
  type Phase,
  type PresetId,
  type Reading,
} from "@/lib/countdown"
import {
  EMPTY_SETTINGS,
  getServerSnapshot,
  getSnapshot,
  persistDefaultSettings,
  subscribeSettings,
  updateSettings,
} from "@/lib/settings"
import { applyTheme, readTheme, subscribeTheme, THEME_KEY, type Theme } from "@/lib/theme"
import type { SharePayload } from "@/lib/share"

const PRESETS: { id: PresetId; label: string }[] = [
  { id: "year", label: "New Year" },
  { id: "tomorrow", label: "Tomorrow" },
  { id: "week", label: "One week" },
  { id: "hour", label: "One hour" },
]

const PRESET_TITLES = new Set(PRESETS.map((preset) => preset.label))

export type SharedCountdown = { ok: false } | ({ ok: true } & SharePayload)

function pad2(value: number): string {
  return String(value).padStart(2, "0")
}

let wholeFormat: Intl.NumberFormat | null = null
let dayFormat: Intl.NumberFormat | null = null
let hourFormat: Intl.NumberFormat | null = null
let momentFormat: Intl.DateTimeFormat | null = null

function formatWhole(value: number): string {
  wholeFormat ??= new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 })
  return wholeFormat.format(value)
}

function formatDays(value: number): string {
  dayFormat ??= new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 6,
    maximumFractionDigits: 6,
  })
  return dayFormat.format(value)
}

function formatHours(value: number): string {
  hourFormat ??= new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 5,
    maximumFractionDigits: 5,
  })
  return hourFormat.format(value)
}

function formatMoment(date: Date): string {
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

function qty(value: number, singular: string): string {
  return `${formatWhole(value)} ${value === 1 ? singular : `${singular}s`}`
}

function joinParts(parts: string[]): string {
  if (parts.length === 0) return qty(0, "second")
  if (parts.length === 1) return parts[0] ?? qty(0, "second")
  if (parts.length === 2) return `${parts[0]} and ${parts[1]}`
  return `${parts.slice(0, -1).join(", ")}, and ${parts[parts.length - 1]}`
}

function clockPhrase(reading: Reading): string {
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

function momentName(title: string): string {
  const trimmed = title.trim()
  return trimmed || "this moment"
}

function spoken(reading: Reading, mode: Mode, title: string): string {
  const name = momentName(title)
  if (reading.phase === "now") return `It is ${name}.`
  const relation = reading.phase === "until" ? "until" : "since"
  if (mode === "days") return `${formatDays(reading.daysExact)} days ${relation} ${name}.`
  if (mode === "hours") return `${formatHours(reading.hoursExact)} hours ${relation} ${name}.`
  return `${clockPhrase(reading)} ${relation} ${name}.`
}

function caption(mode: Mode, phase: Phase | "empty"): string {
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

function ThemeSwitch() {
  const theme = useSyncExternalStore(subscribeTheme, readTheme, () => "dark" as const)

  useLayoutEffect(() => {
    applyTheme(readTheme(), false)
    const media = window.matchMedia("(prefers-color-scheme: dark)")
    const onChange = () => {
      try {
        if (localStorage.getItem(THEME_KEY)) return
      } catch {
        return
      }
      applyTheme(media.matches ? "dark" : "light", false)
    }
    media.addEventListener("change", onChange)
    return () => media.removeEventListener("change", onChange)
  }, [])

  const options: { id: Theme; label: string; icon: typeof Sun }[] = [
    { id: "light", label: "Light theme", icon: Sun },
    { id: "dark", label: "Dark theme", icon: Moon },
  ]

  return (
    <div
      role="radiogroup"
      aria-label="Color theme"
      className="flex shrink-0 rounded-full border border-border bg-muted p-0.5"
    >
      {options.map((option) => {
        const selected = theme === option.id
        const Icon = option.icon
        return (
          <Button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={option.label}
            variant="ghost"
            size="icon"
            onClick={() => applyTheme(option.id, true)}
            className={cn(
              "size-8 rounded-full hover:bg-transparent",
              selected ? "bg-background text-dial hover:text-dial" : "bg-transparent text-muted-foreground",
            )}
          >
            <Icon />
          </Button>
        )
      })}
    </div>
  )
}

function relationWord(phase: Phase): string {
  if (phase === "since") return "Since"
  if (phase === "now") return "At"
  return "Until"
}

export function CountdownApp({ shared }: { shared?: SharedCountdown }) {
  const viewing = shared != null
  const settings = useSyncExternalStore(subscribeSettings, getSnapshot, getServerSnapshot)
  const ready = viewing || settings !== EMPTY_SETTINGS
  const title = shared?.ok ? shared.title : viewing ? "" : settings.title
  const mode = shared?.ok ? shared.mode : settings.mode
  const anchor = shared?.ok ? shared.anchorMs : settings.anchor
  const target = viewing ? "" : settings.target
  const targetMs = shared?.ok
    ? shared.targetMs
    : viewing
      ? null
      : ready
        ? (parseLocalInput(settings.target)?.getTime() ?? null)
        : null
  const [phase, setPhase] = useState<Phase>("until")

  const titleRef = useRef(title)
  const phaseRef = useRef(phase)

  const clockRef = useRef<ClockHandle>(null)
  const floatDial = useRef<DialHandle>(null)
  const breakdownRef = useRef<HTMLParagraphElement>(null)
  const liveRef = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    if (viewing) return
    persistDefaultSettings()
  }, [viewing])

  useLayoutEffect(() => {
    titleRef.current = title
  }, [title])

  useEffect(() => {
    if (!ready) return
    const name = title.trim()
    document.title = name && name !== "Countdown" ? `${name} · Countdown` : "Countdown"
  }, [ready, title])

  useLayoutEffect(() => {
    const paintEmpty = () => {
      floatDial.current?.paint("—", 0)
      clockRef.current?.paint({
        days: "—",
        time: "—",
        approach: 0,
        hour: 0,
        minute: 0,
        second: 0,
      })
      if (breakdownRef.current) breakdownRef.current.textContent = ""
    }

    if (targetMs == null) {
      paintEmpty()
      if (liveRef.current) {
        liveRef.current.textContent = viewing ? "" : "Choose a date and time."
      }
      return
    }

    const momentMs = targetMs
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    let frame = 0
    let lastPaint = 0
    let lastSpoken = 0
    let alive = true

    const paint = (forceSpeak: boolean) => {
      const reading = readCountdown(Date.now(), momentMs, anchor)
      const currentMode = mode
      if (currentMode === "units") {
        clockRef.current?.paint({
          days: formatWhole(reading.days),
          time: `${pad2(reading.hours)}:${pad2(reading.minutes)}:${pad2(reading.seconds)}`,
          approach: reading.approach,
          hour: hourHand(reading.hoursGauge),
          minute: reading.minutesGauge,
          second: reading.secondsGauge,
        })
      } else if (currentMode === "days") {
        floatDial.current?.paint(formatDays(reading.daysExact), fractionPart(reading.daysExact))
      } else {
        floatDial.current?.paint(formatHours(reading.hoursExact), fractionPart(reading.hoursExact))
      }
      if (breakdownRef.current && currentMode !== "units") {
        const line = clockPhrase(reading)
        if (breakdownRef.current.textContent !== line) breakdownRef.current.textContent = line
      }
      if (phaseRef.current !== reading.phase) {
        const nextPhase = reading.phase
        phaseRef.current = nextPhase
        queueMicrotask(() => {
          if (!alive) return
          setPhase(nextPhase)
        })
      }
      const nowMs = Date.now()
      if (liveRef.current && (forceSpeak || nowMs - lastSpoken >= 1000)) {
        lastSpoken = nowMs
        const line = spoken(reading, currentMode, titleRef.current)
        if (liveRef.current.textContent !== line) liveRef.current.textContent = line
      }
    }

    const loop = (time: number) => {
      if (!motion.matches || time - lastPaint >= 1000) {
        lastPaint = time
        paint(false)
      }
      frame = window.requestAnimationFrame(loop)
    }

    paint(true)
    frame = window.requestAnimationFrame(loop)
    const onVisible = () => {
      if (document.visibilityState === "visible") paint(true)
    }
    document.addEventListener("visibilitychange", onVisible)
    return () => {
      alive = false
      window.cancelAnimationFrame(frame)
      document.removeEventListener("visibilitychange", onVisible)
    }
  }, [viewing, targetMs, anchor, mode])

  const targetDate = targetMs == null ? null : new Date(targetMs)
  const shownPhase: Phase | "empty" = targetDate ? phase : "empty"
  const startedValue = ready && !viewing ? toLocalInput(new Date(anchor)) : ""
  const startIsAfter = shownPhase === "until" && targetMs != null && anchor >= targetMs

  function onTargetChange(value: string) {
    updateSettings({ target: value })
  }

  function onStartChange(value: string) {
    const parsed = parseLocalInput(value)
    if (!parsed) return
    updateSettings({ anchor: parsed.getTime() })
  }

  function choosePreset(id: PresetId) {
    const now = new Date()
    const preset = PRESETS.find((item) => item.id === id)
    updateSettings((current) => {
      const trimmed = current.title.trim()
      const nextTitle =
        preset && (trimmed === "" || PRESET_TITLES.has(trimmed)) ? preset.label : current.title
      return {
        ...current,
        title: nextTitle,
        target: toLocalInput(presetDate(id, now)),
        anchor: parseLocalInput(toLocalInput(now))?.getTime() ?? now.getTime(),
      }
    })
  }

  const dials =
    !ready || (shared != null && !shared.ok) ? (
      <div className="min-h-[18rem] w-full" aria-hidden="true" />
    ) : mode === "units" ? (
      <div className="mx-auto w-full max-w-lg">
        <ClockFace ref={clockRef} tone={phase} />
      </div>
    ) : (
      <div className="w-full max-w-md">
        <Dial
          ref={floatDial}
          label={mode === "days" ? "Days" : "Hours"}
          ticks={10}
          majorEvery={1}
          size="lg"
          tone={phase}
        />
        <p
          ref={breakdownRef}
          aria-hidden="true"
          className="mt-4 min-h-6 text-center font-mono text-sm text-muted-foreground tabular-nums"
        />
      </div>
    )

  const readout = (
    <div className="flex max-w-md flex-col items-center gap-2 text-center">
      <p id="display-help" className="min-h-12 text-sm leading-relaxed text-muted-foreground">
        {ready && !(shared != null && !shared.ok) ? caption(mode, shownPhase) : "\u00a0"}
      </p>
      {targetDate ? (
        <p className="text-sm text-foreground">
          <span className="text-muted-foreground">{relationWord(phase)}</span>{" "}
          <time dateTime={targetDate.toISOString()}>{formatMoment(targetDate)}</time>
        </p>
      ) : null}
      {shared?.ok ? (
        <p className="text-sm text-foreground">
          <span className="text-muted-foreground">Started</span>{" "}
          <time dateTime={new Date(anchor).toISOString()}>{formatMoment(new Date(anchor))}</time>
        </p>
      ) : null}
    </div>
  )

  const broken = shared != null && !shared.ok

  return (
    <div className="flex flex-1 flex-col">
      <div
        aria-hidden="true"
        className="h-0.5 w-full bg-[linear-gradient(90deg,#a39ef5,#5bbef9_48%,#94faf2)]"
      />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-5 py-8 sm:px-8 sm:py-12">
        <header className="mb-8 flex items-start justify-between gap-4 sm:mb-10">
          {viewing ? (
            <div className="min-w-0 max-w-xl flex-1">
              <p className="text-xs font-medium uppercase tracking-[0.22em] text-muted-foreground">
                Countdown
              </p>
              <h1 className="mt-3 text-3xl font-medium tracking-tight md:text-4xl">
                {broken ? "Countdown" : title.trim() || "Countdown"}
              </h1>
              {broken ? (
                <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
                  This link is missing a start or a moment.
                </p>
              ) : null}
            </div>
          ) : (
            <div className="min-w-0 max-w-xl flex-1">
              <h1 className="text-xs font-medium uppercase tracking-[0.22em] text-muted-foreground">
                Countdown
              </h1>
              <Label htmlFor="moment-name" className="sr-only">
                Name
              </Label>
              <Input
                id="moment-name"
                value={title}
                maxLength={80}
                autoComplete="off"
                placeholder="Name this moment"
                onChange={(event) => updateSettings({ title: event.target.value })}
                className="mt-3 h-auto rounded-none border-0 border-b border-transparent bg-transparent px-0 py-1 text-3xl font-medium tracking-tight shadow-none md:text-4xl md:bg-transparent dark:bg-transparent focus-visible:border-ring focus-visible:ring-0"
              />
              <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
                A dial for the time between a start and a moment you choose.
              </p>
            </div>
          )}
          <ThemeSwitch />
        </header>

        {viewing ? (
          <section className="flex flex-1 flex-col items-center justify-center gap-6">
            {broken ? null : dials}
            {broken ? null : readout}
            <Link
              href="/"
              className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              Make your own
            </Link>
          </section>
        ) : (
          <div className="grid flex-1 items-center gap-10 lg:grid-cols-[minmax(16rem,22rem)_minmax(0,1fr)] lg:gap-16">
            <section className="order-2 flex flex-col gap-6 lg:order-1">
              <div className="flex flex-col gap-2">
                <Label htmlFor="moment-start">Started</Label>
                <Input
                  id="moment-start"
                  type="datetime-local"
                  value={startedValue}
                  step={60}
                  aria-describedby="start-help"
                  onChange={(event) => onStartChange(event.target.value)}
                  className="h-11 bg-card text-base md:text-base dark:bg-card"
                />
                <p id="start-help" className="text-sm leading-relaxed text-muted-foreground">
                  {startIsAfter
                    ? "This is after the moment, so the outer ring stays empty."
                    : "On the clock, the outer ring fills from here until the moment."}
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="moment-time">Moment</Label>
                <Input
                  id="moment-time"
                  type="datetime-local"
                  value={target}
                  step={60}
                  onChange={(event) => onTargetChange(event.target.value)}
                  className="h-11 bg-card text-base md:text-base dark:bg-card"
                />
              </div>

              <div className="flex flex-col gap-2">
                <span id="display-label" className="text-sm font-medium">
                  Display
                </span>
                <ModePicker
                  mode={mode}
                  onChange={(next) => updateSettings({ mode: next })}
                  labelledBy="display-label"
                  describedBy="display-help"
                />
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-sm font-medium">Shortcuts</span>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Shortcuts">
                  {PRESETS.map((preset) => (
                    <Button
                      key={preset.id}
                      type="button"
                      variant="outline"
                      className="h-10 px-3"
                      onClick={() => choosePreset(preset.id)}
                    >
                      {preset.label}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-sm font-medium">Share</span>
                {targetMs == null ? (
                  <Button type="button" variant="outline" className="h-10 w-fit px-3" disabled>
                    <Share2 />
                    Share
                  </Button>
                ) : (
                  <div className="w-fit">
                    <ShareDialog title={title} targetMs={targetMs} anchorMs={anchor} mode={mode} />
                  </div>
                )}
              </div>
            </section>

            <section className="order-1 flex flex-col items-center justify-center gap-6 lg:order-2 lg:min-h-[32rem]">
              {dials}
              {readout}
            </section>
          </div>
        )}
        <p ref={liveRef} className="sr-only" aria-live="polite" />
      </main>
    </div>
  )
}
