"use client";

import { useSyncExternalStore } from "react";
import { Check, Palette } from "lucide-react";

import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { ACCENT_STORAGE_KEY, ACCENTS, isAccentId, type AccentId } from "@/lib/accents";
import { cn } from "@/lib/utils";

const listeners = new Set<() => void>();

function readDeviceAccent(): AccentId | null {
  try {
    const value = localStorage.getItem(ACCENT_STORAGE_KEY);
    return isAccentId(value) ? value : null;
  } catch {
    return null;
  }
}

function applyDeviceAccent(accent: AccentId | null) {
  if (accent) document.documentElement.dataset.accent = accent;
  else delete document.documentElement.dataset.accent;
}

function subscribe(onChange: () => void) {
  // Another tab changed the choice: follow it here too
  const onStorage = (event: StorageEvent) => {
    if (event.key !== ACCENT_STORAGE_KEY) return;
    applyDeviceAccent(readDeviceAccent());
    onChange();
  };
  listeners.add(onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

function setDeviceAccent(accent: AccentId | null) {
  try {
    if (accent) localStorage.setItem(ACCENT_STORAGE_KEY, accent);
    else localStorage.removeItem(ACCENT_STORAGE_KEY);
  } catch {}
  applyDeviceAccent(accent);
  listeners.forEach((listener) => listener());
}

/**
 * The device's own accent, over the trip's default. The choice is applied before
 * paint by the script in the root layout; this only changes and shows it.
 */
export function AccentPicker({ withLabel = false, className }: { withLabel?: boolean; className?: string }) {
  const current = useSyncExternalStore(subscribe, readDeviceAccent, () => null);

  return (
    <Popover>
      <PopoverTrigger
        aria-label={withLabel ? undefined : "Đổi màu giao diện"}
        className={cn(
          "inline-flex min-h-11 items-center justify-center gap-3 rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
          withLabel ? "w-full justify-start px-3 text-left text-sm hover:bg-muted/60" : "size-11",
          className,
        )}
      >
        <Palette className="size-5 shrink-0" aria-hidden />
        {withLabel && (
          <>
            <span className="flex-1">Màu giao diện</span>
            <span aria-hidden className="size-4 shrink-0 rounded-full bg-brand ring-2 ring-background" />
          </>
        )}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-76 gap-3 rounded-2xl p-4">
        <PopoverHeader>
          <PopoverTitle className="text-base font-semibold">Màu giao diện</PopoverTitle>
          <PopoverDescription>Chỉ đổi trên máy này. Tiền dư vẫn xanh, tiền nợ vẫn đỏ.</PopoverDescription>
        </PopoverHeader>
        <div role="radiogroup" aria-label="Màu giao diện" className="space-y-3">
          <button
            type="button"
            role="radio"
            aria-checked={current === null}
            onClick={() => setDeviceAccent(null)}
            className={cn(
              "flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border px-3 text-left font-medium transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
              current === null && "border-primary bg-brand-soft",
            )}
          >
            Theo màu của trip
            {current === null && <Check className="size-4 text-primary" aria-hidden />}
          </button>
          <div className="grid grid-cols-5 gap-2">
            {ACCENTS.map((accent) => {
              const selected = current === accent.id;
              return (
                <button
                  key={accent.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  aria-label={accent.label}
                  title={accent.label}
                  onClick={() => setDeviceAccent(accent.id)}
                  style={{ backgroundColor: accent.swatch }}
                  className={cn(
                    "flex size-11 items-center justify-center rounded-full text-white ring-offset-2 ring-offset-popover transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                    selected && "ring-2 ring-foreground",
                  )}
                >
                  {selected && <Check className="size-5 drop-shadow" aria-hidden />}
                </button>
              );
            })}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
