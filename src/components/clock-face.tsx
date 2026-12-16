"use client"

import { useImperativeHandle, useLayoutEffect, useRef, type Ref } from "react"
import { cn } from "@/lib/utils"
import { clamp01, type Phase } from "@/lib/countdown"

const OUTER_RADIUS = 44
const OUTER_CIRCUMFERENCE = 2 * Math.PI * OUTER_RADIUS

export type ClockPaint = {
  days: string
  time: string
  approach: number
  hour: number
  minute: number
  second: number
}

export type ClockHandle = {
  paint: (state: ClockPaint) => void
}

const EMPTY: ClockPaint = {
  days: "—",
  time: "—",
  approach: 0,
  hour: 0,
  minute: 0,
  second: 0,
}

function turn(value: number): string {
  if (!Number.isFinite(value)) return "0"
  const wrapped = value % 1
  const safe = wrapped < 0 ? wrapped + 1 : wrapped
  return String(safe * 360)
}

function ClockTicks() {
  const marks = []
  for (let index = 0; index < 60; index += 1) {
    const cardinal = index % 15 === 0
    const major = index % 5 === 0
    const angle = (index / 60) * Math.PI * 2 - Math.PI / 2
    const inner = cardinal ? 31.4 : major ? 33.6 : 35.8
    const outer = 38.4
    marks.push(
      <line
        key={index}
        x1={50 + Math.cos(angle) * inner}
        y1={50 + Math.sin(angle) * inner}
        x2={50 + Math.cos(angle) * outer}
        y2={50 + Math.sin(angle) * outer}
        strokeWidth={index === 0 ? 1.15 : cardinal ? 0.85 : major ? 0.55 : 0.32}
        strokeLinecap="round"
        className={
          index === 0 ? "stroke-dial" : major ? "stroke-foreground/50" : "stroke-foreground/20"
        }
      />,
    )
  }
  return <g>{marks}</g>
}

export function ClockFace({
  tone = "until",
  ref,
  onCopy,
  copyLabel = "Copy current countdown value to clipboard",
}: {
  tone?: Phase
  ref?: Ref<ClockHandle>
  onCopy?: () => void
  copyLabel?: string
}) {
  const daysRef = useRef<HTMLSpanElement>(null)
  const timeRef = useRef<HTMLSpanElement>(null)
  const arcRef = useRef<SVGCircleElement>(null)
  const softRef = useRef<SVGCircleElement>(null)
  const hourRef = useRef<SVGGElement>(null)
  const minuteRef = useRef<SVGGElement>(null)
  const secondRef = useRef<SVGGElement>(null)
  const last = useRef<ClockPaint>(EMPTY)

  const apply = (state: ClockPaint) => {
    const days = daysRef.current
    if (days) {
      if (days.textContent !== state.days) days.textContent = state.days
      days.dataset.ready = "true"
      days.dataset.long = state.days.length > 5 ? "true" : "false"
    }
    const time = timeRef.current
    if (time && time.textContent !== state.time) time.textContent = state.time
    const offset = String(OUTER_CIRCUMFERENCE * (1 - clamp01(state.approach)))
    if (arcRef.current) arcRef.current.style.strokeDashoffset = offset
    if (softRef.current) softRef.current.style.strokeDashoffset = offset
    hourRef.current?.setAttribute("transform", `rotate(${turn(state.hour)} 50 50)`)
    minuteRef.current?.setAttribute("transform", `rotate(${turn(state.minute)} 50 50)`)
    secondRef.current?.setAttribute("transform", `rotate(${turn(state.second)} 50 50)`)
  }

  useImperativeHandle(ref, () => ({
    paint(state: ClockPaint) {
      last.current = state
      apply(state)
    },
  }))

  useLayoutEffect(() => {
    apply(last.current)
  })

  const toneClass =
    tone === "until" ? "text-dial" : tone === "since" ? "text-elapsed" : "text-muted-foreground"

  return (
    <div className="clock w-full">
      <div className="relative aspect-square w-full">
      <svg
        viewBox="0 0 100 100"
        className={cn("absolute inset-0 h-full w-full", toneClass)}
        aria-hidden="true"
        shapeRendering="geometricPrecision"
      >
        <circle cx="50" cy="50" r="39.2" className="fill-foreground/[0.035]" />
        <circle
          cx="50"
          cy="50"
          r={OUTER_RADIUS}
          fill="none"
          strokeWidth="3.3"
          className="stroke-foreground/12"
        />
        <circle
          ref={softRef}
          cx="50"
          cy="50"
          r={OUTER_RADIUS}
          fill="none"
          stroke="currentColor"
          strokeWidth="5.2"
          strokeDasharray={OUTER_CIRCUMFERENCE}
          strokeDashoffset={OUTER_CIRCUMFERENCE}
          transform="rotate(-90 50 50)"
          className="opacity-25"
        />
        <circle
          ref={arcRef}
          cx="50"
          cy="50"
          r={OUTER_RADIUS}
          fill="none"
          stroke="currentColor"
          strokeWidth="3.3"
          strokeLinecap="round"
          strokeDasharray={OUTER_CIRCUMFERENCE}
          strokeDashoffset={OUTER_CIRCUMFERENCE}
          transform="rotate(-90 50 50)"
        />
        <circle cx="50" cy="50" r="39.2" fill="none" strokeWidth="0.45" className="stroke-foreground/15" />
        <ClockTicks />
        <text x="50" y="23.6" textAnchor="middle" fontSize="3.4" className="fill-foreground/55">
          12
        </text>
        <text x="76.8" y="51.2" textAnchor="middle" fontSize="3.4" className="fill-foreground/55">
          3
        </text>
        <text x="50" y="78.4" textAnchor="middle" fontSize="3.4" className="fill-foreground/55">
          6
        </text>
        <text x="23.2" y="51.2" textAnchor="middle" fontSize="3.4" className="fill-foreground/55">
          9
        </text>
        <g ref={hourRef}>
          <line
            x1="50"
            y1="50"
            x2="50"
            y2="26"
            className="stroke-foreground"
            strokeWidth="2.15"
            strokeLinecap="round"
          />
        </g>
        <g ref={minuteRef}>
          <line
            x1="50"
            y1="50"
            x2="50"
            y2="16.5"
            className="stroke-foreground"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
        </g>
        <g ref={secondRef}>
          <line
            x1="50"
            y1="62"
            x2="50"
            y2="14.5"
            stroke="currentColor"
            strokeWidth="0.7"
            strokeLinecap="round"
          />
        </g>
        <circle cx="50" cy="50" r="1.7" className="fill-foreground" />
        <circle cx="50" cy="50" r="0.7" fill="currentColor" />
      </svg>
      {onCopy ? (
        <button
          type="button"
          aria-label={copyLabel}
          onClick={onCopy}
          className="absolute inset-0 z-10 cursor-pointer rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        />
      ) : null}
      </div>
      <div className="mt-4 flex flex-col items-center">
        <span ref={daysRef} className="clock-days text-foreground">
          —
        </span>
        <span className="clock-unit text-muted-foreground">Days</span>
        <span ref={timeRef} className="clock-time text-foreground">
          —
        </span>
      </div>
    </div>
  )
}
