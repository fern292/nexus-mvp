const DAY_MS = 24 * 60 * 60 * 1000;

/** How long a demo is there for, unless its visitor signs up. */
export const DEMO_DAYS = 7;
export const DEMO_MS = DEMO_DAYS * DAY_MS;

/** Begun days until it ends: 7 at first, 1 on the last day, 0 when it is over. */
export const demoDaysLeft = (endsAt: number, now: number) =>
  Math.max(0, Math.ceil((endsAt - now) / DAY_MS));

/**
 * Accounts that Folioheron works for while nobody is looking. A demo counts once it has a device that
 * alerts can go to. Before that there is nobody to tell, and a demo costs nothing to open.
 */
export const WATCHED_USER = {
  OR: [{ isDemo: false }, { pushDevices: { some: {} } }],
};
