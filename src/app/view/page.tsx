import { Suspense } from "react"
import { CountdownApp } from "@/components/countdown-app"
import { GradientBar } from "@/components/gradient-bar"
import { readShareRecord, type SharedCountdown } from "@/lib/share"

function ViewShell() {
  return (
    <div className="flex flex-1 flex-col">
      <GradientBar />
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
