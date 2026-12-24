/** Looks shared by every form control. A plain module, so server and client files can both use it. */

/** What a field is called: a line of plain words above its box */
export const fieldLabel = "mb-1.5 block text-[0.9375rem] leading-snug";

/** The box itself: white, one thin line around it */
export const fieldBox = "rounded-lg border border-input bg-field text-base transition-[background-color,border-color] hover:border-foreground/45";

/** While it is filled in: a second line in the interface colour, a little outside the box */
export const fieldFocus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
