import * as React from "react"

import { cn } from "@/lib/utils"

export type SignatureHeroProps = {
  eyebrow?: string
  title?: string
  description?: string
  primaryCta?: string
  secondaryCta?: string
  className?: string
}

export function SignatureHero({
  eyebrow = "Signature",
  title = "Design systems with editorial polish",
  description = "Layered layouts, refined typography, and restrained motion for premium product experiences.",
  primaryCta = "Get started",
  secondaryCta = "View docs",
  className
}: SignatureHeroProps) {
  return (
    <section
      className={cn(
        "relative overflow-hidden rounded-[32px] border border-border bg-background p-8 shadow-[0_30px_80px_-60px_rgba(15,23,42,0.6)] md:p-12",
        className
      )}
    >
      <div className="absolute inset-0">
        <div className="absolute -left-24 -top-24 h-64 w-64 rounded-full bg-primary/15 blur-3xl" />
        <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-muted/30 blur-3xl" />
      </div>

      <div className="relative z-10 grid gap-10 md:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-5">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-muted-foreground">
            {eyebrow}
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
            {title}
          </h1>
          <p className="max-w-xl text-sm text-muted-foreground md:text-base">
            {description}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              className="rounded-full bg-primary px-6 py-2 text-sm font-semibold text-primary-foreground shadow-sm"
            >
              {primaryCta}
            </button>
            <button
              type="button"
              className="rounded-full border border-border px-6 py-2 text-sm font-semibold text-foreground"
            >
              {secondaryCta}
            </button>
          </div>
        </div>

        <div className="grid gap-4">
          {[
            {
              label: "Typography",
              value: "System-led type scales"
            },
            {
              label: "Layout",
              value: "Adaptive grid + spacing"
            },
            {
              label: "Motion",
              value: "Subtle, purposeful animations"
            }
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-border/60 bg-card/70 p-4 backdrop-blur"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                {item.label}
              </p>
              <p className="mt-2 text-sm font-semibold text-foreground">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
