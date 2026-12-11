"use client"

import { motion, useReducedMotion } from "framer-motion"
import { cn } from "@/lib/utils"

interface ProgressBarProps {
  value: number
  label: string
  ariaLabel?: string
  detail?: string
  trackClassName?: string
  barHeightClassName?: string
  className?: string
}

export function ProgressBar({
  value,
  label,
  ariaLabel,
  detail,
  trackClassName = "bg-bg",
  barHeightClassName = "h-2",
  className,
}: ProgressBarProps) {
  const prefersReducedMotion = useReducedMotion()
  const clamped = Math.max(0, Math.min(100, value))

  return (
    <div className={className}>
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="min-w-0">
          <span className="font-medium text-text">{label}</span>
          {detail ? (
            <span className="ml-1.5 font-mono text-[11px] text-muted">
              — {detail}
            </span>
          ) : null}
        </div>
        <span className="font-mono font-semibold text-accent">{clamped}%</span>
      </div>
      <div
        role="progressbar"
        aria-label={ariaLabel ?? label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={clamped}
        className={cn(
          "w-full overflow-hidden rounded-full",
          barHeightClassName,
          trackClassName
        )}
      >
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-accent to-accent-secondary"
          initial={false}
          animate={{ width: `${clamped}%` }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { duration: 0.3, ease: "easeOut" }
          }
        />
      </div>
    </div>
  )
}
