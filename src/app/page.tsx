import type { Metadata } from "next"
import { LandingView } from "@/components/landing/LandingView"

export const metadata: Metadata = {
  title: {
    absolute: "FlakeHunter — CI Flaky Test Telemetry",
  },
  description:
    "FlakeHunter overview — detect flaky CI tests, inspect 7-day stability telemetry, and run isolated reproduction experiments.",
}

export default function HomePage() {
  return <LandingView />
}
