import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card"

const features = [
  {
    title: "Ready-to-use layouts",
    description:
      "Prebuilt sections cover common marketing needs with polished spacing."
  },
  {
    title: "Built on trix-ui",
    description:
      "Compose sections from the same components and utilities you already use."
  },
  {
    title: "Customize in minutes",
    description:
      "Swap copy, colors, and structure without digging through abstractions."
  },
  {
    title: "Accessible by default",
    description:
      "Clear type hierarchy and focus styles that work out of the box."
  }
]

export function FeatureGridSection() {
  return (
    <section className="space-y-8">
      <div className="space-y-4 text-center">
        <Badge variant="outline">Why trix-ui sections</Badge>
        <div className="space-y-2">
          <h2 className="text-3xl font-semibold tracking-tight">
            Everything you need to launch faster.
          </h2>
          <p className="mx-auto max-w-2xl text-muted-foreground">
            Start with solid defaults, then adjust the tone to match your brand.
          </p>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {features.map((feature) => (
          <Card key={feature.title}>
            <CardHeader>
              <CardTitle className="text-lg">{feature.title}</CardTitle>
              <CardDescription>{feature.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-1.5 w-12 rounded-full bg-primary/70" />
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  )
}
