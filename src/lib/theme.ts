export const THEME_KEY = "countdown-dial:theme"

export type Theme = "light" | "dark"

export const themeBootScript = `(function(){try{var t=localStorage.getItem(${JSON.stringify(THEME_KEY)});if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}var d=document.documentElement;d.classList.toggle("dark",t==="dark");d.style.colorScheme=t;var color=t==="dark"?"#000000":"#f2f2f2";var metas=document.querySelectorAll('meta[name="theme-color"]');if(metas[0]){metas[0].setAttribute("content",color);metas[0].removeAttribute("media");for(var i=1;i<metas.length;i++)metas[i].remove()}}catch(e){}})();`

export function readTheme(): Theme {
  if (typeof window === "undefined") return "dark"
  try {
    const saved = localStorage.getItem(THEME_KEY)
    if (saved === "light" || saved === "dark") return saved
  } catch {
    // Storage can be blocked. Fall through to the system theme.
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
}

export function applyTheme(theme: Theme, persist: boolean) {
  document.documentElement.classList.toggle("dark", theme === "dark")
  document.documentElement.style.colorScheme = theme
  const color = theme === "dark" ? "#000000" : "#f2f2f2"
  const metas = document.querySelectorAll('meta[name="theme-color"]')
  const first = metas[0]
  if (first) {
    first.setAttribute("content", color)
    first.removeAttribute("media")
    for (let index = 1; index < metas.length; index += 1) metas[index]?.remove()
  }
  if (!persist) return
  try {
    localStorage.setItem(THEME_KEY, theme)
  } catch {
    // The theme still applies for this visit.
  }
}

export function subscribeTheme(callback: () => void) {
  if (typeof document === "undefined") return () => {}
  const observer = new MutationObserver(callback)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })
  const onStorage = (event: StorageEvent) => {
    if (event.key !== THEME_KEY) return
    applyTheme(readTheme(), false)
    callback()
  }
  window.addEventListener("storage", onStorage)
  return () => {
    observer.disconnect()
    window.removeEventListener("storage", onStorage)
  }
}
