import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import type { TestStatus } from "@/types/test"

const STATUS_META: Record<
  TestStatus,
  {
    label: string
    classes: string
    Icon: LucideIcon
  }
> = {
  pass: {
    label: "Pass",
    classes: "border-pass/35 bg-pass/10 text-pass",
    Icon: CheckCircle2,
  },
  fail: {
    label: "Fail",
    classes: "border-fail/35 bg-fail/10 text-fail",
    Icon: XCircle,
  },
  flaky: {
    label: "Flaky",
    classes: "border-flaky/35 bg-flaky/10 text-flaky",
    Icon: AlertTriangle,
  },
}

interface StatusBadgeProps {
  status: TestStatus
  className?: string
  showLabel?: boolean
}

export function StatusBadge({
  status,
  className,
  showLabel = true,
}: StatusBadgeProps) {
  const { label, classes, Icon } = STATUS_META[status]

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-xs font-medium",
        classes,
        className
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      {showLabel ? <span>{label}</span> : <span className="sr-only">{label}</span>}
    </span>
  )
}
