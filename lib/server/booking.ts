const DAY_MS = 24 * 60 * 60 * 1000;

/** Parses YYYY-MM-DD as a UTC date. */
export function toDate(iso: string): Date {
  return new Date(iso + "T00:00:00Z");
}

/** Number of rental days, counting both the start and end day. */
export function rentalDays(start: Date, end: Date): number {
  return Math.round((end.getTime() - start.getTime()) / DAY_MS) + 1;
}

export function todayUtc(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

export const MAX_RENTAL_DAYS = 30;
