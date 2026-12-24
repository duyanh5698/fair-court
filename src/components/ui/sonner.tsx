"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      icons={{
        success: (
          <CircleCheckIcon className="size-6 text-positive" />
        ),
        info: (
          <InfoIcon className="size-6 text-primary" />
        ),
        warning: (
          <TriangleAlertIcon className="size-6 text-warning" />
        ),
        error: (
          <OctagonXIcon className="size-6 text-destructive" />
        ),
        loading: (
          <Loader2Icon className="size-4 animate-spin" />
        ),
      }}
      // Away from the page's main actions, which sit at the top right; above the bottom navigation on phones
      position="bottom-right"
      mobileOffset={{ bottom: "calc(6rem + var(--save-bar, 0rem) + env(safe-area-inset-bottom))" }}
      richColors
      closeButton
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "16px",
          // Rich colors from the app palette, so light and dark themes both follow the tokens
          "--success-bg": "var(--popover)",
          "--success-border": "transparent",
          "--success-text": "var(--foreground)",
          "--error-bg": "var(--popover)",
          "--error-border": "transparent",
          "--error-text": "var(--foreground)",
          "--warning-bg": "var(--popover)",
          "--warning-border": "transparent",
          "--warning-text": "var(--foreground)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "cn-toast gap-3! p-4! pr-12! items-start! shadow-float!",
          icon: "size-6! mt-0.5",
          title: "text-base! font-medium!",
          description: "text-sm! text-foreground/80!",
          closeButton:
            "top-3! right-3! left-auto! transform-none! border-0! bg-transparent! text-muted-foreground! hover:text-foreground!",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
