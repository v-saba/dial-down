"use client"

import { useEffect, useRef, type KeyboardEvent, type Ref } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { MODES, type Mode } from "@/lib/countdown"

export const MODE_OPTIONS: { id: Mode; label: string; name: string }[] = [
  { id: "units", label: "D · H · M · S", name: "Days, hours, minutes, and seconds" },
  { id: "days", label: "Days", name: "Days as a decimal" },
  { id: "hours", label: "Hours", name: "Hours as a decimal" },
]

export function ModePicker({
  mode,
  onChange,
  labelledBy,
  describedBy,
  ref,
}: {
  mode: Mode
  onChange: (mode: Mode) => void
  labelledBy: string
  describedBy?: string
  ref?: Ref<HTMLDivElement>
}) {
  const rootRef = useRef<HTMLDivElement>(null)
  const pending = useRef<Mode | null>(null)
  const index = Math.max(0, MODES.indexOf(mode))

  useEffect(() => {
    const next = pending.current
    if (!next) return
    pending.current = null
    rootRef.current?.querySelector<HTMLButtonElement>(`[data-mode="${next}"]`)?.focus()
  }, [mode])

  function assignRef(node: HTMLDivElement | null) {
    rootRef.current = node
    if (typeof ref === "function") ref(node)
    else if (ref) ref.current = node
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const forward = event.key === "ArrowRight" || event.key === "ArrowDown"
    const backward = event.key === "ArrowLeft" || event.key === "ArrowUp"
    if (!forward && !backward) return
    event.preventDefault()
    const next = MODES[(index + (forward ? 1 : -1) + MODES.length) % MODES.length] ?? "units"
    pending.current = next
    onChange(next)
  }

  return (
    <div
      ref={assignRef}
      role="radiogroup"
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      className="relative grid grid-cols-3 rounded-full bg-muted p-1"
      onKeyDown={onKeyDown}
    >
      <span
        aria-hidden="true"
        className="absolute top-1 bottom-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-full bg-primary shadow-sm motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out"
        style={{ transform: `translateX(${index * 100}%)` }}
      />
      {MODE_OPTIONS.map((option) => {
        const selected = mode === option.id
        return (
          <Button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={option.name}
            data-mode={option.id}
            tabIndex={selected ? 0 : -1}
            variant="ghost"
            onClick={() => onChange(option.id)}
            className={cn(
              "relative z-10 h-11 rounded-full bg-transparent px-2 text-[0.8rem] hover:bg-transparent sm:text-sm",
              selected
                ? "text-primary-foreground hover:text-primary-foreground"
                : "text-foreground/75",
            )}
          >
            {option.label}
          </Button>
        )
      })}
    </div>
  )
}
