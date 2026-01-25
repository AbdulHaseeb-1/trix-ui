import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

const highlights = [
  "Copy and own the code",
  "Accessible defaults",
  "Tailwind-ready styling"
]

const metrics = [
  { label: "Teams", value: "240+" },
  { label: "Components", value: "40+" },
  { label: "Avg. setup", value: "10 min" }
]

export function HeroSection() {
  return (
    <section className="grid gap-10 rounded-3xl border border-border/60 bg-background/80 p-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
      <div className="space-y-6">
        <Badge variant="secondary">Lite UI sections</Badge>
        <div className="space-y-4">
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            Build landing pages faster with prebuilt sections.
          </h1>
          <p className="text-base text-muted-foreground sm:text-lg">
            Drop in polished layouts for hero, features, and calls to action.
            Keep the code, tweak the styles, and ship confidently.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button>Get started</Button>
          <Button variant="outline">Browse components</Button>
        </div>
        <ul className="grid gap-2 text-sm text-muted-foreground">
          {highlights.map((item) => (
            <li key={item} className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-foreground" />
              {item}
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-2xl border border-border/60 bg-muted/40 p-6">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          Results
        </p>
        <div className="mt-6 grid gap-4">
          {metrics.map((metric) => (
            <div
              key={metric.label}
              className="flex items-baseline justify-between border-b border-border/40 pb-3 last:border-0 last:pb-0"
            >
              <span className="text-sm text-muted-foreground">
                {metric.label}
              </span>
              <span className="text-lg font-semibold">{metric.value}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
