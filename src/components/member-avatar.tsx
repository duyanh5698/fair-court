import { AvatarGroup, AvatarGroupTooltip } from "@/components/animate-ui/components/animate/avatar-group";
import { cn } from "@/lib/utils";

const TONES = [
  // Fixed light tones in both themes so the initial stays readable
  "bg-[#B9F4E0] text-[#0B5C41]",
  "bg-[#FFE2D3] text-[#8A3A12]",
  "bg-[#DCD8F5] text-[#2C2946]",
  "bg-[#D6ECFA] text-[#0E4A6E]",
  "bg-[#F9E3A8] text-[#6B4A00]",
];

function toneFor(name: string): string {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.codePointAt(0)!) >>> 0;
  return TONES[hash % TONES.length];
}

/** Round badge with a member's initial, colored consistently per name. */
export function MemberAvatar({ name, className }: { name: string; className?: string }) {
  const initial = name.trim().split(/\s+/).at(-1)?.[0]?.toUpperCase() ?? "?";
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold ring-2 ring-background",
        toneFor(name),
        className,
      )}
    >
      {initial}
    </span>
  );
}

/**
 * Up to three overlapping avatars and a "+N" count, like the schedule cards in the design.
 * Pointing at (or tapping) an avatar lifts it and shows the name (Animate UI's avatar group).
 */
export function AvatarStack({ names, max = 3 }: { names: string[]; max?: number }) {
  const shown = names.slice(0, max);
  const rest = names.length - shown.length;
  return (
    <span className="flex items-center" aria-label={`${names.length} người`}>
      <AvatarGroup invertOverlap={false} translate="-25%" sideOffset={6} className="h-8 -space-x-2">
        {shown.map((name, i) => (
          <span key={`${name}-${i}`} className="block">
            <MemberAvatar name={name} className="size-7 text-xs" />
            <AvatarGroupTooltip className="bg-foreground text-background">{name}</AvatarGroupTooltip>
          </span>
        ))}
      </AvatarGroup>
      {rest > 0 && <span className="ml-1.5 text-xs font-semibold text-primary">+{rest}</span>}
    </span>
  );
}
