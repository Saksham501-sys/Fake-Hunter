"use client"

import { useReducedMotion } from "framer-motion"
import { Play, RotateCcw, Terminal } from "lucide-react"
import { useCallback, useEffect, useRef, useState } from "react"
import { ProgressBar } from "@/components/ProgressBar"
import { MOCK_SIMULATION_STAGES, MOCK_TERMINAL_LINES } from "@/data/mock"
import { cn } from "@/lib/utils"

export function TerminalSimulator() {
  const prefersReducedMotion = useReducedMotion()
  const [isRunning, setIsRunning] = useState(false)
  const [stageIndex, setStageIndex] = useState(MOCK_SIMULATION_STAGES.length - 1)
  const [visibleLines, setVisibleLines] = useState<number>(MOCK_TERMINAL_LINES.length)
  const [typedLastLineChars, setTypedLastLineChars] = useState<number>(
    MOCK_TERMINAL_LINES[MOCK_TERMINAL_LINES.length - 1].length
  )
  const timersRef = useRef<number[]>([])

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id))
    timersRef.current = []
  }, [])

  const runSimulation = useCallback(() => {
    clearTimers()

    if (prefersReducedMotion) {
      setIsRunning(false)
      setStageIndex(MOCK_SIMULATION_STAGES.length - 1)
      setVisibleLines(MOCK_TERMINAL_LINES.length)
      setTypedLastLineChars(
        MOCK_TERMINAL_LINES[MOCK_TERMINAL_LINES.length - 1].length
      )
      return
    }

    setIsRunning(true)
    setStageIndex(0)
    setVisibleLines(1)
    setTypedLastLineChars(0)

    const cmd = MOCK_TERMINAL_LINES[0]
    let elapsed = 0

    // Type the first command line smoothly
    for (let i = 1; i <= cmd.length; i++) {
      elapsed += 18
      const chars = i
      timersRef.current.push(
        window.setTimeout(() => {
          setTypedLastLineChars(chars)
        }, elapsed)
      )
    }

    // Reveal subsequent stages and terminal lines
    MOCK_TERMINAL_LINES.slice(1).forEach((line, idx) => {
      elapsed += 420
      const lineCount = idx + 2
      const nextStage = Math.min(idx + 1, MOCK_SIMULATION_STAGES.length - 1)
      timersRef.current.push(
        window.setTimeout(() => {
          setVisibleLines(lineCount)
          setTypedLastLineChars(line.length)
          setStageIndex(nextStage)
          if (lineCount === MOCK_TERMINAL_LINES.length) {
            setIsRunning(false)
          }
        }, elapsed)
      )
    })
  }, [clearTimers, prefersReducedMotion])

  useEffect(() => {
    runSimulation()
    return clearTimers
  }, [clearTimers, runSimulation])

  const activeStage = MOCK_SIMULATION_STAGES[stageIndex]

  return (
    <section
      aria-label="Simulated CLI scan preview"
      className="min-w-0 overflow-hidden rounded-xl border border-border bg-surface shadow-2xl shadow-black/40"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-bg/70 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-accent" aria-hidden="true" />
          <span className="font-mono text-xs font-medium text-text">
            flakehunter-cli
          </span>
          <span className="rounded border border-flaky/35 bg-flaky/10 px-1.5 py-0.5 font-mono text-[10px] text-flaky">
            Sample data
          </span>
        </div>

        <button
          type="button"
          onClick={runSimulation}
          className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 py-1 font-mono text-[11px] font-medium text-text transition-colors hover:border-accent/60 hover:text-accent"
        >
          {isRunning ? (
            <RotateCcw className="h-3 w-3 motion-safe:animate-spin" aria-hidden="true" />
          ) : (
            <Play className="h-3 w-3" aria-hidden="true" />
          )}
          <span>{isRunning ? "Restart scan" : "Simulate scan"}</span>
        </button>
      </div>

      {/* Simulated progress state */}
      <div className="border-b border-border bg-surfaceElevated/40 px-4 py-3">
        <ProgressBar
          value={activeStage.progress}
          label={activeStage.label}
          ariaLabel="Simulated scan progress"
        />
        <p className="mt-1.5 font-mono text-[11px] text-muted">
          {activeStage.detail}
        </p>
      </div>

      {/* Terminal lines */}
      <div className="overflow-x-auto bg-bg/90 p-4 font-mono text-xs leading-relaxed">
        <div className="min-w-0 space-y-1.5">
          {MOCK_TERMINAL_LINES.slice(0, visibleLines).map((line, index) => {
            const isCurrentlyTyping =
              isRunning && index === visibleLines - 1 && index === 0
            const displayText = isCurrentlyTyping
              ? line.slice(0, typedLastLineChars)
              : line

            const toneClass = cn(
              index === 0 && "text-accent",
              line.includes("Flagged") && "text-flaky",
              line.includes("Report ready") && "text-pass",
              index > 0 &&
                !line.includes("Flagged") &&
                !line.includes("Report ready") &&
                "text-muted"
            )

            return (
              <div key={line} className={cn("break-words", toneClass)}>
                {displayText}
                {isCurrentlyTyping ? (
                  <span
                    aria-hidden="true"
                    className="ml-0.5 inline-block h-3.5 w-1.5 bg-accent align-middle motion-safe:animate-pulse"
                  />
                ) : null}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
