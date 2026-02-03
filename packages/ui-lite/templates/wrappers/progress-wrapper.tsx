"use client";

import * as React from "react";
import { cn } from "../../lib/utils";

type Axis = "y" | "x";

export type ScrollProgressState = {
  /** 0..1 (clamped if clamp=true) */
  progress: number;
  /** Raw (can go <0 or >1 when clamp=false) */
  rawProgress: number;
  /** True if any part of the element intersects the viewport */
  inView: boolean;
  /** Element rect in viewport coordinates */
  rect: DOMRect | null;
};

export interface ScrollProgressWrapProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "onProgress"> {
  /** Render-prop child gets scroll progress state */
  children: (state: ScrollProgressState) => React.ReactNode;

  /** Scroll axis (default "y") */
  axis?: Axis;

  /**
   * When progress should start/end.
   * - "cover": progress=0 when element just enters, progress=1 when it just leaves (default)
   * - "contain": progress=0 when element top hits viewport top, progress=1 when bottom hits viewport bottom
   */
  mode?: "cover" | "contain";

  /** Clamp progress to 0..1 (default true) */
  clamp?: boolean;

  /**
   * Call on every progress change (rAF throttled)
   * Receives clamped progress.
   */
  onProgress?: (progress: number, state: ScrollProgressState) => void;

  /**
   * Additional offset (px) applied to viewport size.
   * Useful to trigger earlier/later without rootMargin complexity.
   * Default 0.
   */
  viewportOffset?: number;

  /**
   * Update frequency control. If true (default), uses requestAnimationFrame while scrolling/resizing.
   * If false, uses scroll+resize events directly (still throttled by rAF internally).
   */
  raf?: boolean;

  /**
   * Debug overlay (default false)
   * Shows progress and a small bar.
   */
  debug?: boolean;
}

function clamp01(n: number) {
  if (n < 0) return 0;
  if (n > 1) return 1;
  return n;
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = React.useState(false);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(media.matches);
    onChange();
    media.addEventListener?.("change", onChange);
    return () => media.removeEventListener?.("change", onChange);
  }, []);

  return reduced;
}

/**
 * ScrollProgressWrap
 * Exposes element-local scroll progress (0..1) for timelines, progress bars, parallax, etc.
 */
export function ScrollProgressWrap({
  axis = "y",
  mode = "cover",
  clamp = true,
  onProgress,
  viewportOffset = 0,
  raf = true,
  debug = false,
  className,
  style,
  children,
  ...props
}: ScrollProgressWrapProps): React.JSX.Element {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  const [state, setState] = React.useState<ScrollProgressState>({
    progress: 0,
    rawProgress: 0,
    inView: false,
    rect: null,
  });

  const last = React.useRef({
    progress: Number.NaN,
    rawProgress: Number.NaN,
    inView: false,
  });

  const compute = React.useCallback(() => {
    const el = ref.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();

    // viewport size with optional offset
    const vw = window.innerWidth + viewportOffset * 2;
    const vh = window.innerHeight + viewportOffset * 2;

    // shift coordinates if viewportOffset is used (simulate bigger viewport)
    const top = rect.top - viewportOffset;
    const left = rect.left - viewportOffset;

    const size = axis === "y" ? rect.height : rect.width;
    const viewportSize = axis === "y" ? vh : vw;
    const start = axis === "y" ? top : left;
    const end = start + size;

    const inView = end > 0 && start < viewportSize;

    let rawProgress: number;

    if (mode === "cover") {
      // progress from "just entering" (end=0) to "just leaving" (start=viewport)
      // When element end touches 0 => progress 0
      // When element start touches viewport => progress 1
      const denom = size + viewportSize || 1;
      rawProgress = (viewportSize - start) / denom;
    } else {
      // "contain": from top hits viewport top to bottom hits viewport bottom
      // top=0 => 0, bottom=viewport => 1
      const denom = Math.max(1, viewportSize - size);
      rawProgress = (-start) / denom;
    }

    const progress = clamp ? clamp01(rawProgress) : rawProgress;

    // avoid excessive re-renders
    const changed =
      progress !== last.current.progress ||
      rawProgress !== last.current.rawProgress ||
      inView !== last.current.inView;

    if (!changed) return;

    last.current = { progress, rawProgress, inView };

    const next: ScrollProgressState = {
      progress,
      rawProgress,
      inView,
      rect,
    };

    setState(next);
    onProgress?.(progress, next);
  }, [axis, mode, clamp, onProgress, viewportOffset]);

  React.useEffect(() => {
    if (typeof window === "undefined") return;

    // Reduced motion doesn't mean "no updates", but we can still compute normally.
    // Keeping this here in case you want to short-circuit later:
    // if (reducedMotion) return;

    let ticking = false;

    const schedule = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        compute();
      });
    };

    // initial
    schedule();

    const onScroll = () => schedule();
    const onResize = () => schedule();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);

    // If raf=true, we also keep things smooth during momentum scrolling on some devices
    // by scheduling repeatedly while the page is scrolling.
    // We still only update when events fire, but rAF ensures we render at the right time.
    // (If you want "always-on" tracking, we can add an optional loop mode later.)
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [compute, reducedMotion, raf]);

  return (
    <div
      ref={ref}
      {...props}
      className={cn("relative", className)}
      style={style}
    >
      {children(state)}

      {debug ? (
        <div className="pointer-events-none absolute right-3 top-3 z-10 w-36 rounded-xl border border-border/60 bg-background/80 p-3 text-[11px] text-muted-foreground shadow-sm backdrop-blur">
          <div className="flex items-center justify-between">
            <span>progress</span>
            <span className="font-medium text-foreground">
              {Math.round(state.progress * 100)}%
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full bg-foreground"
              style={{ width: `${clamp01(state.progress) * 100}%` }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span>inView</span>
            <span className="font-medium text-foreground">
              {state.inView ? "true" : "false"}
            </span>
          </div>
        </div>
      ) : null}
    </div>
  );
}

ScrollProgressWrap.displayName = "ScrollProgressWrap";
