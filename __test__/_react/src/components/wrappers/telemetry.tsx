"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "../../lib/utils";

type AnyEl = HTMLElement;

type TelemetryEventType =
  | "view"
  | "click"
  | "hover"
  | "rage_click"
  | "focus"
  | "blur"
  | "visible_time";

export type TelemetryEvent = {
  /** eventKey + type (ex: "profile_card.click") */
  name: string;
  type: TelemetryEventType;

  /** epoch ms */
  ts: number;

  /** used to group events in same app session */
  sessionId: string;

  /** optional element path or hint */
  target?: string;

  /** custom payload */
  payload?: Record<string, any>;
};

export type TelemetrySink = (event: TelemetryEvent) => void;

type TelemetryContextValue = {
  sessionId: string;
  enabled: boolean;

  /**
   * Custom handler to ship events to backend (PostHog, GA, own API, etc.)
   * If not provided -> dev console log.
   */
  sink?: TelemetrySink;

  /**
   * If batching enabled, events will queue and flush.
   */
  batch?: boolean;
  flushIntervalMs?: number;

  track: (event: Omit<TelemetryEvent, "sessionId" | "ts"> & { ts?: number }) => void;
};

const TelemetryContext = React.createContext<TelemetryContextValue | null>(null);

function randomId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return (crypto as any).randomUUID();
  }
  return `sess_${Math.random().toString(36).slice(2)}_${Date.now()}`;
}

export function TelemetryProvider({
  children,
  enabled = true,
  sink,
  batch = false,
  flushIntervalMs = 3000,
}: {
  children: React.ReactNode;
  enabled?: boolean;
  sink?: TelemetrySink;
  batch?: boolean;
  flushIntervalMs?: number;
}) {
  const sessionId = React.useMemo(() => randomId(), []);

  const queueRef = React.useRef<TelemetryEvent[]>([]);
  const flushTimerRef = React.useRef<number | null>(null);

  const defaultSink: TelemetrySink = React.useCallback((ev) => {
    // Dev-friendly: you can replace with fetch("/api/telemetry", { ... })
    // in production using provider sink prop.
    // eslint-disable-next-line no-console
    console.log("[telemetry]", ev.name, ev);
  }, []);

  const resolvedSink = sink ?? defaultSink;

  const flush = React.useCallback(() => {
    if (!enabled) return;
    if (!batch) return;

    const items = queueRef.current.splice(0, queueRef.current.length);
    if (!items.length) return;

    // if batching, we emit them one by one (safe default)
    // you can customize sink to batch-send server side.
    items.forEach(resolvedSink);
  }, [batch, enabled, resolvedSink]);

  React.useEffect(() => {
    if (!enabled || !batch) return;

    flushTimerRef.current = window.setInterval(flush, flushIntervalMs) as any;

    return () => {
      if (flushTimerRef.current) window.clearInterval(flushTimerRef.current);
      flushTimerRef.current = null;
      flush();
    };
  }, [enabled, batch, flushIntervalMs, flush]);

  const track = React.useCallback(
    (event: Omit<TelemetryEvent, "sessionId" | "ts"> & { ts?: number }) => {
      if (!enabled) return;

      const ev: TelemetryEvent = {
        ...event,
        ts: event.ts ?? Date.now(),
        sessionId,
      };

      if (batch) {
        queueRef.current.push(ev);
        return;
      }

      resolvedSink(ev);
    },
    [enabled, batch, resolvedSink, sessionId]
  );

  const value = React.useMemo<TelemetryContextValue>(
    () => ({
      sessionId,
      enabled,
      sink: resolvedSink,
      batch,
      flushIntervalMs,
      track,
    }),
    [sessionId, enabled, resolvedSink, batch, flushIntervalMs, track]
  );

  return <TelemetryContext.Provider value={value}>{children}</TelemetryContext.Provider>;
}

export function useTelemetry() {
  const ctx = React.useContext(TelemetryContext);
  return (
    ctx ?? {
      sessionId: "no-session",
      enabled: true,
      batch: false,
      flushIntervalMs: 0,
      track: () => {},
    }
  );
}

/** Utility: merge refs */
function composeRefs<T>(...refs: Array<React.Ref<T> | undefined>) {
  return (node: T) => {
    for (const ref of refs) {
      if (!ref) continue;
      if (typeof ref === "function") ref(node);
      else (ref as React.MutableRefObject<T | null>).current = node;
    }
  };
}

/** Small helper: stable label for target */
function getTargetLabel(el: HTMLElement | null) {
  if (!el) return undefined;
  const explicit = el.getAttribute("data-telemetry-target");
  if (explicit) return explicit;

  const id = el.id ? `#${el.id}` : "";
  const role = el.getAttribute("role") ? `[role="${el.getAttribute("role")}"]` : "";
  const tag = el.tagName?.toLowerCase() ?? "element";

  return `${tag}${id}${role}`.slice(0, 64);
}

