// The ten-minute sweep for FDE bookings (src/worker.ts, RETRY_CRON):
// - review: a request still waiting a day after booking is announced again in
//   Lark; one not approved an hour before the call, or 2 days after booking,
//   expires and frees the slot (nothing is emailed: the person never got one);
// - the day-before reminder, sent 26 to 3 hours before the call;
// - the one-hour reminder, sent 70 to 10 minutes before;
// - retries of invitations and cancellation notices that failed for a reason
//   that can fix itself (at most three invitation attempts).
// Each send is claimed first (state "sending"), so overlapping runs cannot
// send twice. A claim left in "sending" is never retried automatically.
import { type BookingMail, composeMail, deliver, meetingLink, retryable } from "./mail";
import { OWNED_NEXT_ACTION, sendCancelNotice, sendInvite } from "./booking";

export const REVIEW_NUDGE_MS = 24 * 3_600_000;
export const REVIEW_MAX_AGE_MS = 48 * 3_600_000;
/**
 * An unapproved request expires this long before its call. Not 12 hours: slots
 * start the next working day, so an evening booking would expire before
 * anyone could open the CRM.
 */
export const REVIEW_CUTOFF_MS = 60 * 60_000;
const SWEEP_ACTOR = "system:fde-sweep";

export const DAY_WINDOW = { from: 3 * 3_600_000, to: 26 * 3_600_000 } as const;
export const HOUR_WINDOW = { from: 10 * 60_000, to: 70 * 60_000 } as const;
export const MAX_INVITE_ATTEMPTS = 3;
const BATCH = 25;

interface Row extends BookingMail { reminder_day_state: string; reminder_hour_state: string; invite_state: string; invite_attempts: number; invite_error: string; cancel_notice_state: string; status: string }
export interface SweepDeps { db: D1Database; email?: Pick<SendEmail, "send">; meetingUrl?: string; now?: Date }
export interface SweepOutcome { reminders: number; failed: number; skipped: number; invites: number; cancels: number; nudged: number; expired: number }

const columns = "id, name, email, company, locale, starts_at, ends_at, sequence, status, reminder_day_state, reminder_hour_state, invite_state, invite_attempts, invite_error, cancel_notice_state";

async function remind(deps: SweepDeps, row: Row, kind: "reminder_day" | "reminder_hour", now: Date, outcome: SweepOutcome): Promise<void> {
  const column = kind === "reminder_day" ? "reminder_day_state" : "reminder_hour_state";
  const claimed = await deps.db.prepare(`UPDATE fde_bookings SET ${column} = 'sending', updated_at = ? WHERE id = ? AND status = 'confirmed' AND review_state = 'approved' AND ${column} = 'pending'`).bind(now.toISOString(), row.id).run();
  if (!claimed.meta.changes) return;
  const result = await deliver(deps.email, composeMail(kind, row, { meeting: meetingLink(deps.meetingUrl), manage: null, now }));
  await deps.db.prepare(`UPDATE fde_bookings SET ${column} = ?, updated_at = ? WHERE id = ?`).bind(result.ok ? "sent" : "failed", new Date().toISOString(), row.id).run();
  if (result.ok) outcome.reminders += 1; else outcome.failed += 1;
}

