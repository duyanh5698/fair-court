/** Cookies remembering whether a right column is folded away ("closed") on this device, one per page kind. */
export const RAIL_COOKIES = { trip: "tm_rail", home: "tm_home_rail" } as const;

export type RailKind = keyof typeof RAIL_COOKIES;
