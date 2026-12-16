"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { ModePicker } from "@/components/mode-picker"
import { ThemeSwitch } from "@/components/theme-switch"
import type { Mode } from "@/lib/countdown"
import type { SharedCountdown } from "@/lib/share"

export function SharedView({
  shared,
  dials,
  readout,
  mode,
  onModeChange,
}: {
  shared: SharedCountdown
  dials: ReactNode
  readout: ReactNode
  mode: Mode
  onModeChange: (mode: Mode) => void
}) {
  const broken = !shared.ok
  const title = shared.ok ? shared.title : ""

  return (
    <>
      <header className="mb-8 flex items-start justify-between gap-4 sm:mb-10">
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
        <ThemeSwitch />
      </header>

      <section className="flex flex-1 flex-col items-center justify-center gap-6">
        {broken ? null : dials}
        {broken ? null : readout}
        {broken ? null : (
          <div className="flex w-full max-w-xs flex-col gap-2">
            <span id="display-label" className="text-center text-sm font-medium">
              Display
            </span>
            <ModePicker
              mode={mode}
              onChange={onModeChange}
              labelledBy="display-label"
              describedBy="display-help"
            />
          </div>
        )}
        <Link
          href="/"
          className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          Make your own
        </Link>
      </section>
    </>
  )
}
