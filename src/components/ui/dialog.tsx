"use client"

import * as React from "react"
import { cn } from "cn"
import { Dialog as DialogPrimitive } from "radix-ui"

import {
  Dialog as AnimatedDialog,
  DialogClose as AnimatedDialogClose,
  DialogContent as AnimatedDialogContent,
  DialogOverlay as AnimatedDialogOverlay,
  DialogPortal as AnimatedDialogPortal,
  DialogTrigger as AnimatedDialogTrigger,
} from "@/components/animate-ui/primitives/radix/dialog"

import { Button } from "@/components/ui/button"
import { XIcon } from "lucide-react"

// Animate UI's Radix dialog underneath: the overlay fades in and the panel grows into focus
function Dialog(props: React.ComponentProps<typeof AnimatedDialog>) {
  return <AnimatedDialog {...props} />
}

function DialogTrigger(props: React.ComponentProps<typeof AnimatedDialogTrigger>) {
  return <AnimatedDialogTrigger {...props} />
}

function DialogPortal(props: React.ComponentProps<typeof AnimatedDialogPortal>) {
  return <AnimatedDialogPortal {...props} />
}

function DialogClose(props: React.ComponentProps<typeof AnimatedDialogClose>) {
  return <AnimatedDialogClose {...props} />
}

function DialogOverlay({ className, ...props }: React.ComponentProps<typeof AnimatedDialogOverlay>) {
  return (
    <AnimatedDialogOverlay
      className={cn("fixed inset-0 isolate z-50 bg-black/10 supports-backdrop-filter:backdrop-blur-xs", className)}
      {...props}
    />
  )
}

function DialogContent({
  className,
  children,
  showCloseButton = true,
  ...props
}: React.ComponentProps<typeof AnimatedDialogContent> & {
  showCloseButton?: boolean
}) {
  return (
    <DialogPortal>
      <DialogOverlay />
      {/* Centred by this frame, so the panel's own transform is free for the animation */}
      <div className="pointer-events-none fixed inset-0 z-50 grid place-items-center p-4">
        <AnimatedDialogContent
          initial={{ opacity: 0, scale: 0.9, filter: "blur(4px)" }}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          exit={{ opacity: 0, scale: 0.9, filter: "blur(4px)" }}
          transition={{ type: "spring", stiffness: 320, damping: 28 }}
          className={cn(
            "pointer-events-auto relative grid w-full max-w-[calc(100%-2rem)] gap-4 rounded-xl bg-popover p-4 text-sm text-popover-foreground ring-1 ring-foreground/10 outline-none sm:max-w-sm",
            className
          )}
          {...props}
        >
          {children}
          {showCloseButton && (
            <DialogPrimitive.Close data-slot="dialog-close" asChild>
              <Button variant="ghost" className="absolute top-2 right-2" size="icon-sm">
                <XIcon />
                <span className="sr-only">Close</span>
              </Button>
            </DialogPrimitive.Close>
          )}
        </AnimatedDialogContent>
      </div>
    </DialogPortal>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col gap-2", className)}
      {...props}
    />
  )
}

function DialogFooter({
  className,
  showCloseButton = false,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  showCloseButton?: boolean
}) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "-mx-4 -mb-4 flex flex-col-reverse gap-2 rounded-b-xl border-t bg-muted/50 p-4 sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close asChild>
          <Button variant="outline">Close</Button>
        </DialogPrimitive.Close>
      )}
    </div>
  )
}

function DialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn(
        "font-heading text-base leading-none font-medium",
        className
      )}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn(
        "text-sm text-muted-foreground *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
}
