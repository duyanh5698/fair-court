import * as React from "react"
import { cn } from "cn"

import { fieldBox, fieldFocus } from "@/lib/field"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        fieldBox,
        fieldFocus,
        "h-11 w-full min-w-0 px-3.5 py-1 placeholder:text-muted-foreground read-only:text-muted-foreground disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:bg-negative-soft aria-invalid:outline-destructive",
        className
      )}
      {...props}
    />
  )
}

export { Input }
