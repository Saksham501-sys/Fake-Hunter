import type {
  DailyTrendPoint,
  DashboardMetrics,
  DashboardPayload,
  DataFetchMode,
  Experiment,
  FlakyTest,
  SimulationStage,
} from "@/types/test"

/**
 * Isolated sample dataset for FlakeHunter.
 * Replace `fetchDashboardData` and `fetchTestById` with real API requests
 * when connecting to a live CI telemetry backend—components require no edits.
 */

export const MOCK_TREND_7D: DailyTrendPoint[] = [
  { day: "Day 1", dateLabel: "Dec 05", flakeRate: 14.2, flakyCount: 9, failCount: 4, passCount: 112 },
  { day: "Day 2", dateLabel: "Dec 06", flakeRate: 16.8, flakyCount: 11, failCount: 5, passCount: 109 },
  { day: "Day 3", dateLabel: "Dec 07", flakeRate: 12.5, flakyCount: 8, failCount: 3, passCount: 115 },
  { day: "Day 4", dateLabel: "Dec 08", flakeRate: 19.4, flakyCount: 13, failCount: 6, passCount: 105 },
  { day: "Day 5", dateLabel: "Dec 09", flakeRate: 15.1, flakyCount: 10, failCount: 4, passCount: 111 },
  { day: "Day 6", dateLabel: "Dec 10", flakeRate: 11.7, flakyCount: 7, failCount: 3, passCount: 117 },
  { day: "Day 7", dateLabel: "Dec 11", flakeRate: 9.8, flakyCount: 6, failCount: 2, passCount: 121 },
]

