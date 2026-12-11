import Link from "next/link"

export function Footer() {
  return (
    <footer className="border-t border-border bg-bg">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-heading font-semibold text-text">FlakeHunter</span>
          <span aria-hidden="true">·</span>
          <span>CI flaky test detection &amp; triage workspace (Sample data)</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/" className="hover:text-text">
            Overview
          </Link>
          <Link href="/dashboard" className="hover:text-text">
            Dashboard
          </Link>
          <Link href="/tests/auth-token-refresh" className="hover:text-text">
            Sample Test
          </Link>
        </div>
      </div>
    </footer>
  )
}
