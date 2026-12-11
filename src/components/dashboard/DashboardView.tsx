"use client"

import { useReducedMotion } from "framer-motion"
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Play,
  RefreshCw,
  Search,
  X,
  XCircle,
} from "lucide-react"
import Link from "next/link"
import {
  type KeyboardEvent,
  type MutableRefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import { DataModeSwitcher } from "@/components/DataModeSwitcher"
import { ProgressBar } from "@/components/ProgressBar"
import { EmptyState, ErrorState, LoadingState } from "@/components/StateViews"
import { StatusBadge } from "@/components/StatusBadge"
import { FlakinessTrendChart } from "@/components/dashboard/FlakinessTrendChart"
import { MOCK_SIMULATION_STAGES, fetchDashboardData } from "@/data/mock"
import { cn, formatDuration, formatTimestamp } from "@/lib/utils"
import type {
  DashboardPayload,
  DataFetchMode,
  TestStatus,
} from "@/types/test"

type StatusFilter = "all" | TestStatus
type SortKey = "flakeRate" | "avgDuration" | "lastSeen" | "name"

const STATUS_FILTERS: Array<{ value: StatusFilter; label: string }> = [
  { value: "all", label: "All" },
  { value: "flaky", label: "Flaky" },
  { value: "fail", label: "Fail" },
  { value: "pass", label: "Pass" },
]

export function DashboardView() {
  const prefersReducedMotion = useReducedMotion()
  const [fetchMode, setFetchMode] = useState<DataFetchMode>("normal")
  const [isLoading, setIsLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [payload, setPayload] = useState<DashboardPayload | null>(null)

  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")
  const [sortBy, setSortBy] = useState<SortKey>("flakeRate")

  // Simulated scan progress state
  const [scanRunning, setScanRunning] = useState(false)
  const [scanStageIdx, setScanStageIdx] = useState<number | null>(null)
  const scanTimersRef = useRef<number[]>([])

  const filterButtonsRef = useRef<Array<HTMLButtonElement | null>>([])
  const desktopRowLinksRef = useRef<Array<HTMLAnchorElement | null>>([])
  const mobileRowLinksRef = useRef<Array<HTMLAnchorElement | null>>([])

  const clearScanTimers = useCallback(() => {
    scanTimersRef.current.forEach((id) => window.clearTimeout(id))
    scanTimersRef.current = []
  }, [])

  const loadData = useCallback(async (mode: DataFetchMode) => {
    setIsLoading(true)
    setErrorMsg(null)
    try {
      const data = await fetchDashboardData(mode, 260)
      setPayload(data)
    } catch (err) {
      setPayload(null)
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to load dashboard telemetry."
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadData(fetchMode)
    return clearScanTimers
  }, [clearScanTimers, fetchMode, loadData])

  const triggerSimulatedScan = () => {
    clearScanTimers()
    setFetchMode("normal")

    if (prefersReducedMotion) {
      setScanRunning(false)
      setScanStageIdx(MOCK_SIMULATION_STAGES.length - 1)
      void loadData("normal")
      return
    }

    setScanRunning(true)
    setScanStageIdx(0)

    MOCK_SIMULATION_STAGES.forEach((_, idx) => {
      if (idx === 0) return
      const timerId = window.setTimeout(() => {
        setScanStageIdx(idx)
        if (idx === MOCK_SIMULATION_STAGES.length - 1) {
          setScanRunning(false)
          void loadData("normal")
        }
      }, idx * 450)
      scanTimersRef.current.push(timerId)
    })
  }

  const statusCounts = useMemo(() => {
    const tests = payload?.tests ?? []
    return {
      all: tests.length,
      flaky: tests.filter((t) => t.status === "flaky").length,
      fail: tests.filter((t) => t.status === "fail").length,
      pass: tests.filter((t) => t.status === "pass").length,
    }
  }, [payload?.tests])

  const filteredTests = useMemo(() => {
    const tests = payload?.tests ?? []
    const q = searchQuery.trim().toLowerCase()

    const matching = tests.filter((test) => {
      const matchesStatus =
        statusFilter === "all" || test.status === statusFilter
      const matchesQuery =
        q.length === 0 ||
        test.name.toLowerCase().includes(q) ||
        test.suite.toLowerCase().includes(q) ||
        test.filePath.toLowerCase().includes(q) ||
        test.owner.toLowerCase().includes(q)
      return matchesStatus && matchesQuery
    })

    return [...matching].sort((a, b) => {
      switch (sortBy) {
        case "flakeRate":
          return b.flakeRate - a.flakeRate
        case "avgDuration":
          return b.avgDurationMs - a.avgDurationMs
        case "lastSeen":
          return new Date(b.lastSeen).getTime() - new Date(a.lastSeen).getTime()
        case "name":
          return a.name.localeCompare(b.name)
      }
    })
  }, [payload?.tests, searchQuery, sortBy, statusFilter])

  const handleFilterKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return
    event.preventDefault()
    const delta = event.key === "ArrowRight" ? 1 : -1
    const nextIndex =
      (index + delta + STATUS_FILTERS.length) % STATUS_FILTERS.length
    const nextFilter = STATUS_FILTERS[nextIndex].value
    setStatusFilter(nextFilter)
    filterButtonsRef.current[nextIndex]?.focus()
  }

  const handleRowKeyDown = (
    event: KeyboardEvent<HTMLAnchorElement>,
    index: number,
    refs: MutableRefObject<Array<HTMLAnchorElement | null>>
  ) => {
    if (filteredTests.length === 0) return

    let targetIndex: number | null = null
    if (event.key === "ArrowDown") {
      targetIndex = Math.min(index + 1, filteredTests.length - 1)
    } else if (event.key === "ArrowUp") {
      targetIndex = Math.max(index - 1, 0)
    } else if (event.key === "Home") {
      targetIndex = 0
    } else if (event.key === "End") {
      targetIndex = filteredTests.length - 1
    }

    if (targetIndex !== null) {
      event.preventDefault()
      refs.current[targetIndex]?.focus()
    }
  }

  const resetFilters = () => {
    setSearchQuery("")
    setStatusFilter("all")
    setSortBy("flakeRate")
  }

  const activeScanStage =
    scanStageIdx !== null ? MOCK_SIMULATION_STAGES[scanStageIdx] : null

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
      {/* Header & Actions */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-heading text-2xl font-bold tracking-tight text-text sm:text-3xl">
              Test Stability Dashboard
            </h1>
            <span className="rounded-full border border-flaky/35 bg-flaky/10 px-2.5 py-0.5 font-mono text-xs text-flaky">
              Sample data
            </span>
          </div>
          <p className="mt-1 text-sm text-muted">
            Monitor flaky test transitions, 7-day trends, and click any row to
            inspect runs and experiments.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <DataModeSwitcher
            mode={fetchMode}
            isLoading={isLoading}
            onChange={setFetchMode}
            ariaLabel="Dashboard data state"
          />

          <button
            type="button"
            onClick={triggerSimulatedScan}
            disabled={scanRunning}
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-bg transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-70 sm:text-sm"
          >
            {scanRunning ? (
              <RefreshCw
                className="h-4 w-4 motion-safe:animate-spin"
                aria-hidden="true"
              />
            ) : (
              <Play className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{scanRunning ? "Scanning..." : "Run Flake Scan"}</span>
          </button>
        </div>
      </div>

      {/* Simulated Progress State */}
      {activeScanStage ? (
        <section
          aria-label="Simulated flake scan progress"
          className="rounded-xl border border-accent/35 bg-surface p-4"
        >
          <ProgressBar
            value={activeScanStage.progress}
            label={activeScanStage.label}
            detail={activeScanStage.detail}
            ariaLabel="Dashboard scan progress"
          />
        </section>
      ) : null}

      {/* Main Content States */}
      {isLoading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-24 rounded-xl border border-border bg-surface p-4 motion-safe:animate-pulse"
              />
            ))}
          </div>
          <LoadingState label="Loading 7-day trend & test suite telemetry..." rows={6} />
        </div>
      ) : errorMsg ? (
        <ErrorState
          title="Telemetry fetch failed"
          message={errorMsg}
          onRetry={() => {
            setFetchMode("normal")
            void loadData("normal")
          }}
        />
      ) : !payload || payload.tests.length === 0 ? (
        <EmptyState
          title="No CI test telemetry available"
          description="This workspace currently has zero recorded test runs. Restore sample data or trigger a simulated flake scan."
          actionLabel="Load sample data"
          onAction={() => setFetchMode("normal")}
        />
      ) : (
        <>
          {/* KPI Summary Row */}
          <section aria-label="Test suite summary metrics">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <div className="rounded-xl border border-border bg-surface p-4">
                <div className="flex items-center justify-between text-xs text-muted">
                  <span>Tracked Tests</span>
                  <Activity className="h-4 w-4 text-accent" aria-hidden="true" />
                </div>
                <p className="mt-2 font-heading text-2xl font-bold text-text">
                  {payload.metrics.totalTests}
                </p>
                <p className="mt-1 font-mono text-[11px] text-muted">
                  7-day sample window
                </p>
              </div>

              <div className="rounded-xl border border-border bg-surface p-4">
                <div className="flex items-center justify-between text-xs text-muted">
                  <span>Flaky Detected</span>
                  <AlertTriangle className="h-4 w-4 text-flaky" aria-hidden="true" />
                </div>
                <p className="mt-2 font-heading text-2xl font-bold text-flaky">
                  {payload.metrics.flakyTests}
                </p>
                <p className="mt-1 font-mono text-[11px] text-muted">
                  Mean rate {payload.metrics.overallFlakeRate}%
                </p>
              </div>

              <div className="rounded-xl border border-border bg-surface p-4">
                <div className="flex items-center justify-between text-xs text-muted">
                  <span>Failing</span>
                  <XCircle className="h-4 w-4 text-fail" aria-hidden="true" />
                </div>
                <p className="mt-2 font-heading text-2xl font-bold text-fail">
                  {payload.metrics.failingTests}
                </p>
                <p className="mt-1 font-mono text-[11px] text-muted">
                  Consistent failures
                </p>
              </div>

              <div className="rounded-xl border border-border bg-surface p-4">
                <div className="flex items-center justify-between text-xs text-muted">
                  <span>Passing</span>
                  <CheckCircle2 className="h-4 w-4 text-pass" aria-hidden="true" />
                </div>
                <p className="mt-2 font-heading text-2xl font-bold text-pass">
                  {payload.metrics.passingTests}
                </p>
                <p className="mt-1 font-mono text-[11px] text-muted">
                  Deterministic green
                </p>
              </div>
            </div>
          </section>

          {/* 7-Day Trend Chart */}
          <FlakinessTrendChart data={payload.trend7d} />

          {/* Keyboard-navigable Filter Toolbar & Test Table */}
          <section
            aria-labelledby="tests-table-heading"
            className="rounded-xl border border-border bg-surface"
          >
            <div className="space-y-4 border-b border-border p-4 sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2
                    id="tests-table-heading"
                    className="font-heading text-lg font-semibold text-text"
                  >
                    Tracked Tests
                  </h2>
                  <p className="text-xs text-muted">
                    Use Arrow keys inside the list or filters; press Enter to
                    open test diagnostics.
                  </p>
                </div>

                <span className="font-mono text-xs text-muted">
                  Showing {filteredTests.length} of {payload.tests.length}
                </span>
              </div>

              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                {/* Status Filter Buttons */}
                <div
                  role="group"
                  aria-label="Filter tests by status"
                  className="flex flex-wrap items-center gap-1.5"
                >
                  {STATUS_FILTERS.map((filter, idx) => {
                    const active = statusFilter === filter.value
                    return (
                      <button
                        key={filter.value}
                        ref={(el) => {
                          filterButtonsRef.current[idx] = el
                        }}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setStatusFilter(filter.value)}
                        onKeyDown={(e) => handleFilterKeyDown(e, idx)}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs font-medium transition-colors",
                          active
                            ? "border-accent/60 bg-accent/15 text-accent"
                            : "border-border bg-bg text-muted hover:text-text"
                        )}
                      >
                        <span>{filter.label}</span>
                        <span className="rounded bg-surface px-1.5 py-0.5 text-[10px] text-text/80">
                          {statusCounts[filter.value]}
                        </span>
                      </button>
                    )
                  })}
                </div>

                {/* Search + Sort */}
                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                  <div className="relative min-w-0 flex-1 sm:w-64">
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Escape") setSearchQuery("")
                      }}
                      placeholder="Filter name, suite, owner..."
                      aria-label="Search tests by name, suite, file path, or owner"
                      className="w-full rounded-lg border border-border bg-bg py-1.5 pl-9 pr-8 text-sm text-text placeholder:text-muted/70 focus:border-accent"
                    />
                    {searchQuery ? (
                      <button
                        type="button"
                        aria-label="Clear search query"
                        onClick={() => setSearchQuery("")}
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted hover:text-text"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-2">
                    <label
                      htmlFor="sort-tests"
                      className="shrink-0 font-mono text-xs text-muted"
                    >
                      Sort
                    </label>
                    <select
                      id="sort-tests"
                      aria-label="Sort tests by"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as SortKey)}
                      className="w-full rounded-lg border border-border bg-bg px-3 py-1.5 font-mono text-xs text-text sm:w-auto"
                    >
                      <option value="flakeRate">Flake rate (highest)</option>
                      <option value="avgDuration">Avg duration (slowest)</option>
                      <option value="lastSeen">Last seen (newest)</option>
                      <option value="name">Test name (A–Z)</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {filteredTests.length === 0 ? (
              <div className="p-5">
                <EmptyState
                  title="No matching tests found"
                  description="Try clearing your search query or switching the active status filter."
                  actionLabel="Reset filters"
                  onAction={resetFilters}
                />
              </div>
            ) : (
              <>
                {/* Desktop Table (md+) */}
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-border bg-bg/60 font-mono text-xs uppercase tracking-wider text-muted">
                        <th scope="col" className="px-5 py-3 font-medium">
                          Test &amp; File
                        </th>
                        <th scope="col" className="px-4 py-3 font-medium">
                          Status
                        </th>
                        <th scope="col" className="px-4 py-3 text-right font-medium">
                          Flake Rate
                        </th>
                        <th scope="col" className="px-4 py-3 text-right font-medium">
                          Runs (7d)
                        </th>
                        <th scope="col" className="px-4 py-3 text-right font-medium">
                          Avg Duration
                        </th>
                        <th scope="col" className="px-5 py-3 text-right font-medium">
                          Last Seen
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/70">
                      {filteredTests.map((test, idx) => (
                        <tr
                          key={test.id}
                          className="group transition-colors hover:bg-bg/50 focus-within:bg-bg/60"
                        >
                          <td className="max-w-md px-5 py-3.5 align-top">
                            <Link
                              ref={(el) => {
                                desktopRowLinksRef.current[idx] = el
                              }}
                              href={`/tests/${test.id}`}
                              onKeyDown={(e) =>
                                handleRowKeyDown(e, idx, desktopRowLinksRef)
                              }
                              aria-label={`${test.name}, status ${test.status}, flake rate ${test.flakeRate}%`}
                              className="inline-flex items-start gap-1.5 font-heading font-semibold text-text group-hover:text-accent"
                            >
                              <span>{test.name}</span>
                              <ArrowUpRight
                                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
                                aria-hidden="true"
                              />
                            </Link>
                            <div className="mt-1 flex flex-wrap items-center gap-2 font-mono text-xs text-muted">
                              <span>{test.suite}</span>
                              <span aria-hidden="true">·</span>
                              <span className="truncate">{test.filePath}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3.5 align-top">
                            <StatusBadge status={test.status} />
                          </td>
                          <td className="px-4 py-3.5 text-right align-top font-mono font-semibold text-text">
                            <span
                              className={cn(
                                test.flakeRate >= 15
                                  ? "text-flaky"
                                  : test.flakeRate > 0
                                    ? "text-text"
                                    : "text-pass"
                              )}
                            >
                              {test.flakeRate.toFixed(1)}%
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-right align-top font-mono text-muted">
                            {test.totalRuns7d}
                          </td>
                          <td className="px-4 py-3.5 text-right align-top font-mono text-text">
                            {formatDuration(test.avgDurationMs)}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-right align-top font-mono text-xs text-muted">
                            {formatTimestamp(test.lastSeen)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Card List (360px - <md) */}
                <ul className="divide-y divide-border md:hidden" aria-label="Tracked tests list">
                  {filteredTests.map((test, idx) => (
                    <li key={test.id} className="p-4">
                      <Link
                        ref={(el) => {
                          mobileRowLinksRef.current[idx] = el
                        }}
                        href={`/tests/${test.id}`}
                        onKeyDown={(e) =>
                          handleRowKeyDown(e, idx, mobileRowLinksRef)
                        }
                        aria-label={`${test.name}, status ${test.status}, flake rate ${test.flakeRate}%`}
                        className="block space-y-2.5 rounded-lg p-1"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <StatusBadge status={test.status} />
                          <span className="font-mono text-xs text-muted">
                            {test.suite}
                          </span>
                        </div>
                        <p className="break-words font-heading text-sm font-semibold text-text">
                          {test.name}
                        </p>
                        <p className="break-all font-mono text-[11px] text-muted">
                          {test.filePath}
                        </p>
                        <div className="grid grid-cols-3 gap-2 rounded-lg border border-border/70 bg-bg/70 p-2.5 font-mono text-xs">
                          <div>
                            <span className="block text-[10px] text-muted">Flake</span>
                            <span className="font-semibold text-flaky">
                              {test.flakeRate.toFixed(1)}%
                            </span>
                          </div>
                          <div>
                            <span className="block text-[10px] text-muted">Runs</span>
                            <span className="text-text">{test.totalRuns7d}</span>
                          </div>
                          <div>
                            <span className="block text-[10px] text-muted">Avg</span>
                            <span className="text-text">
                              {formatDuration(test.avgDurationMs)}
                            </span>
                          </div>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        </>
      )}
    </div>
  )
}
