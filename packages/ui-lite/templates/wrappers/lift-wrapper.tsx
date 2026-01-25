import * as React from "react"

import { cn } from "@/lib/utils"

export interface LiftWrapperProps
  extends React.HTMLAttributes<HTMLDivElement> {
  liftClassName?: string
}

export function LiftWrapper({
  children,
  className,
  liftClassName,
  ...props
}: LiftWrapperProps) {
  return (
    <div
      className={cn(
        "transition-transform duration-200 ease-out hover:-translate-y-1 hover:shadow-lg",
        className
      )}
      {...props}
    >
      <div className={cn("rounded-lg", liftClassName)}>{children}</div>
    </div>
  )
}