export const MOCK_TESTS: FlakyTest[] = [
  {
    id: "auth-token-refresh",
    name: "refreshes expired JWT silently before queued API calls",
    suite: "e2e/auth",
    filePath: "tests/e2e/auth/token-refresh.spec.ts",
    status: "flaky",
    flakeRate: 28.6,
    totalRuns7d: 42,
    avgDurationMs: 2480,
    lastSeen: "2026-12-11T11:18:00Z",
    owner: "platform-auth",
    branch: "main",
    suspectCause: "Race between parallel 401 responses and single-flight refresh mutex",
    runs: [
      { runId: "run-9482", status: "pass", duration: 2140, timestamp: "2026-12-11T11:18:00Z" },
      { runId: "run-9479", status: "fail", duration: 4820, timestamp: "2026-12-11T09:42:00Z" },
      { runId: "run-9471", status: "pass", duration: 2290, timestamp: "2026-12-11T06:15:00Z" },
      { runId: "run-9464", status: "flaky", duration: 3610, timestamp: "2026-12-10T22:04:00Z" },
      { runId: "run-9458", status: "pass", duration: 2080, timestamp: "2026-12-10T18:30:00Z" },
      { runId: "run-9450", status: "fail", duration: 4910, timestamp: "2026-12-10T14:11:00Z" },
      { runId: "run-9442", status: "pass", duration: 2190, timestamp: "2026-12-10T09:05:00Z" },
      { runId: "run-9431", status: "pass", duration: 2105, timestamp: "2026-12-09T19:47:00Z" },
    ],
    experiments: [
      {
        id: "exp-101",
        name: "Single-flight promise lock",
        label: "Isolation",
        result: "pass",
        note: "10/10 consecutive passes after deduplicating concurrent refresh requests.",
      },
      {
        id: "exp-102",
        name: "Default CI retry x2",
        label: "Retry Policy",
        result: "flaky",
        note: "Passed on 2nd attempt in 3 out of 10 runs; masks underlying race.",
      },
      {
        id: "exp-103",
        name: "Simulated 150ms token endpoint jitter",
        label: "Chaos Timing",
        result: "fail",
        note: "Reproduces 401 storm when refresh latency exceeds request timeout budget.",
      },
    ],
  },
  {
    id: "checkout-inventory-lock",
    name: "prevents overselling when two carts submit simultaneously",
    suite: "integration/orders",
    filePath: "tests/integration/orders/inventory-lock.test.ts",
    status: "flaky",
    flakeRate: 21.4,
    totalRuns7d: 56,
    avgDurationMs: 1840,
    lastSeen: "2026-12-11T10:55:00Z",
    owner: "commerce-core",
    branch: "feat/cart-reservations",
    suspectCause: "Shared test database seed sequence collides under parallel workers",
    runs: [
      { runId: "run-9480", status: "pass", duration: 1620, timestamp: "2026-12-11T10:55:00Z" },
      { runId: "run-9475", status: "flaky", duration: 2890, timestamp: "2026-12-11T08:20:00Z" },
      { runId: "run-9468", status: "pass", duration: 1710, timestamp: "2026-12-10T21:14:00Z" },
      { runId: "run-9461", status: "fail", duration: 3120, timestamp: "2026-12-10T17:02:00Z" },
      { runId: "run-9452", status: "pass", duration: 1590, timestamp: "2026-12-10T11:44:00Z" },
      { runId: "run-9440", status: "pass", duration: 1680, timestamp: "2026-12-09T20:10:00Z" },
    ],
    experiments: [
      {
        id: "exp-201",
        name: "Per-worker schema isolation",
        label: "DB Isolation",
        result: "pass",
        note: "Zero deadlocks across 20 parallel worker invocations.",
      },
      {
        id: "exp-202",
        name: "Shared container pool",
        label: "Baseline",
        result: "flaky",
        note: "Intermittent serialization failures under 4+ concurrent test threads.",
      },
    ],
  },
  {
    id: "realtime-ws-reconnect",
    name: "resubscribes active channels after WebSocket drop",
    suite: "e2e/realtime",
    filePath: "tests/e2e/realtime/ws-reconnect.spec.ts",
    status: "flaky",
    flakeRate: 16.0,
    totalRuns7d: 50,
    avgDurationMs: 3290,
    lastSeen: "2026-12-11T10:12:00Z",
    owner: "realtime-infra",
    branch: "main",
    suspectCause: "Fixed 250ms sleep before asserting reconnect frame in headless browser",
    runs: [
      { runId: "run-9478", status: "pass", duration: 3020, timestamp: "2026-12-11T10:12:00Z" },
      { runId: "run-9470", status: "pass", duration: 3110, timestamp: "2026-12-11T05:30:00Z" },
      { runId: "run-9460", status: "flaky", duration: 4180, timestamp: "2026-12-10T16:40:00Z" },
      { runId: "run-9449", status: "fail", duration: 5100, timestamp: "2026-12-10T09:22:00Z" },
      { runId: "run-9438", status: "pass", duration: 2980, timestamp: "2026-12-09T18:15:00Z" },
    ],
    experiments: [
      {
        id: "exp-301",
        name: "Event-driven ACK waiter",
        label: "Determinism",
        result: "pass",
        note: "Replaced static timeout with explicit subscription ACK assertion; 12/12 pass.",
      },
    ],
  },
  {
    id: "webhook-signature-verify",
    name: "rejects replayed webhook payloads older than tolerance window",
    suite: "unit/security",
    filePath: "tests/unit/security/webhook-signature.test.ts",
    status: "fail",
    flakeRate: 8.3,
    totalRuns7d: 36,
    avgDurationMs: 420,
    lastSeen: "2026-12-11T11:02:00Z",
    owner: "security-eng",
    branch: "fix/clock-skew",
    suspectCause: "Deterministic failure after DST/UTC boundary change without frozen clock",
    runs: [
      { runId: "run-9481", status: "fail", duration: 435, timestamp: "2026-12-11T11:02:00Z" },
      { runId: "run-9474", status: "fail", duration: 410, timestamp: "2026-12-11T08:01:00Z" },
      { runId: "run-9466", status: "fail", duration: 428, timestamp: "2026-12-10T20:45:00Z" },
      { runId: "run-9455", status: "pass", duration: 398, timestamp: "2026-12-10T13:19:00Z" },
    ],
    experiments: [
      {
        id: "exp-401",
        name: "Freeze system clock to epoch",
        label: "Mock Clock",
        result: "pass",
        note: "Eliminates wall-clock drift near tolerance boundary.",
      },
    ],
  },
  {
    id: "search-debounce-keyboard",
    name: "updates results list on ArrowDown + Enter keyboard selection",
    suite: "e2e/a11y",
    filePath: "tests/e2e/a11y/search-combobox.spec.ts",
    status: "flaky",
    flakeRate: 13.5,
    totalRuns7d: 37,
    avgDurationMs: 1490,
    lastSeen: "2026-12-11T09:15:00Z",
    owner: "design-systems",
    branch: "main",
    suspectCause: "Keystroke dispatched before hydration completes on low-CPU CI runner",
    runs: [
      { runId: "run-9476", status: "pass", duration: 1410, timestamp: "2026-12-11T09:15:00Z" },
      { runId: "run-9465", status: "flaky", duration: 2150, timestamp: "2026-12-10T19:50:00Z" },
      { runId: "run-9453", status: "pass", duration: 1380, timestamp: "2026-12-10T12:08:00Z" },
      { runId: "run-9441", status: "pass", duration: 1440, timestamp: "2026-12-09T21:33:00Z" },
    ],
    experiments: [],
  },
  {
    id: "csv-export-streaming",
    name: "streams 25k filtered rows without truncating UTF-8 headers",
    suite: "integration/reports",
    filePath: "tests/integration/reports/csv-export.test.ts",
    status: "pass",
    flakeRate: 0,
    totalRuns7d: 64,
    avgDurationMs: 910,
    lastSeen: "2026-12-11T11:25:00Z",
    owner: "data-platform",
    branch: "main",
    suspectCause: "Stable — zero status transitions over last 64 runs",
    runs: [
      { runId: "run-9483", status: "pass", duration: 890, timestamp: "2026-12-11T11:25:00Z" },
      { runId: "run-9477", status: "pass", duration: 905, timestamp: "2026-12-11T09:30:00Z" },
      { runId: "run-9469", status: "pass", duration: 920, timestamp: "2026-12-11T04:12:00Z" },
      { runId: "run-9459", status: "pass", duration: 915, timestamp: "2026-12-10T18:55:00Z" },
    ],
    experiments: [
      {
        id: "exp-501",
        name: "Backpressure soak run x15",
        label: "Verification",
        result: "pass",
        note: "Consistent byte counts and checksum across all 15 runs.",
      },
    ],
  },
  {
    id: "billing-proration-calc",
    name: "computes mid-cycle plan upgrade credit to nearest cent",
    suite: "unit/billing",
    filePath: "tests/unit/billing/proration.test.ts",
    status: "pass",
    flakeRate: 0,
    totalRuns7d: 78,
    avgDurationMs: 145,
    lastSeen: "2026-12-11T11:24:00Z",
    owner: "billing-eng",
    branch: "main",
    suspectCause: "Stable — pure deterministic calculation",
    runs: [
      { runId: "run-9484", status: "pass", duration: 142, timestamp: "2026-12-11T11:24:00Z" },
      { runId: "run-9472", status: "pass", duration: 148, timestamp: "2026-12-11T07:10:00Z" },
      { runId: "run-9463", status: "pass", duration: 144, timestamp: "2026-12-10T21:55:00Z" },
    ],
    experiments: [],
  },
  {
    id: "pdf-render-timeout",
    name: "generates multi-page summary report within 4s SLA",
    suite: "integration/reports",
    filePath: "tests/integration/reports/pdf-render.test.ts",
    status: "fail",
    flakeRate: 4.5,
    totalRuns7d: 22,
    avgDurationMs: 4310,
    lastSeen: "2026-12-11T09:58:00Z",
    owner: "data-platform",
    branch: "chore/font-subset",
    suspectCause: "Cold font cache fetch exceeds 4000ms timeout assertion",
    runs: [
      { runId: "run-9473", status: "fail", duration: 4380, timestamp: "2026-12-11T09:58:00Z" },
      { runId: "run-9462", status: "fail", duration: 4290, timestamp: "2026-12-10T17:44:00Z" },
      { runId: "run-9447", status: "pass", duration: 3890, timestamp: "2026-12-10T08:12:00Z" },
    ],
    experiments: [
      {
        id: "exp-601",
        name: "Pre-warmed local font assets",
        label: "Asset Cache",
        result: "pass",
        note: "Dropped average render time from 4,310 ms to 1,120 ms.",
      },
    ],
  },
]

