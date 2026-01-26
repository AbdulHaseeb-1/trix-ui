import * as React from "react";
import { MusicPlayerCard } from "./components/composites/m";
import { Button } from "./components/ui/button";
import {
  AccessGate,
  AccessProvider,
  type AccessContextValue,
  type GateDecision,
} from "./components/wrappers/access-gate";
import { InteractiveWrap } from "./components/wrappers/Inter";
import {
  TelemetryProvider,
  TelemetryWrap,
  type TelemetryEvent,
  type TelemetrySink,
} from "./components/wrappers/telemetry";

type DemoPlan = "free" | "pro" | "enterprise";
type DeniedDecision = Exclude<GateDecision, { allowed: true }>;

const PLAN_OPTIONS: DemoPlan[] = ["free", "pro", "enterprise"];
const TELEMETRY_EVENT_LIMIT: number = 6;
const DEMO_ALBUM_ART: string =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><defs><linearGradient id='g' x1='0' x2='1' y1='0' y2='1'><stop offset='0%' stop-color='%230f172a'/><stop offset='100%' stop-color='%2322d3ee'/></linearGradient></defs><rect width='300' height='300' fill='url(%23g)'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='white' font-family='Arial' font-size='24'>Album</text></svg>";

export default function Demo(): React.JSX.Element {
  const [plan, setPlan] = React.useState<DemoPlan>("free");
  const [betaEnabled, setBetaEnabled] = React.useState<boolean>(false);
  const [roles, setRoles] = React.useState<string[]>(["member"]);
  const [events, setEvents] = React.useState<TelemetryEvent[]>([]);
  const [lastDenied, setLastDenied] = React.useState<string | null>(null);

  const isAdmin: boolean = roles.includes("admin");

  const accessValue = React.useMemo<AccessContextValue>(
    (): AccessContextValue => ({
      roles,
      flags: { beta: betaEnabled },
      plan,
    }),
    [roles, betaEnabled, plan]
  );

  const handleTelemetrySink = React.useCallback<TelemetrySink>((event): void => {
    setEvents((prev: TelemetryEvent[]): TelemetryEvent[] => {
      return [event, ...prev].slice(0, TELEMETRY_EVENT_LIMIT);
    });
  }, []);

  const cyclePlan = React.useCallback((): void => {
    setPlan((prev: DemoPlan): DemoPlan => {
      const index: number = PLAN_OPTIONS.indexOf(prev);
      if (index < 0) return "free";
      const nextIndex: number = (index + 1) % PLAN_OPTIONS.length;
      return PLAN_OPTIONS[nextIndex];
    });
  }, []);

  const toggleBeta = React.useCallback((): void => {
    setBetaEnabled((prev: boolean): boolean => !prev);
  }, []);

  const toggleAdmin = React.useCallback((): void => {
    setRoles((prev: string[]): string[] => {
      if (prev.includes("admin")) {
        return prev.filter((role: string): boolean => role !== "admin");
      }
      return [...prev, "admin"];
    });
  }, []);

  const clearEvents = React.useCallback((): void => {
    setEvents((): TelemetryEvent[] => []);
  }, []);

  const formatEventTime = React.useCallback((ts: number): string => {
    return new Date(ts).toLocaleTimeString();
  }, []);

  const handleDenied = React.useCallback((decision: DeniedDecision): void => {
    const detail: string = decision.details ? ` (${decision.details})` : "";
    setLastDenied(`${decision.reason}${detail}`);
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-6 py-10">
        <header className="space-y-2">
          <p className="text-xs uppercase tracking-[0.3em] text-slate-400">
            Wrapper demos
          </p>
          <h1 className="text-3xl font-semibold">Access, Telemetry, Interactions</h1>
          <p className="max-w-2xl text-sm text-slate-300">
            Each panel below shows a wrapper in action with real state and toggles.
          </p>
        </header>

        <TelemetryProvider enabled sink={handleTelemetrySink}>
          <AccessProvider value={accessValue}>
            <section className="space-y-5">
              <div className="flex flex-wrap items-center gap-3">
                <Button size="sm" variant="soft" onClick={cyclePlan} type="button">
                  Plan: {plan}
                </Button>
                <Button
                  size="sm"
                  variant={betaEnabled ? "default" : "soft"}
                  onClick={toggleBeta}
                  type="button"
                >
                  {betaEnabled ? "Beta enabled" : "Enable beta"}
                </Button>
                <Button
                  size="sm"
                  variant={isAdmin ? "destructive" : "soft"}
                  onClick={toggleAdmin}
                  type="button"
                >
                  {isAdmin ? "Remove admin" : "Add admin"}
                </Button>
                <div className="text-xs text-slate-400">
                  Last denied: {lastDenied ?? "none"}
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <AccessGate
                  mode="preview"
                  minPlan="pro"
                  overlayTitle="Pro analytics"
                  overlayDescription="Upgrade to unlock this dashboard."
                  ctaLabel="Upgrade"
                  onCtaClick={cyclePlan}
                  onDenied={handleDenied}
                >
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                    <h3 className="text-sm font-semibold">Revenue analytics</h3>
                    <p className="mt-1 text-xs text-slate-400">
                      High signal insights and cohort breakdowns.
                    </p>
                    <div className="mt-4 h-24 rounded-xl bg-gradient-to-r from-cyan-500/20 via-white/5 to-emerald-500/20" />
                  </div>
                </AccessGate>

                <AccessGate
                  mode="disable"
                  requireAnyRole={["admin"]}
                  onDenied={handleDenied}
                >
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                    <h3 className="text-sm font-semibold">Admin controls</h3>
                    <p className="mt-1 text-xs text-slate-400">
                      Restricted actions for privileged users.
                    </p>
                    <div className="mt-4 flex gap-2">
                      <Button size="sm" variant="destructive" type="button">
                        Delete workspace
                      </Button>
                      <Button size="sm" variant="outline" type="button">
                        Rotate keys
                      </Button>
                    </div>
                  </div>
                </AccessGate>

                <AccessGate
                  mode="fallback"
                  requireAllFlags={["beta"]}
                  fallback={
                    <div className="rounded-2xl border border-dashed border-white/20 bg-white/5 p-5 text-xs text-slate-400">
                      Enable the beta flag to preview this experience.
                    </div>
                  }
                  onDenied={handleDenied}
                >
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                    <h3 className="text-sm font-semibold">Beta workspace</h3>
                    <p className="mt-1 text-xs text-slate-400">
                      Early feature access for pilot users.
                    </p>
                  </div>
                </AccessGate>

                <AccessGate
                  mode="hide"
                  requireAnyRole={["owner"]}
                  onDenied={handleDenied}
                >
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                    <h3 className="text-sm font-semibold">Owner billing</h3>
                    <p className="mt-1 text-xs text-slate-400">
                      Hidden entirely if the role is missing.
                    </p>
                  </div>
                </AccessGate>
              </div>
            </section>

            <section className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold">InteractiveWrap examples</h2>
                <p className="text-xs text-slate-400">
                  Press, glow, and magnetic effects with optional focus ring.
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <InteractiveWrap
                  press
                  hoverGlow
                  glowColor="rgba(34, 197, 94, 0.85)"
                  glowOpacity={0.4}
                >
                  <Button size="lg" variant="glass" type="button">
                    Interactive CTA
                  </Button>
                </InteractiveWrap>

                <InteractiveWrap
                  press
                  magnetic
                  magneticStrength={0.35}
                  glowSize={280}
                  glowOpacity={0.5}
                >
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                      Magnetic card
                    </p>
                    <p className="mt-2 text-sm text-slate-200">
                      Hover to feel the pull. Press to scale.
                    </p>
                  </div>
                </InteractiveWrap>
              </div>
            </section>

            <section className="space-y-5">
              <div>
                <h2 className="text-lg font-semibold">TelemetryWrap examples</h2>
                <p className="text-xs text-slate-400">
                  Events are captured by the provider sink and shown below.
                </p>
              </div>

              <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
                <div className="space-y-4">
                  <TelemetryWrap eventKey="demo.cta" track={["click", "hover"]}>
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-sm font-semibold">Primary CTA</h3>
                          <p className="text-xs text-slate-400">
                            Hover then click to generate events.
                          </p>
                        </div>
                        <Button size="sm" type="button">
                          Launch
                        </Button>
                      </div>
                    </div>
                  </TelemetryWrap>

                  <TelemetryWrap
                    eventKey="demo.player"
                    track={["view", "click", "visible_time"]}
                    viewMinMs={300}
                    viewThreshold={0.4}
                  >
                    <MusicPlayerCard
                      imageSrc={DEMO_ALBUM_ART}
                      title="Echoes"
                      subtitle="Telemetry Sessions"
                      progress={62}
                      currentTime="2:31"
                      totalTime="4:05"
                      isPlaying
                      className="bg-white/95"
                    />
                  </TelemetryWrap>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold">Latest events</h3>
                    <Button size="sm" variant="soft" onClick={clearEvents} type="button">
                      Clear
                    </Button>
                  </div>
                  {events.length === 0 ? (
                    <p className="mt-3 text-xs text-slate-400">No events yet.</p>
                  ) : (
                    <div className="mt-3 space-y-2 text-xs font-mono text-slate-300">
                      {events.map((event): JSX.Element => (
                        <div
                          key={`${event.ts}-${event.name}`}
                          className="flex items-center justify-between gap-3"
                        >
                          <span>{event.name}</span>
                          <span className="text-slate-500">
                            {formatEventTime(event.ts)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </section>
          </AccessProvider>
        </TelemetryProvider>
      </div>
    </div>
  );
}