export async function runFdeSweep(deps: SweepDeps): Promise<SweepOutcome> {
  const now = deps.now ?? new Date();
  const at = now.getTime();
  const iso = (ms: number) => new Date(ms).toISOString();
  const outcome: SweepOutcome = { reminders: 0, failed: 0, skipped: 0, invites: 0, cancels: 0, nudged: 0, expired: 0 };

  // Requests nobody reviewed in time: free the slot and tell the team (Lark, via the event).
  const expiring = `status = 'confirmed' AND review_state = 'pending' AND (starts_at <= ? OR created_at <= ?)`;
  const expiringArgs = [iso(at + REVIEW_CUTOFF_MS), iso(at - REVIEW_MAX_AGE_MS)];
  const expired = await deps.db.batch([
    deps.db.prepare(`INSERT OR IGNORE INTO crm_events (id, lead_id, actor_id, actor_name, kind, body, created_at)
      SELECT 'evt_fdeexp_' || id, lead_id, '${SWEEP_ACTOR}', 'Hệ thống', 'fde_expired', json_object('booking_id', id, 'meeting_at', starts_at), ? FROM fde_bookings WHERE ${expiring}`).bind(iso(at), ...expiringArgs),
    deps.db.prepare(`UPDATE crm_lead_records SET next_action = 'Lịch FDE đã hết hạn vì chưa được duyệt (khách chưa nhận email nào): liên hệ khách nếu cần', version = version + 1, updated_at = ?
      WHERE state = 'open' AND ${OWNED_NEXT_ACTION} AND id IN (SELECT lead_id FROM fde_bookings WHERE ${expiring})`).bind(iso(at), ...expiringArgs),
    deps.db.prepare(`UPDATE fde_bookings SET status = 'cancelled', review_state = 'expired', cancelled_at = ?, updated_at = ? WHERE ${expiring}`).bind(iso(at), iso(at), ...expiringArgs),
  ]);
  outcome.expired = expired[2]?.meta?.changes ?? 0;
  // Still waiting a day after booking: announce it again, once.
  const overdue = `status = 'confirmed' AND review_state = 'pending' AND review_nudged_at IS NULL AND created_at <= ?`;
  const nudged = await deps.db.batch([
    deps.db.prepare(`INSERT OR IGNORE INTO crm_events (id, lead_id, actor_id, actor_name, kind, body, created_at)
      SELECT 'evt_fdenudge_' || id, lead_id, '${SWEEP_ACTOR}', 'Hệ thống', 'fde_review_overdue', json_object('booking_id', id, 'meeting_at', starts_at), ? FROM fde_bookings WHERE ${overdue}`).bind(iso(at), iso(at - REVIEW_NUDGE_MS)),
    deps.db.prepare(`UPDATE fde_bookings SET review_nudged_at = ?, updated_at = ? WHERE ${overdue}`).bind(iso(at), iso(at), iso(at - REVIEW_NUDGE_MS)),
  ]);
  outcome.nudged = nudged[1]?.meta?.changes ?? 0;

  // Slots that have passed without a reminder will never need one.
  const passed = await deps.db.prepare(`UPDATE fde_bookings SET
      reminder_day_state = CASE WHEN reminder_day_state = 'pending' AND starts_at <= ? THEN 'skipped' ELSE reminder_day_state END,
      reminder_hour_state = CASE WHEN reminder_hour_state = 'pending' AND starts_at <= ? THEN 'skipped' ELSE reminder_hour_state END,
      updated_at = ?
    WHERE status = 'confirmed' AND review_state = 'approved' AND ((reminder_day_state = 'pending' AND starts_at <= ?) OR (reminder_hour_state = 'pending' AND starts_at <= ?))`)
    .bind(iso(at + DAY_WINDOW.from), iso(at + HOUR_WINDOW.from), iso(at), iso(at + DAY_WINDOW.from), iso(at + HOUR_WINDOW.from)).run();
  outcome.skipped += passed.meta.changes;

  const due = (await deps.db.prepare(`SELECT ${columns} FROM fde_bookings WHERE status = 'confirmed' AND review_state = 'approved' AND (
      (reminder_day_state = 'pending' AND starts_at > ? AND starts_at <= ?) OR (reminder_hour_state = 'pending' AND starts_at > ? AND starts_at <= ?))
    ORDER BY starts_at LIMIT ?`)
    .bind(iso(at + DAY_WINDOW.from), iso(at + DAY_WINDOW.to), iso(at + HOUR_WINDOW.from), iso(at + HOUR_WINDOW.to), BATCH).all<Row>()).results;
  for (const row of due) {
    const lead = new Date(row.starts_at).getTime() - at;
    if (row.reminder_hour_state === "pending" && lead > HOUR_WINDOW.from && lead <= HOUR_WINDOW.to) {
      // Within the hour the day-before reminder is moot.
      if (row.reminder_day_state === "pending") await deps.db.prepare("UPDATE fde_bookings SET reminder_day_state = 'skipped' WHERE id = ? AND reminder_day_state = 'pending'").bind(row.id).run();
      await remind(deps, row, "reminder_hour", now, outcome);
    } else if (row.reminder_day_state === "pending" && lead > DAY_WINDOW.from && lead <= DAY_WINDOW.to) {
      await remind(deps, row, "reminder_day", now, outcome);
    }
  }

  // Invitations that failed for a reason that can fix itself, while the call is still ahead.
  // Also invitations the request never finished: still pending after 5 minutes, or stuck sending after 15
  // (a repeated invitation has the same UID, so a calendar updates rather than duplicates it).
  // Only approved bookings have an invitation to send; approval time is when it was due.
  await deps.db.prepare(`UPDATE fde_bookings SET invite_state = 'failed', invite_error = 'interrupted', updated_at = ?
    WHERE status = 'confirmed' AND review_state = 'approved' AND ((invite_state = 'pending' AND COALESCE(reviewed_at, created_at) < ?) OR (invite_state = 'sending' AND updated_at < ?))`)
    .bind(iso(at), iso(at - 5 * 60_000), iso(at - 15 * 60_000)).run();
  const invites = (await deps.db.prepare(`SELECT ${columns} FROM fde_bookings WHERE status = 'confirmed' AND review_state = 'approved' AND invite_state = 'failed' AND invite_attempts < ? AND starts_at > ? ORDER BY starts_at LIMIT ?`)
    .bind(MAX_INVITE_ATTEMPTS, iso(at + 30 * 60_000), BATCH).all<Row>()).results;
  for (const row of invites.filter((item) => retryable(item.invite_error))) {
    // The private manage link is not stored, so a retried invitation carries none; the team can resend it.
    if (await sendInvite(deps, row, null, now) === "sent") outcome.invites += 1;
  }

  const cancels = (await deps.db.prepare(`SELECT ${columns} FROM fde_bookings WHERE status = 'cancelled' AND cancel_notice_state = 'failed' AND starts_at > ? ORDER BY starts_at LIMIT ?`)
    .bind(iso(at), BATCH).all<Row>()).results;
  for (const row of cancels) if (await sendCancelNotice(deps, row, now) === "sent") outcome.cancels += 1;
  return outcome;
}

export function sweepDepsFromEnv(env: Pick<Env, "DB" | "EMAIL" | "FDE_MEETING_URL">, now?: Date): SweepDeps {
  return { db: env.DB, email: env.EMAIL, meetingUrl: env.FDE_MEETING_URL, now };
}
