/** Looks shared by every form control. A plain module, so server and client files can both use it. */

/** What a field is called: a line of plain words above its box */
export const fieldLabel = "mb-1.5 block text-[0.9375rem] leading-snug";

/** The box itself: white, one thin line around it */
export const fieldBox = "rounded-lg border border-input bg-field text-base transition-[background-color,border-color] hover:border-foreground/45";

/** While it is filled in: a second line in the interface colour, a little outside the box */
export const fieldFocus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

/** A switch: a round-ended track and its knob; add the class for where it stands */
export const switchTrack =
  "relative h-7 w-13 shrink-0 rounded-full transition-colors after:absolute after:top-1 after:left-1 after:size-5 after:rounded-full after:bg-field after:transition-transform";
export const switchOn = "bg-primary after:translate-x-6";
export const switchOff = "bg-foreground/45";
