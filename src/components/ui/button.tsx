import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

// Pills by default. Popups, code pages and the end of a form set --button-radius for squarer ones, in line with the fields above them.
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-[var(--button-radius,9999px)] border border-transparent text-sm font-semibold whitespace-nowrap transition-[color,background-color,border-color,box-shadow,transform] duration-150 outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:not-aria-[haspopup]:scale-[0.98] disabled:pointer-events-none aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary-hover disabled:bg-foreground/8 disabled:text-muted-foreground",
        // A white pill with the accent as its line and its words: reads on the page, on a card and in a popup alike
        outline:
          "border-primary/55 bg-card text-primary hover:bg-brand-soft disabled:border-border disabled:bg-transparent disabled:text-muted-foreground dark:hover:bg-brand-soft",
        secondary:
          "bg-brand-soft text-accent-foreground hover:bg-brand-mint aria-expanded:bg-brand-mint disabled:bg-foreground/8 disabled:text-muted-foreground",
        // The way out beside a main button
        neutral:
          "bg-foreground/13 text-foreground hover:bg-foreground/20 disabled:text-muted-foreground",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground disabled:opacity-50 dark:hover:bg-muted/50",
        destructive:
          "border-destructive/50 bg-card text-destructive hover:bg-negative-soft focus-visible:ring-destructive disabled:border-border disabled:bg-transparent disabled:text-muted-foreground",
        // The step that deletes for good: filled, so it is not taken for the outlined buttons around it
        danger:
          "bg-destructive text-white hover:bg-[color-mix(in_oklab,var(--destructive)_88%,black)] focus-visible:ring-destructive disabled:bg-foreground/8 disabled:text-muted-foreground dark:text-background dark:disabled:text-muted-foreground",
        link: "text-primary underline-offset-4 hover:underline disabled:opacity-50",
      },
      size: {
        default:
          "h-11 gap-2 px-5",
        xs: "h-6 gap-1 rounded-md px-2 text-xs has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-9 gap-1.5 px-4 pointer-coarse:h-11 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-12 gap-2 px-6",
        touch:
          "h-12 gap-2 px-6 text-base [&_svg:not([class*='size-'])]:size-5",
        icon: "size-8",
        "icon-xs":
          "size-6 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-7",
        "icon-lg": "size-9",
        "icon-touch": "size-11 [&_svg:not([class*='size-'])]:size-5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
