import type { Metadata } from "next"
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google"
import type { ReactNode } from "react"
import { Footer } from "@/components/Footer"
import { MotionProvider } from "@/components/MotionProvider"
import { Navbar } from "@/components/Navbar"
import { SampleDataBanner } from "@/components/SampleDataBanner"
import { cn } from "@/lib/utils"
import "./globals.css"

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
})

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
})

export const metadata: Metadata = {
  title: {
    default: "FlakeHunter — CI Flaky Test Telemetry",
    template: "%s | FlakeHunter",
  },
  description:
    "Detect non-deterministic tests, track 7-day flakiness trends, and validate fixes with isolated reproduction experiments.",
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={cn(
        "dark",
        spaceGrotesk.variable,
        inter.variable,
        jetbrainsMono.variable
      )}
    >
      <body className="flex min-h-screen flex-col bg-bg font-sans text-text antialiased selection:bg-accent/30 selection:text-text">
        <MotionProvider>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-bg"
          >
            Skip to main content
          </a>
          <Navbar />
          <SampleDataBanner />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <Footer />
        </MotionProvider>
      </body>
    </html>
  )
}
