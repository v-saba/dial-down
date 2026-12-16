"use client"

import { useEffect, useRef, useState, type RefObject } from "react"
import { ClockFace, type ClockHandle } from "@/components/clock-face"
import { CopyPopup, type CopyFeedback } from "@/components/copy-popup"
import { Dial, type DialHandle } from "@/components/dial"
import type { Mode, Phase } from "@/lib/countdown"

const COPY_LABEL = "Copy current countdown value to clipboard"
const FEEDBACK_MS = 1400

export function CountdownDials({
  mode,
  phase,
  clockRef,
  floatDialRef,
  breakdownRef,
  getCopyValue,
}: {
  mode: Mode
  phase: Phase
  clockRef: RefObject<ClockHandle | null>
  floatDialRef: RefObject<DialHandle | null>
  breakdownRef: RefObject<HTMLParagraphElement | null>
  getCopyValue: () => string | null
}) {
  const [feedback, setFeedback] = useState<CopyFeedback>(null)
  const timerRef = useRef<number | null>(null)
  const counterRef = useRef(0)

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  async function handleCopy() {
    const value = getCopyValue()
    if (value === null) return
    let message = "Copied"
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable")
      await navigator.clipboard.writeText(value)
    } catch {
      message = "Couldn't copy"
    }
    counterRef.current += 1
    setFeedback({ message, id: counterRef.current })
    if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => {
      setFeedback(null)
      timerRef.current = null
    }, FEEDBACK_MS)
  }

  const dial =
    mode === "units" ? (
      <div className="w-full max-w-lg">
        <ClockFace
          ref={clockRef}
          tone={phase}
          onCopy={() => void handleCopy()}
          copyLabel={COPY_LABEL}
        />
      </div>
    ) : (
      <div className="w-full max-w-md">
        <Dial
          ref={floatDialRef}
          label={mode === "days" ? "Days" : "Hours"}
          ticks={10}
          majorEvery={1}
          size="lg"
          tone={phase}
          onCopy={() => void handleCopy()}
          copyLabel={COPY_LABEL}
        />
        <p
          ref={breakdownRef}
          aria-hidden="true"
          className="mt-4 min-h-6 text-center font-mono text-sm text-muted-foreground tabular-nums"
        />
      </div>
    )

  return (
    <div className="relative flex w-full justify-center">
      <CopyPopup feedback={feedback} />
      {dial}
    </div>
  )
}
