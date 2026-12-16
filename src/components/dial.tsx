"use client"

import { useImperativeHandle, useLayoutEffect, useRef, type Ref } from "react"
import { cn } from "@/lib/utils"
import { clamp01, type Phase } from "@/lib/countdown"

const RADIUS = 34
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export type DialHandle = {
  paint: (text: string, fraction: number) => void
}

type DialProps = {
  label: string
  ticks: number
  majorEvery: number
  size?: "md" | "lg"
  tone?: Phase
  ref?: Ref<DialHandle>
  onCopy?: () => void
  copyLabel?: string
}

function TickMarks({ ticks, majorEvery }: { ticks: number; majorEvery: number }) {
  const marks = []
  for (let index = 0; index < ticks; index += 1) {
    const major = index % majorEvery === 0
    const angle = (index / ticks) * Math.PI * 2 - Math.PI / 2
    const inner = major ? 39.2 : 41.6
    const outer = 45.4
    marks.push(
      <line
        key={index}
        x1={50 + Math.cos(angle) * inner}
        y1={50 + Math.sin(angle) * inner}
        x2={50 + Math.cos(angle) * outer}
        y2={50 + Math.sin(angle) * outer}
        strokeWidth={index === 0 ? 1.15 : major ? 0.7 : 0.38}
        strokeLinecap="round"
        className={
          index === 0
            ? "stroke-dial"
            : major
              ? "stroke-foreground/45"
              : "stroke-foreground/18"
        }
      />,
    )
  }
  return <g>{marks}</g>
}

export function Dial({
  label,
  ticks,
  majorEvery,
  size = "md",
  tone = "until",
  ref,
  onCopy,
  copyLabel = "Copy current countdown value to clipboard",
}: DialProps) {
  const valueRef = useRef<HTMLSpanElement>(null)
  const arcRef = useRef<SVGCircleElement>(null)
  const softRef = useRef<SVGCircleElement>(null)
  const handRef = useRef<SVGGElement>(null)
  const last = useRef({ text: "—", fraction: 0 })

  const apply = (text: string, fraction: number) => {
    const safe = clamp01(fraction)
    const value = valueRef.current
    if (value) {
      if (value.textContent !== text) value.textContent = text
      value.dataset.ready = "true"
      value.dataset.long = text.length > 10 ? "true" : "false"
    }
    const offset = String(CIRCUMFERENCE * (1 - safe))
    if (arcRef.current) arcRef.current.style.strokeDashoffset = offset
    if (softRef.current) softRef.current.style.strokeDashoffset = offset
    handRef.current?.setAttribute("transform", `rotate(${safe * 360} 50 50)`)
  }

  useImperativeHandle(ref, () => ({
    paint(text: string, fraction: number) {
      last.current = { text, fraction }
      apply(text, fraction)
    },
  }))

  useLayoutEffect(() => {
    apply(last.current.text, last.current.fraction)
  })

  const stroke = size === "lg" ? 1.45 : 1.85
  const toneClass =
    tone === "until" ? "text-dial" : tone === "since" ? "text-elapsed" : "text-muted-foreground"

  return (
    <div
      className="dial relative aspect-square w-full"
      data-size={size}
    >
      <svg
        viewBox="0 0 100 100"
        className={cn("absolute inset-0 h-full w-full", toneClass)}
        aria-hidden="true"
        shapeRendering="geometricPrecision"
      >
        <circle cx="50" cy="50" r="46.6" className="fill-foreground/[0.035]" />
        <circle
          cx="50"
          cy="50"
          r={RADIUS}
          fill="none"
          strokeWidth={stroke}
          className="stroke-foreground/12"
        />
        <TickMarks ticks={ticks} majorEvery={majorEvery} />
        <circle
          ref={softRef}
          cx="50"
          cy="50"
          r={RADIUS}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke + 2.1}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE}
          transform="rotate(-90 50 50)"
          className="opacity-30"
        />
        <circle
          ref={arcRef}
          cx="50"
          cy="50"
          r={RADIUS}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE}
          transform="rotate(-90 50 50)"
        />
        <g ref={handRef}>
          <line
            x1="50"
            y1="20.2"
            x2="50"
            y2="12.2"
            stroke="currentColor"
            strokeWidth="1.15"
            strokeLinecap="round"
          />
          <circle cx="50" cy="12.2" r="1.2" fill="currentColor" />
        </g>
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span ref={valueRef} className="dial-value text-foreground">
          —
        </span>
        <span
          className={cn(
            "mt-1 font-medium uppercase tracking-[0.18em] text-muted-foreground",
            size === "lg" ? "text-xs" : "text-[0.62rem]",
          )}
        >
          {label}
        </span>
      </div>
      {onCopy ? (
        <button
          type="button"
          aria-label={copyLabel}
          onClick={onCopy}
          className="absolute inset-0 z-10 cursor-pointer rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        />
      ) : null}
    </div>
  )
}
