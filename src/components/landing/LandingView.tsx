"use client"

import { motion, useReducedMotion } from "framer-motion"
import {
  Activity,
  ArrowRight,
  FlaskConical,
  GitBranch,
  Keyboard,
  Layers,
  ShieldAlert,
} from "lucide-react"
import Link from "next/link"
import { useCallback, useEffect, useState } from "react"
import { DataModeSwitcher } from "@/components/DataModeSwitcher"
import { EmptyState, ErrorState, LoadingState } from "@/components/StateViews"
import { StatusBadge } from "@/components/StatusBadge"
import { TerminalSimulator } from "@/components/landing/TerminalSimulator"
import { fetchDashboardData } from "@/data/mock"
import { cn, formatDuration } from "@/lib/utils"
import type { DashboardPayload, DataFetchMode } from "@/types/test"

const CAPABILITIES = [
  {
    title: "Transition Matrix Detection",
    description:
      "Distinguishes intermittent pass-to-fail flips from deterministic regressions on identical commits.",
    Icon: GitBranch,
    accent: "text-flaky",
  },
  {
    title: "7-Day Stability Telemetry",
    description:
      "Tracks daily flakiness ratios alongside pass and fail counts so regressions surface early.",
    Icon: Activity,
    accent: "text-accent",
  },
  {
    title: "Reproduction Experiments",
    description:
      "Logs isolated retry policies, seed sandboxing, and timing chaos trials per failing test.",
    Icon: FlaskConical,
    accent: "text-pass",
  },
  {
    title: "Keyboard-First Triage",
    description:
      "Filter suites, switch statuses, and step through table rows using standard keyboard controls.",
    Icon: Keyboard,
    accent: "text-accent-secondary",
  },
  {
    title: "Explicit State Coverage",
    description:
      "Every data view handles async loading skeletons, empty filters, and recoverable fetch errors.",
    Icon: ShieldAlert,
    accent: "text-fail",
  },
  {
    title: "Isolated Data Boundary",
    description:
      "All sample fixtures live inside src/data/mock.ts so real CI webhooks swap in cleanly.",
    Icon: Layers,
    accent: "text-accent",
  },
]

