import * as React from "react"

import { cn } from "@/lib/utils"

export interface BorderWrapperProps
  extends React.HTMLAttributes<HTMLDivElement> {
  innerClassName?: string
}

export function BorderWrapper({
  children,
  className,
  innerClassName,
  ...props
}: BorderWrapperProps) {
  return (
    <div
      className={cn(
        "rounded-xl bg-gradient-to-r from-border via-primary/30 to-border p-[1px]",
        className
      )}
      {...props}
    >
      <div
        className={cn(
          "rounded-[11px] bg-background p-6",
          innerClassName
        )}
      >
        {children}
      </div>
    </div>
  )
}
