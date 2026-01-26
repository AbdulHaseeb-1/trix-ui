"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  TelemetryWrap,
  type TelemetryEvent,
  type TelemetryWrapProps,
} from "@/components/wrappers/telemetry";

export type TelemetryFeatureItem = {
  title: string;
  description: string;
  badgeText?: string;
  metric?: string;
  eventKey?: string;
};

export type TelemetryFeatureGridSectionProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  features: TelemetryFeatureItem[];
  eventKeyPrefix?: string;
  track?: TelemetryWrapProps["track"];
  onEvent?: (event: TelemetryEvent) => void;
  className?: string;
};

function toEventKey(value: string): string {
  const normalized = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

  return normalized.length > 0 ? normalized : "item";
}

export function TelemetryFeatureGridSection({
  eyebrow = "Telemetry",
  title,
  description,
  features,
  eventKeyPrefix = "feature",
  track,
  onEvent,
  className,
}: TelemetryFeatureGridSectionProps): JSX.Element {
  return (
    <section className={cn("space-y-6", className)}>
      <header className="space-y-2">
        <Badge variant="info" tone="soft" size="sm">
          {eyebrow}
        </Badge>
        <h2 className="text-2xl font-semibold text-foreground md:text-3xl">
          {title}
        </h2>
        {description ? (
          <p className="max-w-2xl text-sm text-muted-foreground">{description}</p>
        ) : null}
      </header>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {features.map((feature, index) => {
          const keyBase = feature.eventKey ?? feature.title;
          const keySuffix = toEventKey(keyBase);
          const eventKey = `${eventKeyPrefix}.${keySuffix}.${index + 1}`;

          return (
            <TelemetryWrap
              key={eventKey}
              eventKey={eventKey}
              track={track}
              onEvent={onEvent}
            >
              <Card className="h-full border-border/70 bg-background/70">
                <CardHeader className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <CardTitle className="text-base">{feature.title}</CardTitle>
                    {feature.badgeText ? (
                      <Badge variant="secondary" tone="soft" size="sm">
                        {feature.badgeText}
                      </Badge>
                    ) : null}
                  </div>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Last synced</span>
                    <span>{feature.metric ?? "2 min ago"}</span>
                  </div>
                </CardContent>
              </Card>
            </TelemetryWrap>
          );
        })}
      </div>
    </section>
  );
}
