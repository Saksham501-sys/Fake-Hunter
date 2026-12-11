import { Database } from "lucide-react"

export function SampleDataBanner() {
  return (
    <div
      role="region"
      aria-label="Sample data notice"
      className="border-b border-border bg-surface/80 backdrop-blur"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs text-muted sm:px-6">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-flaky/40 bg-flaky/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-flaky">
            <Database className="h-3 w-3 shrink-0" aria-hidden="true" />
            Sample data
          </span>
          <span className="text-text/90">
            Displaying local simulated CI runs from{" "}
            <code className="rounded bg-bg px-1.5 py-0.5 font-mono text-[11px] text-accent">
              src/data/mock.ts
            </code>
            .
          </span>
        </div>
        <span className="font-mono text-[11px] text-muted">
          No live cluster required
        </span>
      </div>
    </div>
  )
}
