export type TestStatus = "pass" | "fail" | "flaky"

export interface TestRun {
  runId: string
  status: TestStatus
  duration: number
  timestamp: string
}

export interface Experiment {
  id: string
  name: string
  label: string
  result: TestStatus
  note: string
}

export interface FlakyTest {
  id: string
  name: string
  suite: string
  filePath: string
  status: TestStatus
  flakeRate: number
  totalRuns7d: number
  avgDurationMs: number
  lastSeen: string
  owner: string
  branch: string
  suspectCause: string
  runs: TestRun[]
  experiments: Experiment[]
}

export interface DailyTrendPoint {
  day: string
  dateLabel: string
  flakeRate: number
  flakyCount: number
  failCount: number
  passCount: number
}

export interface DashboardMetrics {
  totalTests: number
  passingTests: number
  flakyTests: number
  failingTests: number
  overallFlakeRate: number
}

export interface DashboardPayload {
  metrics: DashboardMetrics
  trend7d: DailyTrendPoint[]
  tests: FlakyTest[]
  generatedAt: string
}

export interface SimulationStage {
  label: string
  detail: string
  progress: number
}

export type DataFetchMode = "normal" | "empty" | "error"
