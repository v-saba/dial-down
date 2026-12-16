import { useLayoutEffect, useRef, useState, type RefObject } from "react"
import type { ClockHandle } from "@/components/clock-face"
import type { DialHandle } from "@/components/dial"
import { fractionPart, hourHand, readCountdown, type Mode, type Phase } from "@/lib/countdown"
import { clockPhrase, formatDays, formatHours, formatWhole, pad2, spoken } from "@/lib/format"

type CountdownRefs = {
  clockRef: RefObject<ClockHandle | null>
  floatDialRef: RefObject<DialHandle | null>
  breakdownRef: RefObject<HTMLParagraphElement | null>
  liveRef: RefObject<HTMLParagraphElement | null>
}

type UseCountdownArgs = CountdownRefs & {
  targetMs: number | null
  anchor: number
  mode: Mode
  title: string
  viewing: boolean
}

export function useCountdown({
  targetMs,
  anchor,
  mode,
  title,
  viewing,
  clockRef,
  floatDialRef,
  breakdownRef,
  liveRef,
}: UseCountdownArgs): Phase {
  const [phase, setPhase] = useState<Phase>("until")
  const phaseRef = useRef<Phase>("until")
  const titleRef = useRef(title)

  useLayoutEffect(() => {
    titleRef.current = title
  }, [title])

  useLayoutEffect(() => {
    const paintEmpty = () => {
      floatDialRef.current?.paint("—", 0)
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
    let alive = true

    const paint = (announce: boolean) => {
      const reading = readCountdown(Date.now(), momentMs, anchor)
      if (mode === "units") {
        clockRef.current?.paint({
          days: formatWhole(reading.days),
          time: `${pad2(reading.hours)}:${pad2(reading.minutes)}:${pad2(reading.seconds)}`,
          approach: reading.approach,
          hour: hourHand(reading.hoursGauge),
          minute: reading.minutesGauge,
          second: reading.secondsGauge,
        })
      } else if (mode === "days") {
        floatDialRef.current?.paint(formatDays(reading.daysExact), fractionPart(reading.daysExact))
      } else {
        floatDialRef.current?.paint(
          formatHours(reading.hoursExact),
          fractionPart(reading.hoursExact),
        )
      }
      if (breakdownRef.current && mode !== "units") {
        const line = clockPhrase(reading)
        if (breakdownRef.current.textContent !== line) breakdownRef.current.textContent = line
      }
      let phaseChanged = false
      if (phaseRef.current !== reading.phase) {
        const nextPhase = reading.phase
        phaseRef.current = nextPhase
        phaseChanged = true
        queueMicrotask(() => {
          if (alive) setPhase(nextPhase)
        })
      }
      if ((announce || phaseChanged) && liveRef.current) {
        const line = spoken(reading, mode, titleRef.current)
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
      if (document.visibilityState === "visible") paint(false)
    }
    document.addEventListener("visibilitychange", onVisible)
    return () => {
      alive = false
      window.cancelAnimationFrame(frame)
      document.removeEventListener("visibilitychange", onVisible)
    }
  }, [viewing, targetMs, anchor, mode, clockRef, floatDialRef, breakdownRef, liveRef])

  return phase
}
