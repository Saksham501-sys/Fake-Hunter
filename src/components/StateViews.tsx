import { AlertOctagon, Inbox, RefreshCw } from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"

interface LoadingStateProps {
  label?: string
  rows?: number
  className?: string
}

export function LoadingState({
  label = "Loading telemetry...",
  rows = 5,
  className,
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className={cn(
        "rounded-xl border border-border bg-surface p-5 sm:p-6",
        className
      )}
    >
      <div className="mb-4 flex items-center gap-2.5 text-sm text-muted">
        <span
          className="h-2.5 w-2.5 rounded-full bg-accent motion-safe:animate-pulse"
          aria-hidden="true"
        />
        <span>{label}</span>
      </div>
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, idx) => (
          <div
            key={idx}
            className="h-10 rounded-lg border border-border/60 bg-bg/60 motion-safe:animate-pulse"
          />
        ))}
      </div>
    </div>
  )
}

interface EmptyStateProps {
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
  className?: string
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  className,
}: EmptyStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-surface/60 px-6 py-12 text-center",
        className
      )}
    >
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-border bg-bg text-muted">
        <Inbox className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="font-heading text-base font-semibold text-text">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-muted">{description}</p>
      {actionLabel && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex items-center gap-2 rounded-lg border border-border bg-bg px-4 py-2 text-sm font-medium text-text transition-colors hover:border-accent/60 hover:text-accent"
        >
          {actionLabel}
        </button>
      ) : null}
    </div>
  )
}

interface ErrorStateProps {
  title?: string
  message: string
  onRetry?: () => void
  backHref?: string
  backLabel?: string
  className?: string
}

export function ErrorState({
  title = "Unable to load telemetry",
  message,
  onRetry,
  backHref,
  backLabel = "Back to dashboard",
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border border-fail/35 bg-fail/5 px-6 py-10 text-center",
        className
      )}
    >
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-fail/40 bg-fail/10 text-fail">
        <AlertOctagon className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="font-heading text-base font-semibold text-text">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-muted">{message}</p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        {onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-2 rounded-lg bg-fail px-4 py-2 text-sm font-semibold text-bg transition-opacity hover:opacity-90"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Retry
          </button>
        ) : null}
        {backHref ? (
          <Link
            href={backHref}
            className="inline-flex items-center rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text transition-colors hover:border-accent/60 hover:text-accent"
          >
            {backLabel}
          </Link>
        ) : null}
      </div>
    </div>
  )
}
