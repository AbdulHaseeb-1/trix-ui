import { Button } from "@/components/ui/button"

export function CtaSection() {
  return (
    <section className="rounded-3xl border border-border/60 bg-card p-8 text-card-foreground">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-2">
          <h2 className="text-2xl font-semibold tracking-tight">
            Ready to ship your next release?
          </h2>
          <p className="max-w-2xl text-muted-foreground">
            Copy this section, update the content, and push to production today.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button>Start building</Button>
          <Button variant="outline">Talk to sales</Button>
        </div>
      </div>
    </section>
  )
}
