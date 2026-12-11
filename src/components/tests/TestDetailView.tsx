"use client"

import { useReducedMotion } from "framer-motion"
import {
  ArrowLeft,
  FlaskConical,
  GitBranch,
  Play,
  RefreshCw,
  UserCheck,
} from "lucide-react"
import Link from "next/link"
import {
  type FormEvent,
  type KeyboardEvent,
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
import { RunDurationChart } from "@/components/tests/RunDurationChart"
import {
  MOCK_EXPERIMENT_LABELS,
  MOCK_EXPERIMENT_STAGES,
  createSimulatedExperiment,
  fetchTestById,
} from "@/data/mock"
import { cn, formatDuration, formatTimestamp } from "@/lib/utils"
import type {
  DataFetchMode,
  Experiment,
  FlakyTest,
  TestRun,
  TestStatus,
} from "@/types/test"

type RunFilter = "all" | TestStatus

const RUN_FILTERS: Array<{ value: RunFilter; label: string }> = [
  { value: "all", label: "All runs" },
  { value: "pass", label: "Pass" },
  { value: "flaky", label: "Flaky" },
  { value: "fail", label: "Fail" },
]

interface TestDetailViewProps {
  testId: string
}

export function TestDetailView({ testId }: TestDetailViewProps) {
  const prefersReducedMotion = useReducedMotion()
  const [fetchMode, setFetchMode] = useState<DataFetchMode>("normal")
  const [isLoading, setIsLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [testData, setTestData] = useState<FlakyTest | null>(null)

  const [runFilter, setRunFilter] = useState<RunFilter>("all")
  const [expName, setExpName] = useState("Isolated worker + clean DB seed")
  const [expLabel, setExpLabel] = useState(MOCK_EXPERIMENT_LABELS[0])
  const [expRunning, setExpRunning] = useState(false)
  const [expStageIdx, setExpStageIdx] = useState<number | null>(null)

  const timersRef = useRef<number[]>([])
  const runFilterButtonsRef = useRef<Array<HTMLButtonElement | null>>([])

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id))
    timersRef.current = []
  }, [])

  const loadTest = useCallback(
    async (mode: DataFetchMode) => {
      setIsLoading(true)
      setErrorMsg(null)
      try {
        const result = await fetchTestById(testId, mode, 220)
        setTestData(result)
      } catch (err) {
        setTestData(null)
        setErrorMsg(
          err instanceof Error ? err.message : "Failed to load test details."
        )
      } finally {
        setIsLoading(false)
      }
    },
    [testId]
  )

  useEffect(() => {
    void loadTest(fetchMode)
    return clearTimers
  }, [clearTimers, fetchMode, loadTest])

  const appendSimulatedOutcome = useCallback(
    (name: string, label: string) => {
      const newExp: Experiment = createSimulatedExperiment(label, name)
      const newRun: TestRun = {
        runId: `run-${Date.now().toString().slice(-4)}`,
        status: newExp.result,
        duration: newExp.result === "pass" ? 1340 : 2890,
        timestamp: new Date().toISOString(),
      }

      setTestData((prev) => {
        if (!prev) return prev
        return {
          ...prev,
          runs: [newRun, ...prev.runs],
          experiments: [newExp, ...prev.experiments],
        }
      })
    },
    []
  )

  const handleRunExperiment = (event: FormEvent) => {
    event.preventDefault()
    if (!testData || expRunning) return

    const trimmedName = expName.trim()
    if (!trimmedName) return

    clearTimers()

    if (prefersReducedMotion) {
      setExpStageIdx(MOCK_EXPERIMENT_STAGES.length - 1)
      appendSimulatedOutcome(trimmedName, expLabel)
      return
    }

    setExpRunning(true)
    setExpStageIdx(0)

    MOCK_EXPERIMENT_STAGES.forEach((_, idx) => {
      if (idx === 0) return
      const timerId = window.setTimeout(() => {
        setExpStageIdx(idx)
        if (idx === MOCK_EXPERIMENT_STAGES.length - 1) {
          setExpRunning(false)
          appendSimulatedOutcome(trimmedName, expLabel)
        }
      }, idx * 450)
      timersRef.current.push(timerId)
    })
  }

  const handleRunFilterKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return
    event.preventDefault()
    const delta = event.key === "ArrowRight" ? 1 : -1
    const nextIdx = (index + delta + RUN_FILTERS.length) % RUN_FILTERS.length
    setRunFilter(RUN_FILTERS[nextIdx].value)
    runFilterButtonsRef.current[nextIdx]?.focus()
  }

  const filteredRuns = useMemo(() => {
    if (!testData) return []
    if (runFilter === "all") return testData.runs
    return testData.runs.filter((run) => run.status === runFilter)
  }, [runFilter, testData])

  const activeStage =
    expStageIdx !== null ? MOCK_EXPERIMENT_STAGES[expStageIdx] : null

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
      {/* Top breadcrumb & state switcher */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/dashboard"
          className="inline-flex w-fit items-center gap-2 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text transition-colors hover:border-accent/60 hover:text-accent"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Dashboard</span>
        </Link>

        <DataModeSwitcher
          mode={fetchMode}
          isLoading={isLoading}
          onChange={setFetchMode}
          ariaLabel="Test detail data state"
        />
      </div>

      {isLoading ? (
        <LoadingState
          label={`Loading run history & experiments for ${testId}...`}
          rows={6}
        />
      ) : errorMsg ? (
        <ErrorState
          title="Unable to fetch test diagnostics"
          message={errorMsg}
          onRetry={() => {
            setFetchMode("normal")
            void loadTest("normal")
          }}
          backHref="/dashboard"
        />
      ) : !testData ? (
        <EmptyState
          title={`No test telemetry found for "${testId}"`}
          description="Either this test ID is not present in src/data/mock.ts or Empty preview mode is active."
          actionLabel={
            fetchMode === "empty" ? "Restore sample test" : undefined
          }
          onAction={
            fetchMode === "empty" ? () => setFetchMode("normal") : undefined
          }
        />
      ) : (
        <>
          {/* Test Identity & Summary Header */}
          <section
            aria-labelledby="test-detail-heading"
            className="rounded-xl border border-border bg-surface p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <StatusBadge status={testData.status} />
              <span className="rounded-full border border-flaky/35 bg-flaky/10 px-2.5 py-0.5 font-mono text-[11px] text-flaky">
                Sample data
              </span>
              <span className="font-mono text-xs text-muted">
                {testData.suite}
              </span>
            </div>

            <h1
              id="test-detail-heading"
              className="mt-3 break-words font-heading text-xl font-bold tracking-tight text-text sm:text-2xl"
            >
              {testData.name}
            </h1>

            <p className="mt-1.5 break-all font-mono text-xs text-accent">
              {testData.filePath}
            </p>

            <div className="mt-4 rounded-lg border border-border/80 bg-bg/70 p-3.5 text-sm">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-muted">
                Suspected Root Cause
              </span>
              <p className="mt-1 text-text/95">{testData.suspectCause}</p>
            </div>

            <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-lg border border-border/70 bg-bg/60 p-3">
                <dt className="text-xs text-muted">Flake Rate (7d)</dt>
                <dd className="mt-1 font-heading text-xl font-bold text-flaky">
                  {testData.flakeRate.toFixed(1)}%
                </dd>
              </div>
              <div className="rounded-lg border border-border/70 bg-bg/60 p-3">
                <dt className="text-xs text-muted">Avg Duration</dt>
                <dd className="mt-1 font-heading text-xl font-bold text-text">
                  {formatDuration(testData.avgDurationMs)}
                </dd>
              </div>
              <div className="rounded-lg border border-border/70 bg-bg/60 p-3">
                <dt className="flex items-center gap-1.5 text-xs text-muted">
                  <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
                  Branch
                </dt>
                <dd className="mt-1 truncate font-mono text-sm font-medium text-text">
                  {testData.branch}
                </dd>
              </div>
              <div className="rounded-lg border border-border/70 bg-bg/60 p-3">
                <dt className="flex items-center gap-1.5 text-xs text-muted">
                  <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Owner
                </dt>
                <dd className="mt-1 truncate font-mono text-sm font-medium text-text">
                  {testData.owner}
                </dd>
              </div>
            </dl>
          </section>

          {/* Duration Chart */}
          {testData.runs.length > 0 ? (
            <RunDurationChart runs={testData.runs} />
          ) : null}

          {/* Two-column layout for Runs & Experiments on lg+ */}
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Run History */}
            <section
              aria-labelledby="runs-heading"
              className="min-w-0 rounded-xl border border-border bg-surface lg:col-span-7"
            >
              <div className="space-y-3 border-b border-border p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2
                    id="runs-heading"
                    className="font-heading text-lg font-semibold text-text"
                  >
                    Run History ({filteredRuns.length})
                  </h2>
                  <span className="font-mono text-xs text-muted">
                    Last seen {formatTimestamp(testData.lastSeen)}
                  </span>
                </div>

                <div
                  role="group"
                  aria-label="Filter test runs by status"
                  className="flex flex-wrap items-center gap-1.5"
                >
                  {RUN_FILTERS.map((filter, idx) => {
                    const active = runFilter === filter.value
                    return (
                      <button
                        key={filter.value}
                        ref={(el) => {
                          runFilterButtonsRef.current[idx] = el
                        }}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setRunFilter(filter.value)}
                        onKeyDown={(e) => handleRunFilterKeyDown(e, idx)}
                        className={cn(
                          "rounded-lg border px-3 py-1 font-mono text-xs transition-colors",
                          active
                            ? "border-accent/60 bg-accent/15 text-accent"
                            : "border-border bg-bg text-muted hover:text-text"
                        )}
                      >
                        {filter.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              {filteredRuns.length === 0 ? (
                <div className="p-4">
                  <EmptyState
                    title="No runs match this status"
                    description="Switch back to All runs to inspect every captured CI invocation."
                    actionLabel="Show all runs"
                    onAction={() => setRunFilter("all")}
                  />
                </div>
              ) : (
                <>
                  {/* Desktop / Tablet Table */}
                  <div className="hidden overflow-x-auto sm:block">
                    <table className="w-full border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-border bg-bg/60 font-mono text-xs uppercase tracking-wider text-muted">
                          <th scope="col" className="px-4 py-2.5 font-medium">
                            Run ID
                          </th>
                          <th scope="col" className="px-4 py-2.5 font-medium">
                            Status
                          </th>
                          <th
                            scope="col"
                            className="px-4 py-2.5 text-right font-medium"
                          >
                            Duration
                          </th>
                          <th
                            scope="col"
                            className="px-4 py-2.5 text-right font-medium"
                          >
                            Timestamp
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/70">
                        {filteredRuns.map((run) => (
                          <tr key={run.runId} className="hover:bg-bg/40">
                            <td className="px-4 py-3 font-mono text-xs font-medium text-text">
                              {run.runId}
                            </td>
                            <td className="px-4 py-3">
                              <StatusBadge status={run.status} />
                            </td>
                            <td className="px-4 py-3 text-right font-mono text-xs text-text">
                              {formatDuration(run.duration)}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3 text-right font-mono text-xs text-muted">
                              {formatTimestamp(run.timestamp)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile 360px List */}
                  <ul className="divide-y divide-border sm:hidden">
                    {filteredRuns.map((run) => (
                      <li
                        key={run.runId}
                        className="flex items-center justify-between gap-3 p-4"
                      >
                        <div className="space-y-1">
                          <p className="font-mono text-xs font-semibold text-text">
                            {run.runId}
                          </p>
                          <p className="font-mono text-[11px] text-muted">
                            {formatTimestamp(run.timestamp)}
                          </p>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <StatusBadge status={run.status} />
                          <span className="font-mono text-xs text-text">
                            {formatDuration(run.duration)}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </section>

            {/* Reproduction Experiments & Simulator */}
            <section
              aria-labelledby="experiments-heading"
              className="min-w-0 space-y-4 rounded-xl border border-border bg-surface p-4 sm:p-5 lg:col-span-5"
            >
              <div>
                <div className="flex items-center gap-2">
                  <FlaskConical
                    className="h-4 w-4 text-accent"
                    aria-hidden="true"
                  />
                  <h2
                    id="experiments-heading"
                    className="font-heading text-lg font-semibold text-text"
                  >
                    Reproduction Experiments
                  </h2>
                </div>
                <p className="mt-1 text-xs text-muted">
                  Run a simulated isolation or timing trial to verify a
                  candidate fix.
                </p>
              </div>

              <form
                onSubmit={handleRunExperiment}
                className="space-y-3 rounded-lg border border-border bg-bg/70 p-3.5"
              >
                <div>
                  <label
                    htmlFor="experiment-name"
                    className="block font-mono text-[11px] text-muted"
                  >
                    Experiment name
                  </label>
                  <input
                    id="experiment-name"
                    type="text"
                    required
                    value={expName}
                    onChange={(e) => setExpName(e.target.value)}
                    placeholder="e.g. Deterministic clock seed"
                    className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-1.5 text-sm text-text placeholder:text-muted/70"
                  />
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                  <div className="flex-1">
                    <label
                      htmlFor="experiment-label"
                      className="block font-mono text-[11px] text-muted"
                    >
                      Category label
                    </label>
                    <select
                      id="experiment-label"
                      value={expLabel}
                      onChange={(e) => setExpLabel(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-1.5 font-mono text-xs text-text"
                    >
                      {MOCK_EXPERIMENT_LABELS.map((label) => (
                        <option key={label} value={label}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={expRunning}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-bg transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {expRunning ? (
                      <RefreshCw
                        className="h-3.5 w-3.5 motion-safe:animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{expRunning ? "Running..." : "Run Experiment"}</span>
                  </button>
                </div>

                {activeStage ? (
                  <ProgressBar
                    value={activeStage.progress}
                    label={activeStage.label}
                    ariaLabel="Simulated experiment progress"
                    trackClassName="bg-surface"
                    barHeightClassName="h-1.5"
                    className="pt-1"
                  />
                ) : null}
              </form>

              {testData.experiments.length === 0 ? (
                <EmptyState
                  title="No experiments recorded yet"
                  description="Use the form above to run a simulated verification experiment on this test."
                />
              ) : (
                <ul className="space-y-3" aria-label="Recorded experiments">
                  {testData.experiments.map((exp) => (
                    <li
                      key={exp.id}
                      className="rounded-lg border border-border bg-bg/60 p-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded border border-border bg-surface px-2 py-0.5 font-mono text-[11px] text-accent">
                          {exp.label}
                        </span>
                        <StatusBadge status={exp.result} />
                      </div>
                      <h3 className="mt-2 font-heading text-sm font-semibold text-text">
                        {exp.name}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-muted">
                        {exp.note}
                      </p>
                      <p className="mt-2 font-mono text-[10px] text-muted/80">
                        ID: {exp.id}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  )
}
