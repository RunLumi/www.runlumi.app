// Bookable 30-minute triage slots, in Vietnam time (UTC+7, no daylight saving).
// Pure functions: the booking store removes taken slots; tests pin `now`.

export const VN_OFFSET_MS = 7 * 3_600_000;
export const SLOT_MINUTES = 30;
/** Start times (Vietnam time) offered Monday to Friday. */
export const SLOT_TIMES = ["09:00", "09:30", "10:00", "10:30", "11:00", "14:00", "14:30", "15:00", "15:30", "16:00"] as const;
/** The earliest bookable slot is at least this far ahead, so an engineer can prepare. */
export const MIN_NOTICE_MS = 12 * 3_600_000;
/** How many calendar days ahead the page offers. */
export const HORIZON_DAYS = 21;
/** At most this many triage calls per day. */
export const MAX_PER_DAY = 4;
/** Public holidays on a fixed solar date (MM-DD), closed every year. */
export const CLOSED_EVERY_YEAR = ["01-01", "04-30", "05-01", "09-01", "09-02"] as const;
/**
 * Other closed days (YYYY-MM-DD): Tết, Hùng Kings' day and company days off,
 * which move every year. Add them when the official calendar is announced.
 */
export const CLOSED_DATES: readonly string[] = [];

export interface Slot { start: string; end: string; date: string; time: string }

const pad = (value: number) => String(value).padStart(2, "0");

/** Vietnam calendar date (YYYY-MM-DD) and time (HH:MM) of an instant. */
export function vnParts(at: Date): { date: string; time: string; weekday: number } {
  const local = new Date(at.getTime() + VN_OFFSET_MS);
  return {
    date: `${local.getUTCFullYear()}-${pad(local.getUTCMonth() + 1)}-${pad(local.getUTCDate())}`,
    time: `${pad(local.getUTCHours())}:${pad(local.getUTCMinutes())}`,
    weekday: local.getUTCDay(),
  };
}

/** The UTC instant of a Vietnam date and time, or null when either is malformed. */
export function vnInstant(date: string, time: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return null;
  const at = new Date(`${date}T${time}:00.000Z`);
  if (Number.isNaN(at.getTime())) return null;
  const instant = new Date(at.getTime() - VN_OFFSET_MS);
  // Reject rolled-over dates such as 2026-02-31.
  return vnParts(instant).date === date ? instant : null;
}

export function isClosed(date: string, weekday: number): boolean {
  return weekday === 0 || weekday === 6 || CLOSED_EVERY_YEAR.includes(date.slice(5) as (typeof CLOSED_EVERY_YEAR)[number]) || CLOSED_DATES.includes(date);
}

function slotAt(date: string, time: string): Slot | null {
  const start = vnInstant(date, time);
  if (!start) return null;
  return { start: start.toISOString(), end: new Date(start.getTime() + SLOT_MINUTES * 60_000).toISOString(), date, time };
}

/**
 * Every slot the calendar offers from `now`, before removing taken ones.
 * `takenPerDay` caps busy days at MAX_PER_DAY.
 */
export function candidateSlots(now: Date, takenPerDay: ReadonlyMap<string, number> = new Map()): Slot[] {
  const earliest = now.getTime() + MIN_NOTICE_MS;
  const today = vnParts(now).date;
  const slots: Slot[] = [];
  for (let offset = 0; offset <= HORIZON_DAYS; offset += 1) {
    const day = new Date(`${today}T00:00:00.000Z`);
    day.setUTCDate(day.getUTCDate() + offset);
    const date = day.toISOString().slice(0, 10);
    if (isClosed(date, day.getUTCDay())) continue;
    if ((takenPerDay.get(date) ?? 0) >= MAX_PER_DAY) continue;
    for (const time of SLOT_TIMES) {
      const slot = slotAt(date, time);
      if (slot && new Date(slot.start).getTime() >= earliest) slots.push(slot);
    }
  }
  return slots;
}

/** The offered slot that starts at `start` (UTC ISO), if the calendar offers it. */
export function offeredSlot(start: string, now: Date, takenPerDay?: ReadonlyMap<string, number>): Slot | null {
  const at = new Date(start);
  if (Number.isNaN(at.getTime())) return null;
  const iso = at.toISOString();
  return candidateSlots(now, takenPerDay).find((slot) => slot.start === iso) ?? null;
}

/** Long, human date and time for emails and pages, in Vietnam time. */
export function formatSlot(startIso: string, lang: "en" | "vi"): { day: string; time: string; range: string } {
  const start = new Date(startIso);
  const end = new Date(start.getTime() + SLOT_MINUTES * 60_000);
  const zone = "Asia/Ho_Chi_Minh";
  const locale = lang === "vi" ? "vi-VN" : "en-GB";
  const day = new Intl.DateTimeFormat(locale, { timeZone: zone, weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(start);
  const clock = (at: Date) => new Intl.DateTimeFormat("en-GB", { timeZone: zone, hour: "2-digit", minute: "2-digit", hour12: false }).format(at);
  return { day, time: clock(start), range: `${clock(start)}–${clock(end)}` };
}
