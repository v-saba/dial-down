import { nextNewYear, parseLocalInput, toLocalInput, type Mode } from "@/lib/countdown"

export type Settings = {
  title: string
  target: string
  mode: Mode
  anchor: number
}

export const EMPTY_SETTINGS: Settings = {
  title: "",
  target: "",
  mode: "units",
  anchor: 0,
}

const STORAGE_KEY = "countdown-dial:v1"

const listeners = new Set<() => void>()
let snapshot: Settings | null = null
let fallback: Settings | null = null

function getDefault(): Settings {
  if (!fallback) {
    const now = new Date()
    fallback = {
      title: "New Year",
      mode: "units",
      target: toLocalInput(nextNewYear(now)),
      anchor: now.getTime(),
    }
  }
  return fallback
}

function parseSaved(raw: string): Settings | null {
  try {
    const data = JSON.parse(raw) as Partial<Settings>
    if (!data || typeof data !== "object") return null
    const base = getDefault()
    const title = typeof data.title === "string" ? data.title.slice(0, 80) : base.title
    const mode =
      data.mode === "units" || data.mode === "days" || data.mode === "hours"
        ? data.mode
        : base.mode
    const target =
      typeof data.target === "string" && (data.target === "" || parseLocalInput(data.target))
        ? data.target
        : base.target
    const anchor =
      typeof data.anchor === "number" && Number.isFinite(data.anchor) ? data.anchor : base.anchor
    return { title, mode, target, anchor }
  } catch {
    return null
  }
}

function readFromDisk(): Settings | null {
  if (typeof localStorage === "undefined") return null
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return parseSaved(raw)
  } catch {
    return null
  }
}

export function getServerSnapshot(): Settings {
  return EMPTY_SETTINGS
}

export function getSnapshot(): Settings {
  if (!snapshot) snapshot = readFromDisk() ?? getDefault()
  return snapshot
}

export function subscribeSettings(callback: () => void): () => void {
  listeners.add(callback)
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return
    snapshot = null
    for (const listener of listeners) listener()
  }
  window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(callback)
    window.removeEventListener("storage", onStorage)
  }
}

function write(next: Settings) {
  snapshot = next
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Private browsing can reject the write. The dial keeps the edit for this visit.
  }
  for (const listener of listeners) listener()
}

export function updateSettings(patch: Partial<Settings> | ((current: Settings) => Settings)) {
  const current = getSnapshot()
  write(typeof patch === "function" ? patch(current) : { ...current, ...patch })
}

export function persistDefaultSettings() {
  if (typeof localStorage === "undefined") return
  try {
    if (!localStorage.getItem(STORAGE_KEY)) write(getSnapshot())
  } catch {
    // Ignore a storage read that the browser refuses.
  }
}
