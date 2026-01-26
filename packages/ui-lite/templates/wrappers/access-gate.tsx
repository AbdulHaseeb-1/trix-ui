"use client";

import * as React from "react";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { Lock } from "lucide-react";

export type AccessPlan = string;

export type AccessContextValue = {
  roles: string[];
  flags: Record<string, boolean>;
  plan?: AccessPlan;
};

const AccessContext = React.createContext<AccessContextValue | null>(null);

export function AccessProvider({
  value,
  children,
}: {
  value: AccessContextValue;
  children: React.ReactNode;
}) {
  return <AccessContext.Provider value={value}>{children}</AccessContext.Provider>;
}

export function useAccess() {
  const ctx = React.useContext(AccessContext);
  return (
    ctx ?? {
      roles: [],
      flags: {},
      plan: undefined,
    }
  );
}

export type GateMode = "hide" | "disable" | "preview" | "fallback";

export type GateDecision =
  | { allowed: true }
  | {
      allowed: false;
      reason:
        | "missing_required_role"
        | "forbidden_role"
        | "feature_disabled"
        | "plan_required";
      details?: string;
    };

function comparePlan(
  current: string | undefined,
  required: string | undefined,
  order: string[]
) {
  if (!required) return true;
  if (!current) return false;

  const c = order.indexOf(current);
  const r = order.indexOf(required);

  // If plan isn't found in order, treat as insufficient
  if (c === -1 || r === -1) return false;

  return c >= r;
}

function evaluateGate(params: {
  roles: string[];
  flags: Record<string, boolean>;
  plan?: string;

  requireAllRoles?: string[];
  requireAnyRole?: string[];
  forbidRoles?: string[];
  requireAllFlags?: string[];
  requireAnyFlag?: string[];
  minPlan?: string;
  planOrder: string[];
}): GateDecision {
  const {
    roles,
    flags,
    plan,

    requireAllRoles,
    requireAnyRole,
    forbidRoles,
    requireAllFlags,
    requireAnyFlag,
    minPlan,
    planOrder,
  } = params;

  // ❌ forbidden roles
  if (forbidRoles?.length) {
    const hit = forbidRoles.some((r) => roles.includes(r));
    if (hit) {
      return { allowed: false, reason: "forbidden_role" };
    }
  }

  // ❌ require ALL roles
  if (requireAllRoles?.length) {
    const ok = requireAllRoles.every((r) => roles.includes(r));
    if (!ok) {
      return { allowed: false, reason: "missing_required_role" };
    }
  }

  // ❌ require ANY role
  if (requireAnyRole?.length) {
    const ok = requireAnyRole.some((r) => roles.includes(r));
    if (!ok) {
      return { allowed: false, reason: "missing_required_role" };
    }
  }

  // ❌ require ALL flags enabled
  if (requireAllFlags?.length) {
    const ok = requireAllFlags.every((f) => !!flags[f]);
    if (!ok) {
      return { allowed: false, reason: "feature_disabled" };
    }
  }

  // ❌ require ANY flag enabled
  if (requireAnyFlag?.length) {
    const ok = requireAnyFlag.some((f) => !!flags[f]);
    if (!ok) {
      return { allowed: false, reason: "feature_disabled" };
    }
  }

  // ❌ plan check
  if (!comparePlan(plan, minPlan, planOrder)) {
    return {
      allowed: false,
      reason: "plan_required",
      details: minPlan ? `Requires ${minPlan}+` : undefined,
    };
  }

  return { allowed: true };
}

