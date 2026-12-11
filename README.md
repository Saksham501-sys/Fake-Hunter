# FlakeHunter

**FlakeHunter** is a Next.js 14 App Router telemetry web application for identifying flaky CI tests, tracking 7-day stability trends, and validating fixes with isolated reproduction experiments.

> **Sample data notice:** All test runs, trend metrics, and experiment results are currently served from [`src/data/mock.ts`](src/data/mock.ts) and labeled with a visible **"Sample data"** banner. No external backend or database is required to run locally.

---

## Folder Structure

```text
flakehunter/
├── package.json
├── next.config.js
├── tsconfig.json
├── tailwind.config.ts
├── postcss.config.js
├── .eslintrc.json
├── README.md
└── src/
    ├── app/
    │   ├── layout.tsx                 # Root layout, Google Fonts, metadata, skip link
    │   ├── globals.css                # Tailwind directives, base dark tokens, focus-visible
    │   ├── page.tsx                   # Landing page (/)
    │   ├── dashboard/
    │   │   └── page.tsx               # Dashboard (/dashboard)
    │   └── tests/
    │       └── [id]/
    │           └── page.tsx           # Test detail (/tests/[id])
    ├── components/
    │   ├── DataModeSwitcher.tsx       # Sample / Empty / Error state preview controls
    │   ├── Footer.tsx                 # Minimal footer
    │   ├── MotionProvider.tsx         # Framer Motion reducedMotion="user" config
    │   ├── Navbar.tsx                 # Responsive top navigation (360px+ mobile menu)
    │   ├── ProgressBar.tsx            # Accessible simulated progress indicator
    │   ├── SampleDataBanner.tsx       # Persistent "Sample data" banner
    │   ├── StateViews.tsx             # Loading, Empty, and Error UI components
    │   ├── StatusBadge.tsx            # High-contrast pass / fail / flaky badges
    │   ├── landing/
    │   │   ├── LandingView.tsx        # Hero, staggered capability grid, sample preview
    │   │   └── TerminalSimulator.tsx  # Animated CLI scan + simulated progress bar
    │   ├── dashboard/
    │   │   ├── DashboardView.tsx      # KPI summary, filters, keyboard-navigable table
    │   │   └── FlakinessTrendChart.tsx# Recharts 7-day flakiness trend area chart
    │   └── tests/
    │       ├── RunDurationChart.tsx   # Recharts per-run duration bar chart
    │       └── TestDetailView.tsx     # Run history, root cause, experiment runner
    ├── data/
    │   └── mock.ts                    # Isolated sample data & async fetchers
    ├── lib/
    │   └── utils.ts                   # cn, formatDuration, formatTimestamp helpers
    └── types/
        └── test.ts                    # TestStatus, TestRun, Experiment, FlakyTest, etc.
```

---

## Tech Stack & Design System

- **Framework:** Next.js `14.2.0` (App Router), React `18`, TypeScript (`strict: true`)
- **Styling:** Tailwind CSS with dark telemetry tokens in `tailwind.config.ts`:
  - `bg` (`#0B0E14`), `surface` (`#131824`), `text` (`#E6EAF2`), `border` (`#1F2937`)
  - `accent` (`#38BDF8` / `#818CF8`), `pass` (`#34D399`), `fail` (`#FB7185`), `flaky` (`#FBBF24`)
- **Typography:** `Space Grotesk` (headings), `Inter` (body), and `JetBrains Mono` (code/telemetry) loaded via `next/font/google`
- **Motion:** Framer Motion for staggered grid reveal, terminal typing, and simulated scan progress bars, wrapped in `<MotionConfig reducedMotion="user">`
- **Charts:** Recharts (`ResponsiveContainer`, `AreaChart` for 7-day flakiness trend, `BarChart` for per-run durations) with screen-reader summary tables
- **Accessibility:**
  - Skip-to-main-content link and semantic landmarks (`header`, `nav`, `main`, `footer`)
  - High-contrast status badges with both icons and text labels
  - `focus-visible` outlines across all interactive controls
  - Keyboard-navigable status filters (`ArrowLeft` / `ArrowRight`) and test rows (`ArrowUp` / `ArrowDown` / `Home` / `End` / `Enter`)
  - Responsive layouts from `360px` mobile (stacked cards + mobile nav) to wide desktop

---

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

3. **Run quality checks & production build:**
   ```bash
   npm run typecheck
   npm run lint
   npm run build
   npm run start
   ```

---

## Connecting a Real Telemetry API

All sample fixtures and simulated fetch delays live in [`src/data/mock.ts`](src/data/mock.ts). To connect live CI data without modifying any UI components:

1. Replace the bodies of `fetchDashboardData` and `fetchTestById` in `src/data/mock.ts` with calls to your CI telemetry API endpoints returning `DashboardPayload` and `FlakyTest | null` (matching [`src/types/test.ts`](src/types/test.ts)).
2. Update or remove [`src/components/SampleDataBanner.tsx`](src/components/SampleDataBanner.tsx) and the `"Sample data"` badges once real data is wired.
