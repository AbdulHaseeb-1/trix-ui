"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AccessGate,
  type GateMode,
} from "@/components/wrappers/access-gate";
import { InteractiveWrap } from "@/components/wrappers/Inter";

export type AccessHeroAction = {
  label: string;
  onClick?: () => void;
  disabled?: boolean;
};

export type AccessHeroGate = {
  mode?: GateMode;
  minPlan?: string;
  planOrder?: string[];
  requireAllRoles?: string[];
  requireAnyRole?: string[];
  requireAllFlags?: string[];
  requireAnyFlag?: string[];
  forbidRoles?: string[];
  overlayTitle?: string;
  overlayDescription?: string;
  ctaLabel?: string;
  onCtaClick?: () => void;
  fallback?: React.ReactNode;
};

export type AccessHeroAccess = {
  roles?: string[];
  flags?: Record<string, boolean>;
  plan?: string;
};

export type AccessHeroSectionProps = {
  eyebrow?: string;
  title: string;
  description: string;
  highlights?: string[];
  primaryAction?: AccessHeroAction;
  secondaryAction?: AccessHeroAction;
  gate?: AccessHeroGate;
  access?: AccessHeroAccess;
  className?: string;
};

const DEFAULT_HIGHLIGHTS: string[] = [
  "Granular roles and permissions",
  "Usage insights per workspace",
  "Feature flags by environment",
];

export function AccessHeroSection({
  eyebrow = "Access control",
  title,
  description,
  highlights = DEFAULT_HIGHLIGHTS,
  primaryAction,
  secondaryAction,
  gate,
  access,
  className,
}: AccessHeroSectionProps): JSX.Element {
  const {
    mode = "preview",
    minPlan = "pro",
    planOrder,
    requireAllRoles,
    requireAnyRole,
    requireAllFlags,
    requireAnyFlag,
    forbidRoles,
    overlayTitle = "Upgrade required",
    overlayDescription = "Unlock advanced permissions and analytics.",
    ctaLabel = "Upgrade plan",
    onCtaClick,
    fallback,
  } = gate ?? {};

  const resolvedPrimary: AccessHeroAction = primaryAction ?? {
    label: "Request access",
  };

  const resolvedSecondary: AccessHeroAction | undefined = secondaryAction ?? {
    label: "View docs",
  };

  return (
    <section className={cn("relative overflow-hidden rounded-3xl border border-border/60 bg-card", className)}>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(59,130,246,0.16),transparent_55%)]" />
      <AccessGate
        mode={mode}
        minPlan={minPlan}
        planOrder={planOrder}
        requireAllRoles={requireAllRoles}
        requireAnyRole={requireAnyRole}
        requireAllFlags={requireAllFlags}
        requireAnyFlag={requireAnyFlag}
        forbidRoles={forbidRoles}
        overlayTitle={overlayTitle}
        overlayDescription={overlayDescription}
        ctaLabel={ctaLabel}
        onCtaClick={onCtaClick}
        fallback={fallback}
        roles={access?.roles}
        flags={access?.flags}
        plan={access?.plan}
        className="relative"
      >
        <div className="relative z-[1] grid gap-8 px-6 py-10 md:grid-cols-[1.2fr_0.8fr] md:px-10">
          <div className="space-y-5">
            <Badge variant="info" tone="soft" size="sm">
              {eyebrow}
            </Badge>
            <div className="space-y-3">
              <h2 className="text-3xl font-semibold text-foreground md:text-4xl">
                {title}
              </h2>
              <p className="text-sm text-muted-foreground">{description}</p>
            </div>
            <ul className="grid gap-2 text-sm text-foreground/80">
              {highlights.map((item, index) => (
                <li key={`${item}-${index}`} className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center gap-3">
              <InteractiveWrap
                press
                hoverGlow
                glowColor="rgba(59, 130, 246, 0.9)"
                glowOpacity={0.35}
                className="inline-flex"
              >
                <Button
                  type="button"
                  size="lg"
                  onClick={resolvedPrimary.onClick}
                  disabled={resolvedPrimary.disabled}
                >
                  {resolvedPrimary.label}
                </Button>
              </InteractiveWrap>
              {resolvedSecondary ? (
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={resolvedSecondary.onClick}
                  disabled={resolvedSecondary.disabled}
                >
                  {resolvedSecondary.label}
                </Button>
              ) : null}
            </div>
          </div>
          <div className="grid gap-4">
            <div className="rounded-2xl border border-border/70 bg-background/80 p-4 shadow-sm">
              <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                Policy coverage
              </div>
              <div className="mt-3 text-2xl font-semibold text-foreground">92%</div>
              <p className="mt-1 text-xs text-muted-foreground">
                Policies applied across all projects.
              </p>
            </div>
            <div className="rounded-2xl border border-border/70 bg-background/80 p-4 shadow-sm">
              <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                Active roles
              </div>
              <div className="mt-3 flex items-end gap-2">
                <span className="text-2xl font-semibold text-foreground">14</span>
                <span className="text-xs text-muted-foreground">team roles</span>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {["Owner", "Admin", "Editor", "Billing"].map((label) => (
                  <Badge key={label} variant="secondary" tone="soft" size="sm">
                    {label}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </div>
      </AccessGate>
    </section>
  );
}
