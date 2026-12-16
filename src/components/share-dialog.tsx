"use client"

import { useRef, useState } from "react"
import { Share2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { ModePicker } from "@/components/mode-picker"
import { sharePath, type SharePayload } from "@/lib/share"
import type { Mode } from "@/lib/countdown"

export function ShareDialog({
  title,
  targetMs,
  anchorMs,
  mode,
}: {
  title: string
  targetMs: number
  anchorMs: number
  mode: Mode
}) {
  const [open, setOpen] = useState(false)
  const [shareMode, setShareMode] = useState<Mode>(mode)
  const [copied, setCopied] = useState(false)
  const linkRef = useRef<HTMLInputElement>(null)

  const payload: SharePayload = { title, targetMs, anchorMs, mode: shareMode }
  const shareUrl = open ? new URL(sharePath(payload), window.location.href).href : ""

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
    } catch {
      linkRef.current?.focus()
      linkRef.current?.select()
      setCopied(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (next) {
          setShareMode(mode)
          setCopied(false)
        }
      }}
    >
      <DialogTrigger render={<Button type="button" variant="outline" className="h-10 px-3" />}>
        <Share2 />
        Share
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="pr-8">
          <DialogTitle>Share this countdown</DialogTitle>
          <DialogDescription>
            Choose the default format the link opens with. Viewers can switch the format on the
            shared page.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-2">
          <span id="share-format" className="text-sm font-medium">
            Format
          </span>
          <ModePicker mode={shareMode} onChange={(next) => {
            setShareMode(next)
            setCopied(false)
          }} labelledBy="share-format" />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="share-link" className="text-sm font-medium">
            Link
          </label>
          <Input
            ref={linkRef}
            id="share-link"
            readOnly
            value={shareUrl}
            onFocus={(event) => event.currentTarget.select()}
            className="h-11 bg-card font-mono text-xs dark:bg-card"
          />
          <div className="flex items-center justify-between gap-3">
            <p className="sr-only" aria-live="polite">
              {copied ? "Link copied." : ""}
            </p>
            <Button type="button" className="h-10 px-3" onClick={() => void copyLink()}>
              {copied ? "Copied" : "Copy link"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
