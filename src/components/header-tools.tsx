import { AccentPicker } from "@/components/accent-picker";
import { ThemeToggle } from "@/components/theme-toggle";
import { TodayChip } from "@/components/today-chip";
import { cn } from "@/lib/utils";

/**
 * What a frame keeps at the top right of every page on laptops: today's date, the interface colour and the light.
 * PageHeader leaves this much room beside its title (see headerRoom).
 */
export function HeaderTools({ className }: { className?: string }) {
  return (
    <section aria-label="Hôm nay và giao diện" className={cn("absolute top-7 right-6 z-10 hidden items-center gap-3 lg:flex", className)}>
      <TodayChip />
      <AccentPicker round />
      <ThemeToggle round />
    </section>
  );
}

/** Room for HeaderTools beside the first lines of a page */
export const headerRoom = "lg:min-h-12 lg:pr-[23rem]";
