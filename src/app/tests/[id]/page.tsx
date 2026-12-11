import type { Metadata } from "next"
import { TestDetailView } from "@/components/tests/TestDetailView"
import { MOCK_TESTS } from "@/data/mock"

interface TestDetailPageProps {
  params: { id: string }
}

export function generateMetadata({ params }: TestDetailPageProps): Metadata {
  const found = MOCK_TESTS.find((t) => t.id === params.id)
  return {
    title: found ? `${found.id} — Test Detail` : "Test Not Found",
    description: found
      ? `Run history and reproduction experiments for ${found.name}.`
      : "Inspect individual test run history and triage experiments.",
  }
}

export default function TestDetailPage({ params }: TestDetailPageProps) {
  return <TestDetailView testId={params.id} />
}
