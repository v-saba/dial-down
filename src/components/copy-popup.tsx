"use client"

export type CopyFeedback = { message: string; id: number } | null

export function CopyPopup({ feedback }: { feedback: CopyFeedback }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none absolute inset-x-0 bottom-full z-10 mb-2 flex justify-center"
    >
      {feedback ? (
        <span
          key={feedback.id}
          className="copy-popup inline-flex items-center rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-foreground shadow-md"
        >
          {feedback.message}
        </span>
      ) : null}
    </div>
  )
}
