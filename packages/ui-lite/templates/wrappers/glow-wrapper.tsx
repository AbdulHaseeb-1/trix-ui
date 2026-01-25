import * as React from "react"

import { cn } from "@/lib/utils"

export interface GlowWrapperProps
  extends React.HTMLAttributes<HTMLDivElement> {
  glowClassName?: string
}

export function GlowWrapper({
  children,
  className,
  glowClassName,
  ...props
}: GlowWrapperProps) {
  return (
    <div
      className={cn("relative isolate", className)}
      {...props}
    >
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -inset-1 rounded-[inherit] bg-gradient-to-r from-primary/40 via-primary/20 to-transparent blur-xl opacity-80",
          glowClassName
        )}
      />
      <div className="relative">{children}</div>
    </div>
  )
}
