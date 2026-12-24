/** The white panel down the left side of a frame (laptops) */
export const sidePanel =
  "sticky top-(--band) hidden h-page w-64 shrink-0 flex-col overflow-y-auto bg-card pt-7 pb-5 shadow-card lg:flex";

/**
 * One line of a sidebar that is not a page of its navigation: a link out, host mode, signing out.
 * Its icon sits where the icons of the navigation sit.
 */
export const sideItem =
  "flex min-h-12 w-full items-center gap-3 pr-4 text-left text-[0.9375rem] transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset [&>svg]:mx-5 [&>svg]:size-5 [&>svg]:shrink-0 [&>svg]:text-muted-foreground [&>svg]:transition-colors hover:[&>svg]:text-primary";

/** A page of a sidebar's navigation: the icon in its own box at the panel's edge, the name after it */
export const sideLink =
  "relative flex min-h-12 items-center gap-3 pr-4 text-[0.9375rem] transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset";
export const sideLinkIcon = "flex h-12 w-15 shrink-0 items-center justify-center [&>svg]:size-5";

/**
 * What slides behind the open page of a sidebar: a pale bar from the panel's edge, round at its far end,
 * and on it the deep block that carries the page's icon.
 */
export const sideHighlight =
  "inset-y-0.5 right-4 left-0 rounded-r-full bg-brand-mint before:absolute before:inset-y-0 before:left-0 before:w-15 before:rounded-r-full before:bg-solid";

/** The line that parts a sidebar's navigation from what comes after it */
export const sideRule = "mx-6 my-4 border-t";

/** One line of the phone menu */
export const menuItem =
  "flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left transition-colors hover:bg-tile focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none [&>svg]:size-5 [&>svg]:shrink-0 [&>svg]:text-muted-foreground";

/** What the light and colour settings take in the phone menu, so they line up with its links */
export const menuSetting = "min-h-11 rounded-lg px-3 text-base hover:bg-tile";

/** A round white key in a frame's header: the date, the colour, the light */
export const roundKey =
  "inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-card text-primary shadow-card transition-colors hover:bg-brand-soft focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";
