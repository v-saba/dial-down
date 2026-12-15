import { Suspense } from "react"
import { CountdownApp, type SharedCountdown } from "@/components/countdown-app"
import { readShareRecord } from "@/lib/share"

function ViewShell() {
  return (
    <div className="flex flex-1 flex-col">
      <div
        aria-hidden="true"
        className="h-0.5 w-full bg-[linear-gradient(90deg,#a39ef5,#5bbef9_48%,#94faf2)]"
      />
    </div>
  )
}

async function ViewBody({ searchParams }: Pick<PageProps<"/view">, "searchParams">) {
  const payload = readShareRecord(await searchParams)
  const shared: SharedCountdown = payload ? { ok: true, ...payload } : { ok: false }
  return <CountdownApp shared={shared} />
}

export default function ViewPage({ searchParams }: PageProps<"/view">) {
  return (
    <Suspense fallback={<ViewShell />}>
      <ViewBody searchParams={searchParams} />
    </Suspense>
  )
}
