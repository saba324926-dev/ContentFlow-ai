"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

export interface ScrollAreaProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: "vertical" | "horizontal" | "both"
}

const ScrollArea = React.forwardRef<HTMLDivElement, ScrollAreaProps>(
  ({ className, orientation = "vertical", children, ...props }, ref) => {
    const scrollClass =
      orientation === "horizontal"
        ? "overflow-x-auto"
        : orientation === "both"
        ? "overflow-auto"
        : "overflow-y-auto"

    return (
      <div
        ref={ref}
        className={cn(
          "relative w-full h-full rounded-md",
          scrollClass,
          "scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent hover:scrollbar-thumb-muted-foreground/40 transition-colors",
          className
        )}
        {...props}
      >
        {children}
      </div>
    )
  }
)

ScrollArea.displayName = "ScrollArea"

export { ScrollArea }