export const MOCK_TERMINAL_LINES: string[] = [
  "$ npx flakehunter scan --window 7d --branch main",
  "[1/4] Reading 385 CI run artifacts from sample workspace...",
  "[2/4] Computing pass/fail transition matrix across 8 test suites...",
  "[3/4] Flagged 4 flaky tests (highest: auth-token-refresh @ 28.6%)",
  "[4/4] Report ready -> /dashboard (sample data mode)",
]

export const MOCK_SIMULATION_STAGES: SimulationStage[] = [
  { label: "Collecting CI run logs", detail: "Parsing JUnit & Playwright JSON traces", progress: 25 },
  { label: "Building transition matrix", detail: "Detecting pass <-> fail flips on identical SHAs", progress: 55 },
  { label: "Scoring flake confidence", detail: "Weighting recency and retry outcomes over 7 days", progress: 82 },
  { label: "Telemetry updated", detail: "Sample scan complete — 4 flaky candidates ranked", progress: 100 },
]

export const MOCK_EXPERIMENT_LABELS: string[] = [
  "Isolation",
  "Retry Policy",
  "Mock Clock",
  "Chaos Timing",
]

export const MOCK_EXPERIMENT_STAGES: Array<{ label: string; progress: number }> = [
  { label: "Provisioning isolated runner", progress: 30 },
  { label: "Executing 10x reproduction loop", progress: 70 },
  { label: "Recording experiment outcome", progress: 100 },
]

