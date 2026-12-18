"use client"

import { useState, type ReactNode } from "react"
import { Share2 } from "lucide-react"
import { ThemeSwitch } from "@/components/theme-switch"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ModePicker } from "@/components/mode-picker"
import { ShareDialog } from "@/components/share-dialog"
import {
  parseLocalInput,
  toLocalInput,
  type Mode,
  type Phase,
  type PresetId,
} from "@/lib/countdown"

export const PRESETS: { id: PresetId; label: string }[] = [
  { id: "year", label: "New Year" },
  { id: "tomorrow", label: "Tomorrow" },
  { id: "week", label: "One week" },
  { id: "hour", label: "One hour" },
]

export function CountdownEditor({
  ready,
  title,
  target,
  targetMs,
  anchor,
  mode,
  shownPhase,
  dials,
  readout,
  onTitleChange,
  onTargetChange,
  onStartChange,
  onModeChange,
  onPreset,
}: {
  ready: boolean
  title: string
  target: string
  targetMs: number | null
  anchor: number
  mode: Mode
  shownPhase: Phase | "empty"
  dials: ReactNode
  readout: ReactNode
  onTitleChange: (value: string) => void
  onTargetChange: (value: string) => void
  onStartChange: (anchorMs: number) => void
  onModeChange: (mode: Mode) => void
  onPreset: (id: PresetId) => void
}) {
  const [startDraft, setStartDraft] = useState<string | null>(null)
  const [targetDraft, setTargetDraft] = useState<string | null>(null)

  const startedValue = ready ? toLocalInput(new Date(anchor)) : ""
  const startValue = startDraft ?? startedValue
  const targetValue = targetDraft ?? target
  const startIsAfter = shownPhase === "until" && targetMs != null && anchor >= targetMs

  function onStartInput(value: string) {
    setStartDraft(value)
    const parsed = parseLocalInput(value)
    if (parsed) onStartChange(parsed.getTime())
  }

  function onTargetInput(value: string) {
    setTargetDraft(value)
    if (parseLocalInput(value)) onTargetChange(value)
  }

  return (
    <>
      <header className="mb-8 flex items-start justify-between gap-4 sm:mb-10">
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
            onChange={(event) => onTitleChange(event.target.value)}
            className="mt-3 h-auto rounded-none border-0 border-b border-transparent bg-transparent px-0 py-1 text-3xl font-medium tracking-tight shadow-none md:text-4xl md:bg-transparent dark:bg-transparent focus-visible:border-ring focus-visible:ring-0"
          />
          <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
            A dial for the time between a start and a moment you choose.
          </p>
        </div>
        <ThemeSwitch />
      </header>

      <div className="grid flex-1 items-center gap-10 lg:grid-cols-[minmax(16rem,22rem)_minmax(0,1fr)] lg:gap-16">
        <section className="order-2 flex flex-col gap-6 lg:order-1">
          <div className="flex flex-col gap-2">
            <Label htmlFor="moment-start">Started</Label>
            <Input
              id="moment-start"
              type="datetime-local"
              value={startValue}
              step={60}
              aria-describedby="start-help"
              onChange={(event) => onStartInput(event.target.value)}
              onBlur={() => setStartDraft(null)}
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
              value={targetValue}
              step={60}
              onChange={(event) => onTargetInput(event.target.value)}
              onBlur={() => setTargetDraft(null)}
              className="h-11 bg-card text-base md:text-base dark:bg-card"
            />
          </div>

          <div className="flex flex-col gap-2">
            <span id="display-label" className="text-sm font-medium">
              Display
            </span>
            <ModePicker
              mode={mode}
              onChange={onModeChange}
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
                  onClick={() => onPreset(preset.id)}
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
    </>
  )
}
