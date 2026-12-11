import type { Metadata } from "next"
import { DashboardView } from "@/components/dashboard/DashboardView"

export const metadata: Metadata = {
  title: "Dashboard",
  description:
    "7-day CI flakiness trend chart, suite metrics, and keyboard-navigable test triage table.",
}

export default function DashboardPage() {
  return <DashboardView />
}
