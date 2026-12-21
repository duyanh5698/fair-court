"use client"

import * as React from "react"
import { cn } from "cn"
import { Popover as PopoverPrimitive } from "radix-ui"

import {
  Popover as AnimatedPopover,
  PopoverContent as AnimatedPopoverContent,
  PopoverPortal as AnimatedPopoverPortal,
  PopoverTrigger as AnimatedPopoverTrigger,
} from "@/components/animate-ui/primitives/radix/popover"

// Animate UI's Radix popover underneath: the panel springs open from its trigger and shrinks away on close
function Popover(props: React.ComponentProps<typeof AnimatedPopover>) {
  return <AnimatedPopover {...props} />
}

function PopoverTrigger(props: React.ComponentProps<typeof AnimatedPopoverTrigger>) {
  return <AnimatedPopoverTrigger {...props} />
}

function PopoverContent({
  className,
  align = "center",
  sideOffset = 4,
  ...props
}: React.ComponentProps<typeof AnimatedPopoverContent>) {
  return (
    <AnimatedPopoverPortal>
      <AnimatedPopoverContent
        align={align}
        sideOffset={sideOffset}
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.92 }}
        transition={{ type: "spring", stiffness: 420, damping: 30 }}
        className={cn(
          "z-50 flex w-72 origin-(--radix-popover-content-transform-origin) flex-col gap-2.5 rounded-lg bg-popover p-2.5 text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-hidden",
          className
        )}
        {...props}
      />
    </AnimatedPopoverPortal>
  )
}

function PopoverAnchor({
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Anchor>) {
  return <PopoverPrimitive.Anchor data-slot="popover-anchor" {...props} />
}

function PopoverHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="popover-header"
      className={cn("flex flex-col gap-0.5 text-sm", className)}
      {...props}
    />
  )
}

function PopoverTitle({ className, ...props }: React.ComponentProps<"h2">) {
  return (
    <div
      data-slot="popover-title"
      className={cn("font-medium", className)}
      {...props}
    />
  )
}

function PopoverDescription({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="popover-description"
      className={cn("text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
}
