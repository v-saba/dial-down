"use client"

import { useEffect, useLayoutEffect, useRef, useSyncExternalStore, type KeyboardEvent } from "react"
import { Moon, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"
import { applyTheme, readTheme, subscribeTheme, THEME_KEY, type Theme } from "@/lib/theme"
import { cn } from "@/lib/utils"

const OPTIONS: { id: Theme; label: string; icon: typeof Sun }[] = [
  { id: "light", label: "Light theme", icon: Sun },
  { id: "dark", label: "Dark theme", icon: Moon },
]

export function ThemeSwitch() {
  const theme = useSyncExternalStore(subscribeTheme, readTheme, () => "dark" as const)
  const rootRef = useRef<HTMLDivElement>(null)
  const pending = useRef<Theme | null>(null)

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

  useEffect(() => {
    const next = pending.current
    if (!next) return
    pending.current = null
    rootRef.current?.querySelector<HTMLButtonElement>(`[data-theme="${next}"]`)?.focus()
  }, [theme])

  const index = Math.max(0, OPTIONS.findIndex((option) => option.id === theme))

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const forward = event.key === "ArrowRight" || event.key === "ArrowDown"
    const backward = event.key === "ArrowLeft" || event.key === "ArrowUp"
    if (!forward && !backward) return
    event.preventDefault()
    const next = OPTIONS[(index + (forward ? 1 : -1) + OPTIONS.length) % OPTIONS.length]?.id
    if (!next) return
    pending.current = next
    applyTheme(next, true)
  }

  return (
    <div
      ref={rootRef}
      role="radiogroup"
      aria-label="Color theme"
      onKeyDown={onKeyDown}
      className="flex shrink-0 rounded-full border border-border bg-muted p-0.5"
    >
      {OPTIONS.map((option) => {
        const selected = theme === option.id
        const Icon = option.icon
        return (
          <Button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={option.label}
            data-theme={option.id}
            tabIndex={selected ? 0 : -1}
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
