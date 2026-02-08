"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

type RevealDirection = "up" | "down" | "left" | "right" | "none"

export interface RevealWrapProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** Reveal only once (default true) */
  once?: boolean

  /** IntersectionObserver threshold (default 0.2) */
  threshold?: number

  /** IntersectionObserver rootMargin (default "0px 0px -10% 0px") */
  rootMargin?: string

  /** Transition delay in ms (default 0) */
  delay?: number

  /** Transition duration in ms (default 600) */
  duration?: number

  /** Direction to reveal from (default "up") */
  direction?: RevealDirection

  /** Offset distance in px (default 18) */
  distance?: number
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = React.useState(false)

  React.useEffect(() => {
    if (typeof window === "undefined") return
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    const onChange = () => setReduced(media.matches)
    onChange()
    media.addEventListener?.("change", onChange)
    return () => media.removeEventListener?.("change", onChange)
  }, [])

  return reduced
}

export function RevealWrap({
  once = true,
  threshold = 0.2,
  rootMargin = "0px 0px -10% 0px",
  delay = 0,
  duration = 600,
  direction = "up",
  distance = 18,
  className,
  style,
  children,
  ...props
}: RevealWrapProps): React.JSX.Element {
  const ref = React.useRef<HTMLDivElement | null>(null)
  const [visible, setVisible] = React.useState(false)
  const reducedMotion = usePrefersReducedMotion()

  React.useEffect(() => {
    if (reducedMotion) {
      setVisible(true)
      return
    }

    const el = ref.current
    if (!el) return

    if (typeof IntersectionObserver === "undefined") {
      setVisible(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (!entry) return

        if (entry.isIntersecting) {
          setVisible(true)
          if (once) observer.unobserve(entry.target)
        } else if (!once) {
          setVisible(false)
        }
      },
      { threshold, rootMargin }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [once, threshold, rootMargin, reducedMotion])

  const clampedDistance = Math.max(0, distance)
  const clampedDuration = Math.max(0, duration)
  const clampedDelay = Math.max(0, delay)

  const offsetClass =
    direction === "up"
      ? "translate-y-[var(--reveal-distance)]"
      : direction === "down"
      ? "-translate-y-[var(--reveal-distance)]"
      : direction === "left"
      ? "translate-x-[var(--reveal-distance)]"
      : direction === "right"
      ? "-translate-x-[var(--reveal-distance)]"
      : ""

  return (
    <div
      ref={ref}
      {...props}
      className={cn(
        "transition-[opacity,transform] ease-out will-change-[opacity,transform]",
        "motion-reduce:transition-none motion-reduce:transform-none",
        visible
          ? "opacity-100 translate-x-0 translate-y-0"
          : cn("opacity-0", offsetClass),
        className
      )}
      style={{
        "--reveal-distance": `${clampedDistance}px`,
        transitionDuration: `${clampedDuration}ms`,
        transitionDelay: `${clampedDelay}ms`,
        ...style,
      } as React.CSSProperties}
    >
      {children}
    </div>
  )
}

RevealWrap.displayName = "RevealWrap"