export function LandingView() {
  const prefersReducedMotion = useReducedMotion()
  const [fetchMode, setFetchMode] = useState<DataFetchMode>("normal")
  const [isLoading, setIsLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [payload, setPayload] = useState<DashboardPayload | null>(null)

  const loadPreview = useCallback(async (mode: DataFetchMode) => {
    setIsLoading(true)
    setErrorMsg(null)
    try {
      const data = await fetchDashboardData(mode, 180)
      setPayload(data)
    } catch (err) {
      setPayload(null)
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to load sample preview."
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadPreview(fetchMode)
  }, [fetchMode, loadPreview])

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: prefersReducedMotion
        ? { duration: 0 }
        : { staggerChildren: 0.07 },
    },
  }

  const cardVariants = {
    hidden: prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 },
    visible: {
      opacity: 1,
      y: 0,
      transition: prefersReducedMotion ? { duration: 0 } : { duration: 0.3 },
    },
  }

  const topWatchlist = payload?.tests.slice(0, 3) ?? []

  return (
    <div className="relative">
      {/* Hero */}
      <section className="bg-telemetry-grid border-b border-border">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="min-w-0 space-y-6 lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full border border-accent/40 bg-accent/10 px-3 py-1 font-mono text-xs font-medium text-accent">
                CI Flake Telemetry
              </span>
              <span className="inline-flex items-center rounded-full border border-border bg-surface px-3 py-1 font-mono text-xs text-muted">
                Sample data workspace
              </span>
            </div>

            <h1 className="font-heading text-3xl font-bold tracking-tight text-text sm:text-4xl lg:text-5xl">
              Hunt flaky tests before they stall your merge queue.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              FlakeHunter surfaces non-deterministic test transitions across CI
              runs, plots 7-day stability trends, and tracks reproduction
              experiments in one keyboard-accessible console.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-bg transition-colors hover:bg-accent-hover"
              >
                <span>Open Dashboard</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/tests/auth-token-refresh"
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-5 py-2.5 text-sm font-medium text-text transition-colors hover:border-accent/60 hover:text-accent"
              >
                Inspect Sample Test
              </Link>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-6">
            <TerminalSimulator />
          </div>
        </div>
      </section>

      {/* Capabilities grid with staggered reveal */}
      <section
        aria-labelledby="capabilities-heading"
        className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16"
      >
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="capabilities-heading"
              className="font-heading text-2xl font-bold tracking-tight text-text"
            >
              Built for rapid CI triage
            </h2>
            <p className="mt-1 text-sm text-muted">
              Structured around deterministic verification, accessible controls,
              and clean telemetry isolation.
            </p>
          </div>
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {CAPABILITIES.map(({ title, description, Icon, accent }) => (
            <motion.article
              key={title}
              variants={cardVariants}
              className="min-w-0 rounded-xl border border-border bg-surface p-5 transition-colors hover:border-accent/40"
            >
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-bg">
                <Icon className={cn("h-4 w-4", accent)} aria-hidden="true" />
              </div>
              <h3 className="font-heading text-base font-semibold text-text">
                {title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                {description}
              </p>
            </motion.article>
          ))}
        </motion.div>
      </section>

      {/* Sample Watchlist Preview demonstrating Loading / Empty / Error states */}
      <section
        aria-labelledby="watchlist-preview-heading"
        className="border-t border-border bg-surface/35"
      >
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="watchlist-preview-heading"
                  className="font-heading text-xl font-bold text-text"
                >
                  Sample Watchlist Preview
                </h2>
                <span className="rounded-full border border-flaky/35 bg-flaky/10 px-2.5 py-0.5 font-mono text-[11px] text-flaky">
                  Sample data
                </span>
              </div>
              <p className="mt-1 text-sm text-muted">
                Preview how data states render before diving into the full
                dashboard.
              </p>
            </div>

            <DataModeSwitcher
              mode={fetchMode}
              isLoading={isLoading}
              onChange={setFetchMode}
              onReload={() => void loadPreview(fetchMode)}
              ariaLabel="Preview data state"
              className="bg-bg"
            />
          </div>

          {isLoading ? (
            <LoadingState label="Loading sample watchlist..." rows={3} />
          ) : errorMsg ? (
            <ErrorState
              message={errorMsg}
              onRetry={() => {
                setFetchMode("normal")
                void loadPreview("normal")
              }}
            />
          ) : topWatchlist.length === 0 ? (
            <EmptyState
              title="No flaky tests in this sample slice"
              description="Switch back to Sample mode to view the simulated CI watchlist."
              actionLabel="Restore sample watchlist"
              onAction={() => setFetchMode("normal")}
            />
          ) : (
            <div className="grid gap-3">
              {topWatchlist.map((test) => (
                <Link
                  key={test.id}
                  href={`/tests/${test.id}`}
                  className="group flex flex-col justify-between gap-3 rounded-xl border border-border bg-surface p-4 transition-colors hover:border-accent/50 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={test.status} />
                      <span className="font-mono text-xs text-muted">
                        {test.suite}
                      </span>
                    </div>
                    <p className="mt-2 break-words font-heading text-sm font-semibold text-text group-hover:text-accent sm:text-base">
                      {test.name}
                    </p>
                    <p className="mt-0.5 break-all font-mono text-xs text-muted sm:truncate">
                      {test.filePath}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-5 border-t border-border/60 pt-3 font-mono text-xs sm:border-t-0 sm:pt-0">
                    <div>
                      <span className="block text-[11px] text-muted">Flake</span>
                      <span className="font-semibold text-flaky">
                        {test.flakeRate.toFixed(1)}%
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-muted">Avg</span>
                      <span className="font-semibold text-text">
                        {formatDuration(test.avgDurationMs)}
                      </span>
                    </div>
                    <ArrowRight
                      className="h-4 w-4 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-accent"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
