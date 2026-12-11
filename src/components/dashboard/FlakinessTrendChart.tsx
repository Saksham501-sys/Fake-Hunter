"use client"

import { useEffect, useState } from "react"
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import type { DailyTrendPoint } from "@/types/test"

interface FlakinessTrendChartProps {
  data: DailyTrendPoint[]
}

interface CustomTooltipProps {
  active?: boolean
  payload?: Array<{ payload: DailyTrendPoint }>
}

function TrendTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null
  }

  const point = payload[0].payload

  return (
    <div className="rounded-lg border border-border bg-surface p-3 text-xs shadow-xl shadow-black/50">
      <p className="font-heading font-semibold text-text">
        {point.dateLabel} ({point.day})
      </p>
      <dl className="mt-2 space-y-1 font-mono">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-muted">Flake rate</dt>
          <dd className="font-semibold text-flaky">{point.flakeRate}%</dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-muted">Flaky tests</dt>
          <dd className="text-flaky">{point.flakyCount}</dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-muted">Failed tests</dt>
          <dd className="text-fail">{point.failCount}</dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-muted">Passed tests</dt>
          <dd className="text-pass">{point.passCount}</dd>
        </div>
      </dl>
    </div>
  )
}

export function FlakinessTrendChart({ data }: FlakinessTrendChartProps) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <section
      aria-labelledby="trend-chart-heading"
      className="min-w-0 rounded-xl border border-border bg-surface p-4 sm:p-6"
    >
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2
              id="trend-chart-heading"
              className="font-heading text-lg font-semibold text-text"
            >
              7-Day Flakiness Trend
            </h2>
            <span className="rounded-full border border-flaky/35 bg-flaky/10 px-2 py-0.5 font-mono text-[10px] text-flaky">
              Sample data
            </span>
          </div>
          <p className="mt-0.5 text-xs text-muted">
            Daily percentage of tracked runs exhibiting non-deterministic flips.
          </p>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-flaky" aria-hidden="true" />
            Flake rate (%)
          </span>
        </div>
      </div>

      <div
        className="h-64 w-full min-w-0 sm:h-72"
        role="img"
        aria-label="Line and area chart showing 7-day flakiness trend from Dec 05 to Dec 11"
      >
        {mounted ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
            >
              <defs>
                <linearGradient id="flakyRateGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FBBF24" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#FBBF24" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#1F2937" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="dateLabel"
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
                domain={[0, "dataMax + 5"]}
                tickFormatter={(val: number) => `${val}%`}
              />
              <Tooltip
                content={<TrendTooltip />}
                cursor={{ stroke: "#38BDF8", strokeWidth: 1, strokeDasharray: "4 4" }}
              />
              <Area
                type="monotone"
                dataKey="flakeRate"
                stroke="#FBBF24"
                strokeWidth={2.25}
                fillOpacity={1}
                fill="url(#flakyRateGradient)"
                activeDot={{ r: 5, fill: "#FBBF24", stroke: "#0B0E14", strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full w-full rounded-lg border border-border/50 bg-bg/50 motion-safe:animate-pulse" />
        )}
      </div>

      {/* Screen-reader accessible summary of the 7-day trend */}
      <div className="sr-only">
        <table>
          <caption>7-day flakiness trend values</caption>
          <thead>
            <tr>
              <th>Date</th>
              <th>Flake Rate</th>
              <th>Flaky</th>
              <th>Fail</th>
              <th>Pass</th>
            </tr>
          </thead>
          <tbody>
            {data.map((point) => (
              <tr key={point.day}>
                <td>{point.dateLabel}</td>
                <td>{point.flakeRate}%</td>
                <td>{point.flakyCount}</td>
                <td>{point.failCount}</td>
                <td>{point.passCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
