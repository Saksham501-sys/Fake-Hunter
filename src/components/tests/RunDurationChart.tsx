"use client"

import { useEffect, useState } from "react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { formatDuration, formatTimestamp } from "@/lib/utils"
import type { TestRun, TestStatus } from "@/types/test"

const BAR_COLORS: Record<TestStatus, string> = {
  pass: "#34D399",
  fail: "#FB7185",
  flaky: "#FBBF24",
}

interface RunDurationChartProps {
  runs: TestRun[]
}

interface RunTooltipProps {
  active?: boolean
  payload?: Array<{ payload: TestRun }>
}

function RunTooltip({ active, payload }: RunTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null
  }

  const run = payload[0].payload

  return (
    <div className="rounded-lg border border-border bg-surface p-3 text-xs shadow-xl shadow-black/50">
      <p className="font-mono font-semibold text-text">{run.runId}</p>
      <dl className="mt-2 space-y-1 font-mono">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-muted">Status</dt>
          <dd
            className="font-semibold uppercase"
            style={{ color: BAR_COLORS[run.status] }}
          >
            {run.status}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-muted">Duration</dt>
          <dd className="text-text">{formatDuration(run.duration)}</dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-muted">Time</dt>
          <dd className="text-muted">{formatTimestamp(run.timestamp)}</dd>
        </div>
      </dl>
    </div>
  )
}

export function RunDurationChart({ runs }: RunDurationChartProps) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Reverse chronological input -> plot oldest to newest left-to-right
  const orderedRuns = [...runs].reverse()

  return (
    <section
      aria-labelledby="run-duration-heading"
      className="min-w-0 rounded-xl border border-border bg-surface p-4 sm:p-6"
    >
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2
            id="run-duration-heading"
            className="font-heading text-lg font-semibold text-text"
          >
            Recent Run Durations
          </h2>
          <p className="mt-0.5 text-xs text-muted">
            Execution time per CI run colored by pass, fail, or flaky outcome.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-muted">
          {(["pass", "flaky", "fail"] as TestStatus[]).map((status) => (
            <span key={status} className="inline-flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-sm"
                style={{ backgroundColor: BAR_COLORS[status] }}
                aria-hidden="true"
              />
              <span className="capitalize">{status}</span>
            </span>
          ))}
        </div>
      </div>

      <div
        className="h-56 w-full min-w-0 sm:h-64"
        role="img"
        aria-label="Bar chart of execution duration across recent CI test runs"
      >
        {mounted ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={orderedRuns}
              margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
            >
              <CartesianGrid stroke="#1F2937" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="runId"
                stroke="#94A3B8"
                fontSize={11}
                tickLine={false}
                axisLine={{ stroke: "#1F2937" }}
              />
              <YAxis
                stroke="#94A3B8"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val: number) => `${val}ms`}
              />
              <Tooltip
                content={<RunTooltip />}
                cursor={{ fill: "rgba(56, 189, 248, 0.08)" }}
              />
              <Bar dataKey="duration" radius={[6, 6, 0, 0]} maxBarSize={44}>
                {orderedRuns.map((entry) => (
                  <Cell key={entry.runId} fill={BAR_COLORS[entry.status]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full w-full rounded-lg border border-border/50 bg-bg/50 motion-safe:animate-pulse" />
        )}
      </div>

      <div className="sr-only">
        <table>
          <caption>Recent test runs</caption>
          <thead>
            <tr>
              <th>Run ID</th>
              <th>Status</th>
              <th>Duration</th>
            </tr>
          </thead>
          <tbody>
            {orderedRuns.map((run) => (
              <tr key={run.runId}>
                <td>{run.runId}</td>
                <td>{run.status}</td>
                <td>{run.duration} ms</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