export type TelemetryWrapProps = {
  asChild?: boolean;
  disabled?: boolean;

  /**
   * Base key to group all events
   * ex: "profile_card" -> events: "profile_card.view", "profile_card.click"...
   */
  eventKey: string;

  /**
   * What to track
   * default: ["view","click","hover","rage_click"]
   */
  track?: Array<"view" | "click" | "hover" | "rage_click" | "focus" | "visible_time">;

  /** Send extra info with each event */
  meta?: Record<string, any>;

  /** track view only once */
  viewOnce?: boolean;

  /** intersection threshold */
  viewThreshold?: number;

  /** time in viewport must be at least this ms before view fires */
  viewMinMs?: number;

  /** Hover dwell minimum ms before sending hover event */
  hoverMinMs?: number;

  /** Rage click: how many clicks within window triggers */
  rageClickCount?: number;

  /** Rage click window in ms */
  rageClickWindowMs?: number;

  /** Rage click max movement px */
  rageClickMaxMovePx?: number;

  /** Optional hook for events (in addition to provider sink) */
  onEvent?: (event: TelemetryEvent) => void;

  className?: string;
  children: React.ReactNode;
} & React.HTMLAttributes<AnyEl>;

export const TelemetryWrap = React.forwardRef<AnyEl, TelemetryWrapProps>(
  (
    {
      asChild,
      disabled = false,
      eventKey,

      track = ["view", "click", "hover", "rage_click"],
      meta,

      viewOnce = true,
      viewThreshold = 0.35,
      viewMinMs = 0,

      hoverMinMs = 250,

      rageClickCount = 3,
      rageClickWindowMs = 900,
      rageClickMaxMovePx = 22,

      onEvent,
      className,
      children,
      ...props
    },
    forwardedRef
  ) => {
    const Comp = asChild ? Slot : "div";
    const { track: trackEvent, enabled } = useTelemetry();

    const internalRef = React.useRef<AnyEl | null>(null);
    const ref = composeRefs(forwardedRef, internalRef);

    const opts = React.useMemo(() => new Set(track), [track]);

    const viewTimerRef = React.useRef<number | null>(null);
    const hasViewedRef = React.useRef(false);

    const hoverStartRef = React.useRef<number | null>(null);

    const visibleStartRef = React.useRef<number | null>(null);
    const totalVisibleMsRef = React.useRef(0);

    const clickHistoryRef = React.useRef<
      Array<{ t: number; x: number; y: number }>
    >([]);

    const emit = React.useCallback(
      (type: TelemetryEventType, payload?: Record<string, any>) => {
        if (disabled || !enabled) return;

        const el = internalRef.current;
        const ev: TelemetryEvent = {
          name: `${eventKey}.${type}`,
          type,
          ts: Date.now(),
          sessionId: "will_be_injected_by_provider",
          target: getTargetLabel(el),
          payload: {
            ...(meta ?? {}),
            ...(payload ?? {}),
          },
        };

        // Provider injects sessionId + ts as final format
        trackEvent({
          name: ev.name,
          type: ev.type,
          target: ev.target,
          payload: ev.payload,
        });

        // optional local hook
        if (onEvent) {
          const resolved: TelemetryEvent = {
            ...ev,
            sessionId: (useTelemetry() as any).sessionId ?? "unknown",
          };
          onEvent(resolved);
        }
      },
      [disabled, enabled, eventKey, meta, onEvent, trackEvent]
    );

    // ---------- VIEW + VISIBLE TIME ----------
    React.useEffect(() => {
      if (disabled || !enabled) return;
      if (!opts.has("view") && !opts.has("visible_time")) return;

      const el = internalRef.current;
      if (!el) return;

      if (typeof IntersectionObserver === "undefined") {
        // fallback: immediately mark view
        if (opts.has("view") && !(viewOnce && hasViewedRef.current)) {
          emit("view", { via: "fallback" });
          hasViewedRef.current = true;
        }
        return;
      }

      const observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;

          const inView = entry.isIntersecting && entry.intersectionRatio >= viewThreshold;

          // Visible time start/stop
          if (opts.has("visible_time")) {
            if (inView && visibleStartRef.current === null) {
              visibleStartRef.current = performance.now();
            } else if (!inView && visibleStartRef.current !== null) {
              const delta = performance.now() - visibleStartRef.current;
              totalVisibleMsRef.current += Math.max(0, delta);
              visibleStartRef.current = null;
            }
          }

          // View tracking with min time
          if (opts.has("view")) {
            if (inView) {
              if (viewOnce && hasViewedRef.current) return;

              if (viewMinMs <= 0) {
                emit("view", { ratio: entry.intersectionRatio });
                hasViewedRef.current = true;
                return;
              }

              // delay
              if (viewTimerRef.current) window.clearTimeout(viewTimerRef.current);
              viewTimerRef.current = window.setTimeout(() => {
                if (viewOnce && hasViewedRef.current) return;
                emit("view", { ratio: entry.intersectionRatio, minMs: viewMinMs });
                hasViewedRef.current = true;
              }, viewMinMs) as any;
            } else {
              if (viewTimerRef.current) window.clearTimeout(viewTimerRef.current);
              viewTimerRef.current = null;
            }
          }
        },
        { threshold: [0, viewThreshold, 1] }
      );

      observer.observe(el);

      return () => {
        observer.disconnect();
        if (viewTimerRef.current) window.clearTimeout(viewTimerRef.current);
        viewTimerRef.current = null;

        // finalize visible time
        if (opts.has("visible_time")) {
          if (visibleStartRef.current !== null) {
            const delta = performance.now() - visibleStartRef.current;
            totalVisibleMsRef.current += Math.max(0, delta);
            visibleStartRef.current = null;
          }

          // send only if meaningful
          const ms = Math.round(totalVisibleMsRef.current);
          if (ms > 0) emit("visible_time", { ms });
        }
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [
      disabled,
      enabled,
      opts,
      eventKey,
      viewOnce,
      viewThreshold,
      viewMinMs,
    ]);

    // ---------- CLICK + RAGE CLICK ----------
    const handlePointerUp = (e: React.PointerEvent<AnyEl>) => {
      props.onPointerUp?.(e);
      if (disabled || !enabled) return;

      if (opts.has("click")) {
        emit("click", {
          pointer: e.pointerType ?? "mouse",
          x: Math.round(e.clientX),
          y: Math.round(e.clientY),
        });
      }

      if (opts.has("rage_click")) {
        const now = performance.now();
        const x = e.clientX;
        const y = e.clientY;

        // add click record
        clickHistoryRef.current.push({ t: now, x, y });

        // keep only within window
        const cutoff = now - rageClickWindowMs;
        clickHistoryRef.current = clickHistoryRef.current.filter((c) => c.t >= cutoff);

        // rage detection: count + proximity (movement small)
        if (clickHistoryRef.current.length >= rageClickCount) {
          const first = clickHistoryRef.current[0];
          const last = clickHistoryRef.current[clickHistoryRef.current.length - 1];

          const dx = Math.abs(last.x - first.x);
          const dy = Math.abs(last.y - first.y);

          if (dx <= rageClickMaxMovePx && dy <= rageClickMaxMovePx) {
            emit("rage_click", {
              count: clickHistoryRef.current.length,
              windowMs: rageClickWindowMs,
              dx: Math.round(dx),
              dy: Math.round(dy),
            });

            // reset history after rage fire (prevents spamming)
            clickHistoryRef.current = [];
          }
        }
      }
    };

    // ---------- HOVER DWELL ----------
    const handlePointerEnter = (e: React.PointerEvent<AnyEl>) => {
      props.onPointerEnter?.(e);
      if (disabled || !enabled) return;

      // Track hover only for mouse/pen (touch should not spam)
      if (!opts.has("hover")) return;
      if (e.pointerType === "touch") return;

      hoverStartRef.current = performance.now();
    };

    const handlePointerLeave = (e: React.PointerEvent<AnyEl>) => {
      props.onPointerLeave?.(e);
      if (disabled || !enabled) return;

      if (!opts.has("hover")) return;

      const start = hoverStartRef.current;
      hoverStartRef.current = null;

      if (start === null) return;

      const ms = Math.round(performance.now() - start);
      if (ms >= hoverMinMs) {
        emit("hover", { ms });
      }
    };

    // ---------- FOCUS ----------
    const handleFocus = (e: React.FocusEvent<AnyEl>) => {
      props.onFocus?.(e);
      if (disabled || !enabled) return;
      if (opts.has("focus")) emit("focus");
    };

    const handleBlur = (e: React.FocusEvent<AnyEl>) => {
      props.onBlur?.(e);
      if (disabled || !enabled) return;
      if (opts.has("focus")) emit("blur");
    };

    return (
      <Comp
        ref={ref}
        {...props}
        onPointerUp={handlePointerUp}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        onFocus={handleFocus}
        onBlur={handleBlur}
        data-telemetry={eventKey}
        className={cn("relative", className)}
      >
        {children}
      </Comp>
    );
  }
);

TelemetryWrap.displayName = "TelemetryWrap";
