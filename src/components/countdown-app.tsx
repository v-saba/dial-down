"use client"

import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import { CountdownDials } from "@/components/countdown-dials"
import { CountdownEditor, PRESETS } from "@/components/countdown-editor"
import { GradientBar } from "@/components/gradient-bar"
import { SharedView } from "@/components/shared-view"
import type { ClockHandle } from "@/components/clock-face"
import type { DialHandle } from "@/components/dial"
import { useCountdown } from "@/hooks/use-countdown"
import { useHydrated } from "@/hooks/use-hydrated"
import {
  parseLocalInput,
  presetDate,
  readCountdown,
  toLocalInput,
  type Mode,
  type PresetId,
} from "@/lib/countdown"
import { caption, copyValue, formatMoment, relationWord } from "@/lib/format"
import type { SharedCountdown } from "@/lib/share"
import {
  EMPTY_SETTINGS,
  getServerSnapshot,
  getSnapshot,
  persistDefaultSettings,
  subscribeSettings,
  updateSettings,
} from "@/lib/settings"

const PRESET_TITLES = new Set(PRESETS.map((preset) => preset.label))

export type { SharedCountdown }

export function CountdownApp({ shared }: { shared?: SharedCountdown }) {
  const viewing = shared != null
  const broken = shared != null && !shared.ok
  const settings = useSyncExternalStore(subscribeSettings, getSnapshot, getServerSnapshot)
  const ready = viewing || settings !== EMPTY_SETTINGS
  const title = shared?.ok ? shared.title : viewing ? "" : settings.title
  const suggestedMode: Mode = shared?.ok ? shared.mode : "units"
  const [sharedChoice, setSharedChoice] = useState<{ suggested: Mode; mode: Mode }>(() => ({
    suggested: suggestedMode,
    mode: suggestedMode,
  }))
  const sharedMode = sharedChoice.suggested === suggestedMode ? sharedChoice.mode : suggestedMode
  const mode: Mode = shared?.ok ? sharedMode : viewing ? "units" : settings.mode
  const anchor = shared?.ok ? shared.anchorMs : viewing ? 0 : settings.anchor
  const target = viewing ? "" : settings.target
  const targetMs = shared?.ok
    ? shared.targetMs
    : viewing
      ? null
      : ready
        ? (parseLocalInput(settings.target)?.getTime() ?? null)
        : null
  const hydrated = useHydrated()

  const clockRef = useRef<ClockHandle>(null)
  const floatDialRef = useRef<DialHandle>(null)
  const breakdownRef = useRef<HTMLParagraphElement>(null)
  const liveRef = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    if (viewing) return
    persistDefaultSettings()
  }, [viewing])

  useEffect(() => {
    if (!ready) return
    const name = title.trim()
    document.title = name && name !== "Countdown" ? `${name} · Countdown` : "Countdown"
  }, [ready, title])

  const phase = useCountdown({
    targetMs,
    anchor,
    mode,
    title,
    viewing,
    clockRef,
    floatDialRef,
    breakdownRef,
    liveRef,
  })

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

  function getCopyValue(): string | null {
    if (targetMs == null) return null
    return copyValue(readCountdown(Date.now(), targetMs, anchor), mode)
  }

  const showDials = ready && !broken
  const dials = showDials ? (
    <CountdownDials
      mode={mode}
      phase={phase}
      clockRef={clockRef}
      floatDialRef={floatDialRef}
      breakdownRef={breakdownRef}
      getCopyValue={getCopyValue}
    />
  ) : (
    <div className="min-h-[18rem] w-full" aria-hidden="true" />
  )

  const targetDate = targetMs == null ? null : new Date(targetMs)
  const shownPhase = targetDate ? phase : "empty"

  const readout = (
    <div className="flex max-w-md flex-col items-center gap-2 text-center">
      <p id="display-help" className="min-h-12 text-sm leading-relaxed text-muted-foreground">
        {showDials ? caption(mode, shownPhase) : " "}
      </p>
      {targetDate ? (
        <p className="text-sm text-foreground">
          <span className="text-muted-foreground">{relationWord(phase)}</span>{" "}
          <time dateTime={targetDate.toISOString()}>
            {hydrated ? formatMoment(targetDate) : ""}
          </time>
        </p>
      ) : null}
      {shared?.ok ? (
        <p className="text-sm text-foreground">
          <span className="text-muted-foreground">Started</span>{" "}
          <time dateTime={new Date(anchor).toISOString()}>
            {hydrated ? formatMoment(new Date(anchor)) : ""}
          </time>
        </p>
      ) : null}
    </div>
  )

  return (
    <div className="flex flex-1 flex-col">
      <GradientBar />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-5 py-8 sm:px-8 sm:py-12">
        {shared ? (
          <SharedView
            shared={shared}
            dials={dials}
            readout={readout}
            mode={mode}
            onModeChange={(next) => setSharedChoice({ suggested: suggestedMode, mode: next })}
          />
        ) : (
          <CountdownEditor
            ready={ready}
            title={title}
            target={target}
            targetMs={targetMs}
            anchor={anchor}
            mode={mode}
            shownPhase={shownPhase}
            dials={dials}
            readout={readout}
            onTitleChange={(value) => updateSettings({ title: value })}
            onTargetChange={(value) => updateSettings({ target: value })}
            onStartChange={(anchorMs) => updateSettings({ anchor: anchorMs })}
            onModeChange={(next) => updateSettings({ mode: next })}
            onPreset={choosePreset}
          />
        )}
        <p ref={liveRef} className="sr-only" aria-live="polite" />
      </main>
    </div>
  )
}