export function computeMetrics(tests: FlakyTest[]): DashboardMetrics {
  const totalTests = tests.length
  const passingTests = tests.filter((t) => t.status === "pass").length
  const flakyTests = tests.filter((t) => t.status === "flaky").length
  const failingTests = tests.filter((t) => t.status === "fail").length
  const overallFlakeRate =
    totalTests === 0
      ? 0
      : Number((tests.reduce((acc, item) => acc + item.flakeRate, 0) / totalTests).toFixed(1))

  return {
    totalTests,
    passingTests,
    flakyTests,
    failingTests,
    overallFlakeRate,
  }
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Simulated async fetcher for the Dashboard page.
 * Swap the body with `fetch("/api/dashboard")` without changing page components.
 */
export async function fetchDashboardData(
  mode: DataFetchMode = "normal",
  delayMs = 320
): Promise<DashboardPayload> {
  await wait(delayMs)

  if (mode === "error") {
    throw new Error("Unable to reach sample telemetry store (simulated network error).")
  }

  if (mode === "empty") {
    return {
      metrics: computeMetrics([]),
      trend7d: [],
      tests: [],
      generatedAt: new Date().toISOString(),
    }
  }

  return {
    metrics: computeMetrics(MOCK_TESTS),
    trend7d: MOCK_TREND_7D,
    tests: MOCK_TESTS,
    generatedAt: "2026-12-11T11:25:00Z",
  }
}

/**
 * Simulated async fetcher for the Test Detail page.
 */
export async function fetchTestById(
  id: string,
  mode: DataFetchMode = "normal",
  delayMs = 260
): Promise<FlakyTest | null> {
  await wait(delayMs)

  if (mode === "error") {
    throw new Error(`Failed to load telemetry for test "${id}" (simulated error).`)
  }

  if (mode === "empty") {
    return null
  }

  return MOCK_TESTS.find((item) => item.id === id) ?? null
}

/**
 * Creates a deterministic-looking simulated reproduction experiment for UI interaction.
 */
export function createSimulatedExperiment(label: string, name: string): Experiment {
  const outcomes: Array<{ result: Experiment["result"]; note: string }> = [
    {
      result: "pass",
      note: "10/10 simulated runs passed cleanly under isolated seed state.",
    },
    {
      result: "flaky",
      note: "8/10 runs passed; 2 runs timed out waiting on async state flush.",
    },
    {
      result: "fail",
      note: "Reproduced deterministic assertion mismatch under injected latency.",
    },
  ]

  const hash = (name.length + label.length) % outcomes.length
  const picked = outcomes[hash]

  return {
    id: `exp-${Date.now().toString().slice(-4)}`,
    name,
    label,
    result: picked.result,
    note: picked.note,
  }
}
