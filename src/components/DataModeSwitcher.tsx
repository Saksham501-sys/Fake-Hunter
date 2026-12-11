import { cn } from "@/lib/utils"
import type { DataFetchMode } from "@/types/test"

const DATA_MODES: Array<{ value: DataFetchMode; label: string }> = [
  { value: "normal", label: "Sample" },
  { value: "empty", label: "Empty" },
  { value: "error", label: "Error" },
]

interface DataModeSwitcherProps {
  mode: DataFetchMode
  isLoading: boolean
  onChange: (mode: DataFetchMode) => void
  ariaLabel?: string
  onReload?: () => void
  className?: string
}

export function DataModeSwitcher({
  mode,
  isLoading,
  onChange,
  ariaLabel = "Preview data state",
  onReload,
  className,
}: DataModeSwitcherProps) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn(
        "inline-flex w-fit flex-wrap items-center gap-1 rounded-lg border border-border bg-surface p-1",
        className
      )}
    >
      {DATA_MODES.map((item) => (
        <button
          key={item.value}
          type="button"
          aria-pressed={mode === item.value && !isLoading}
          onClick={() => onChange(item.value)}
          className={cn(
            "rounded-md px-2.5 py-1 font-mono text-xs transition-colors",
            mode === item.value && !isLoading
              ? "bg-bg text-accent ring-1 ring-border"
              : "text-muted hover:text-text"
          )}
        >
          {item.label}
        </button>
      ))}
      {onReload ? (
        <button
          type="button"
          onClick={onReload}
          className="rounded-md px-2.5 py-1 font-mono text-xs text-muted transition-colors hover:text-text"
        >
          Reload
        </button>
      ) : null}
    </div>
  )
}
