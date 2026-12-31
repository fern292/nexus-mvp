/** Away for this long, and it counts as another visit. */
export const AWAY_MS = 4 * 60 * 60_000;

export interface Visit {
  /** Whose, as several people can use one browser. */
  who: string;
  /** When they were last here. */
  last: number;
  /** When the visit before this one ended. Null for a first visit, and once its news was put away. */
  since: number | null;
}

/** What to remember now that someone is here. */
export function noteVisit(known: Visit | null, who: string, now: number): Visit {
  if (known?.who !== who || known.last > now) return { who, last: now, since: null };
  return { who, last: now, since: now - known.last >= AWAY_MS ? known.last : known.since };
}

/** What a browser had kept. Null for anything that isn't a visit. */
export function readVisit(text: string | null): Visit | null {
  try {
    const { who, last, since } = JSON.parse(text ?? "") as Partial<Visit>;
    if (typeof who !== "string" || typeof last !== "number") return null;
    return { who, last, since: typeof since === "number" ? since : null };
  } catch {
    return null;
  }
}