export type AccessGateProps = {
  /** How the gate behaves when access is denied */
  mode?: GateMode;

  /** Roles-based rules */
  requireAllRoles?: string[];
  requireAnyRole?: string[];
  forbidRoles?: string[];

  /** Feature flags rules */
  requireAllFlags?: string[];
  requireAnyFlag?: string[];

  /** Plan-based rule */
  minPlan?: string;

  /**
   * Plan order (lowest -> highest)
   * Example: ["free", "pro", "enterprise"]
   */
  planOrder?: string[];

  /**
   * Override access values (if you don't want provider usage)
   * If not passed, it uses AccessProvider context.
   */
  roles?: string[];
  flags?: Record<string, boolean>;
  plan?: string;

  /** Optional custom fallback when mode="fallback" */
  fallback?: React.ReactNode;

  /** Upgrade overlay options for mode="preview" */
  overlayTitle?: string;
  overlayDescription?: string;
  ctaLabel?: string;
  onCtaClick?: () => void;

  /** Called when denied (analytics / toast etc.) */
  onDenied?: (decision: Exclude<GateDecision, { allowed: true }>) => void;

  className?: string;
  children: React.ReactNode;
};

export function AccessGate({
  mode = "hide",

  requireAllRoles,
  requireAnyRole,
  forbidRoles,

  requireAllFlags,
  requireAnyFlag,

  minPlan,
  planOrder = ["free", "pro", "enterprise"],

  roles,
  flags,
  plan,

  fallback,

  overlayTitle = "Locked Feature",
  overlayDescription = "You don’t have access to this feature.",
  ctaLabel = "Upgrade",
  onCtaClick,

  onDenied,

  className,
  children,
}: AccessGateProps) {
  const ctx = useAccess();

  const resolvedRoles = roles ?? ctx.roles;
  const resolvedFlags = flags ?? ctx.flags;
  const resolvedPlan = plan ?? ctx.plan;

  const decision = React.useMemo(
    () =>
      evaluateGate({
        roles: resolvedRoles,
        flags: resolvedFlags,
        plan: resolvedPlan,

        requireAllRoles,
        requireAnyRole,
        forbidRoles,

        requireAllFlags,
        requireAnyFlag,

        minPlan,
        planOrder,
      }),
    [
      resolvedRoles,
      resolvedFlags,
      resolvedPlan,
      requireAllRoles,
      requireAnyRole,
      forbidRoles,
      requireAllFlags,
      requireAnyFlag,
      minPlan,
      planOrder,
    ]
  );

  React.useEffect(() => {
    if (!decision.allowed) onDenied?.(decision);
    // Only when decision changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [decision.allowed]);

  // ✅ Allowed → render normally
  if (decision.allowed) {
    return <div className={cn(className)}>{children}</div>;
  }

  // ❌ Denied cases
  if (mode === "hide") return null;

  if (mode === "fallback") {
    return <div className={cn(className)}>{fallback ?? null}</div>;
  }

  if (mode === "disable") {
    return (
      <div
        className={cn(
          "relative",
          "opacity-60 grayscale-[0.25]",
          "cursor-not-allowed select-none",
          className
        )}
        aria-disabled="true"
      >
        <div className="pointer-events-none">{children}</div>
      </div>
    );
  }

  // mode === "preview"
  return (
    <div className={cn("relative overflow-hidden rounded-2xl", className)}>
      {/* blurred preview */}
      <div className="pointer-events-none select-none blur-[1.6px] opacity-75">
        {children}
      </div>

      {/* overlay */}
      <div className="absolute inset-0 grid place-items-center p-4">
        <div
          className={cn(
            "w-full max-w-[260px] rounded-2xl border bg-background/80 backdrop-blur-md",
            "shadow-lg p-4 text-center"
          )}
        >
          <div className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-muted">
            <Lock className="h-5 w-5" />
          </div>

          <div className="mt-3 text-sm font-semibold">{overlayTitle}</div>
          <div className="mt-1 text-xs text-muted-foreground">
            {overlayDescription}
            {decision.details ? ` • ${decision.details}` : ""}
          </div>

          <div className="mt-3">
            <Button
              size="sm"
              className="w-full"
              onClick={onCtaClick}
              type="button"
            >
              {ctaLabel}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
