import * as React from "react"
import { cn } from "../../lib/utils.js"

const variants = {
  default:
    "bg-primary text-primary-foreground shadow-sm hover:bg-primary/90 active:scale-[0.98]",
  soft:
    "bg-secondary text-secondary-foreground hover:bg-secondary/70 active:scale-[0.98]",
  outline:
    "border border-input bg-transparent hover:bg-accent hover:text-accent-foreground active:bg-accent/50",
  link:
    "text-primary underline-offset-4 hover:underline decoration-primary/30",
  destructive:
    "bg-destructive text-white hover:bg-destructive/90 shadow-sm",
  glass:
    "bg-linear-to-r from-black/2 via-white/1 to-black/2  dark:from-white/1 dark:via-white/2 dark:to-white/1  text-primary backdrop-blur-xs hover:bg-white/10 hover:border-white/20 transition-all duration-300"
}

const sizes = {
  default: "h-9 px-5 py-2",
  sm: "h-8 px-3.5 text-xs tracking-wide",
  lg: "h-10 px-8 text-base",
  icon: "h-10 w-10 "
}

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof variants
  size?: keyof typeof sizes
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center gap-2.5 whitespace-nowrap rounded-full text-sm font-semibold ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-40 text-primary",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    />
  )
)
Button.displayName = "Button"

export { Button }