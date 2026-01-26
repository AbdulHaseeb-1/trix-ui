"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "../../lib/utils";

type AnyElement = HTMLElement;

function composeRefs<T>(...refs: Array<React.Ref<T> | undefined>) {
  return (node: T) => {
    for (const ref of refs) {
      if (!ref) continue;
      if (typeof ref === "function") ref(node);
      else (ref as React.MutableRefObject<T | null>).current = node;
    }
  };
}

function usePrefersReducedMotion() {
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

export type InteractiveWrapProps = {
  asChild?: boolean;

  /** Disable all interactions */
  disabled?: boolean;

  /** Press animation (scale) */
  press?: boolean;

  /** Cursor-follow glow */
  hoverGlow?: boolean;

  /** Magnetic hover pull */
  magnetic?: boolean;

  /** Focus ring when any child inside gets focus */
  focusRing?: boolean;

  /** Press scale (default 0.98) */
  pressScale?: number;

  /**
   * Magnetic strength (0 to 1)
   * Recommended range: 0.15 to 0.45
   */
  magneticStrength?: number;

  /**
   * Glow radius in px
   * Recommended: 180 - 320
   */
  glowSize?: number;

  /**
   * Glow opacity (0 to 1)
   * Recommended: 0.25 - 0.65
   */
  glowOpacity?: number;

  /**
   * Glow color (solid color is best)
   * Example: "rgba(124, 58, 237, 1)"
   */
  glowColor?: string;

  /**
   * Optional: if you want wrapper itself to behave like a button.
   * (Not required if your child already has click handlers.)
   */
  onPress?: (
    e: React.PointerEvent<AnyElement> | React.KeyboardEvent<AnyElement>
  ) => void;

  className?: string;
  children: React.ReactNode;
} & React.HTMLAttributes<AnyElement>;

export const InteractiveWrap = React.forwardRef<AnyElement, InteractiveWrapProps>(
  (
    {
      asChild,
      disabled = false,

      press = true,
      hoverGlow = true,
      magnetic = false,
      focusRing = true,

      pressScale = 0.98,
      magneticStrength = 0.32,

      glowSize = 240,
      glowOpacity = 0.45,
      glowColor = "rgba(124, 58, 237, 1)",

      onPress,
      className,
      children,
      style,
      ...props
    },
    forwardedRef
  ) => {
    const Comp = asChild ? Slot : "div";

    const internalRef = React.useRef<AnyElement | null>(null);
    const ref = composeRefs(forwardedRef, internalRef);

    const reducedMotion = usePrefersReducedMotion();
    const [hovered, setHovered] = React.useState(false);
    const [pressed, setPressed] = React.useState(false);

    const rafRef = React.useRef<number | null>(null);
    const latestRef = React.useRef({
      x: 0,
      y: 0,
      tx: 0,
      ty: 0,
      pointerType: "mouse" as string,
    });

    const canAnimate = !disabled && !reducedMotion;

    const applyVars = React.useCallback(() => {
      const el = internalRef.current;
      if (!el) return;

      const { x, y, tx, ty } = latestRef.current;

      el.style.setProperty("--iw-x", `${x}px`);
      el.style.setProperty("--iw-y", `${y}px`);
      el.style.setProperty("--iw-tx", `${tx}px`);
      el.style.setProperty("--iw-ty", `${ty}px`);
      el.style.setProperty("--iw-scale", `${pressed && press ? pressScale : 1}`);
    }, [pressed, press, pressScale]);

    const scheduleApply = React.useCallback(() => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        applyVars();
        rafRef.current = null;
      });
    }, [applyVars]);

    React.useEffect(() => {
      const el = internalRef.current;
      if (!el) return;

      // Init at center so glow looks correct before mouse moves
      const rect = el.getBoundingClientRect();
      latestRef.current.x = rect.width / 2;
      latestRef.current.y = rect.height / 2;
      latestRef.current.tx = 0;
      latestRef.current.ty = 0;
      applyVars();

      return () => {
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
      };
    }, [applyVars]);

    const handlePointerMove = (e: React.PointerEvent<AnyElement>) => {
      if (disabled) return;

      const el = internalRef.current;
      if (!el) return;

      latestRef.current.pointerType = e.pointerType || "mouse";

      // Only do magnetic/glow for mouse/pen (not for touch)
      const isTouch = e.pointerType === "touch";
      const allowMouseFX = !isTouch;

      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      latestRef.current.x = x;
      latestRef.current.y = y;

      if (canAnimate && magnetic && allowMouseFX) {
        // Magnet pulls toward cursor (clamped & smooth)
        const dx = x - rect.width / 2;
        const dy = y - rect.height / 2;

        // Normalize a bit so huge components don't move too much
        const max = Math.min(rect.width, rect.height) / 2;
        const nx = max > 0 ? dx / max : 0;
        const ny = max > 0 ? dy / max : 0;

        // Clamp
        const clamp = (v: number, min: number, max: number) =>
          Math.max(min, Math.min(max, v));

        const cx = clamp(nx, -1, 1);
        const cy = clamp(ny, -1, 1);

        // Translate range (px)
        const translateMax = 14 * magneticStrength;
        latestRef.current.tx = cx * translateMax;
        latestRef.current.ty = cy * translateMax;
      } else {
        latestRef.current.tx = 0;
        latestRef.current.ty = 0;
      }

      scheduleApply();
    };

    const handlePointerEnter = (e: React.PointerEvent<AnyElement>) => {
      if (disabled) return;
      setHovered(true);
      props.onPointerEnter?.(e);
    };

    const handlePointerLeave = (e: React.PointerEvent<AnyElement>) => {
      if (disabled) return;

      setHovered(false);
      setPressed(false);

      // Reset magnet smoothly
      latestRef.current.tx = 0;
      latestRef.current.ty = 0;
      scheduleApply();

      props.onPointerLeave?.(e);
    };

    const handlePointerDown = (e: React.PointerEvent<AnyElement>) => {
      if (disabled) return;

      // Capture pointer = perfect press behavior even if cursor leaves briefly
      try {
        (e.currentTarget as AnyElement).setPointerCapture?.(e.pointerId);
      } catch {
        // ignore
      }

      if (canAnimate && press) setPressed(true);
      props.onPointerDown?.(e);
    };

    const handlePointerUp = (e: React.PointerEvent<AnyElement>) => {
      if (disabled) return;

      if (press) setPressed(false);

      // Optional: make wrapper clickable
      if (onPress) onPress(e);

      props.onPointerUp?.(e);
    };

    const handlePointerCancel = (e: React.PointerEvent<AnyElement>) => {
      if (disabled) return;
      setPressed(false);
      props.onPointerCancel?.(e);
    };

    const handleKeyDown = (e: React.KeyboardEvent<AnyElement>) => {
      if (disabled) return;

      // Space/Enter press feedback
      if ((e.key === "Enter" || e.key === " ") && press && canAnimate) {
        setPressed(true);
      }

      // Optional click via keyboard if wrapper is focusable
      if ((e.key === "Enter" || e.key === " ") && onPress) {
        // prevent page scroll on Space
        if (e.key === " ") e.preventDefault();
      }

      props.onKeyDown?.(e);
    };

    const handleKeyUp = (e: React.KeyboardEvent<AnyElement>) => {
      if (disabled) return;

      if (e.key === "Enter" || e.key === " ") {
        setPressed(false);
        if (onPress) onPress(e);
      }

      props.onKeyUp?.(e);
    };

    // wrapper-level button behavior (only if you want it)
    const buttonLikeProps =
      !asChild && onPress
        ? ({
            role: "button",
            tabIndex: props.tabIndex ?? 0,
            "aria-disabled": disabled ? true : undefined,
          } as const)
        : {};

    return (
      <Comp
        ref={ref}
        {...buttonLikeProps}
        {...props}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        data-hovered={hovered ? "true" : "false"}
        data-pressed={pressed ? "true" : "false"}
        className={cn(
          // Base
          "relative isolate",
          // ensures glow stays clipped to shape
          "overflow-hidden",
          // smooth premium transform
          canAnimate && "will-change-transform",
          // pointer behavior
          disabled ? "pointer-events-none opacity-60" : "pointer-events-auto",
          // A11y ring
          focusRing &&
            "focus-within:outline-none focus-within:ring-2 focus-within:ring-ring/30 focus-within:ring-offset-2 focus-within:ring-offset-background",
          // Use CSS vars for transform
          canAnimate &&
            "transition-[transform] duration-200 ease-out",
          className
        )}
        style={{
          ...style,
          transform: canAnimate
            ? "translate3d(var(--iw-tx, 0px), var(--iw-ty, 0px), 0) scale(var(--iw-scale, 1))"
            : undefined,
        }}
      >
        {/* Cursor-follow glow layer */}
        {hoverGlow && (
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-0",
              "transition-opacity duration-200 ease-out",
              hovered && !disabled ? "opacity-100" : "opacity-0"
            )}
            style={{
              opacity: hovered ? glowOpacity : 0,
              background: `radial-gradient(${glowSize}px circle at var(--iw-x, 50%) var(--iw-y, 50%), ${glowColor}, transparent 62%)`,
            }}
          />
        )}

        {/* Content */}
        <div className="relative z-[1]">{children}</div>
      </Comp>
    );
  }
);

InteractiveWrap.displayName = "InteractiveWrap";