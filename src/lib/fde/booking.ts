// Booking a 30-minute FDE triage call from runlumi.app/fde.
//
// One submission, one D1 transaction: an unassigned CRM lead (source
// inbound_web, product line `lumi-fde`), the website-enquiry row, the
// `lead_inbound` event that announces it in the team's Lark group, and the
// booking that holds the slot. The slot index makes a double booking
// impossible. The invitation email is sent after the commit; if it fails, the
// booking stands and the ten-minute cron retries it.
//
// The form (owner spec 2026-12-01) has seven required answers: slot, company,
// work email, Vietnamese phone/Zalo, the task, staff who would use AI and the
// monthly AI budget. Spam control is deliberately light (team decision
// 2026-12-01: low volume, so per-IP limits are enough): honeypot, per-IP and
// site-wide rate limits, one upcoming booking per email and per phone, and no
// links in free text.
import { newId, normalizePhone } from "../crm/core";
import { FDE_OFFER_KEY, FDE_PLAYBOOK_KEY } from "../crm/fde-product";
import { currentLeadProcess } from "../crm/leads";
import { phoneSuppressed } from "../crm/records";
import { type BookingMail, composeMail, deliver, manageUrl, meetingLink } from "./mail";
import { BUDGETS, type Budget, HEADCOUNTS, type Headcount, budgetLabels, containsUrl, emailKind, emailKindLabels, headcountLabels, vnPhoneE164 } from "./qualify";
import { type Slot, candidateSlots, formatSlot, offeredSlot, vnInstant, vnParts } from "./slots";

export const CONSENT_VERSION = "fde-2026-12-01";
export const SOURCE = "runlumi.app/fde";
/** The form asks for no personal name; the booking and lead carry this until the team learns it. */
export const NO_NAME = "—";
export const LEAD_NO_NAME = "Chưa rõ tên (đặt lịch FDE)";
/** The lead's next step starts with this, so a cancellation can update it. */
export const NEXT_ACTION_PREFIX = "Buổi trao đổi FDE";
/** Per IP: an hour and a Vietnam day (IPv6 counted per /64). */
export const MAX_PER_IP_PER_HOUR = 3;
export const MAX_PER_IP_PER_DAY = 10;
/** Upcoming confirmed bookings per email address and per phone number. */
export const MAX_ACTIVE_PER_EMAIL = 1;
export const MAX_ACTIVE_PER_PHONE = 1;
/** Site-wide bookings per hour: a flood from rotating addresses stops here. */
export const MAX_PER_HOUR = 8;
export const COMPANY_LENGTH = { min: 2, max: 120 } as const;
export const TASK_LENGTH = { min: 40, max: 800 } as const;
/** Topics of the spam this form gets elsewhere; a match is refused with the generic error. */
const SPAM_WORDS = /\b(?:seo|backlinks?|casino|crypto)\b|cá cược|vay tiền/i;

/** The rate-limit key for an address: IPv4 as is, IPv6 by its /64 network. */
export function ipKey(ip: string): string {
  if (!ip.includes(":")) return ip.trim();
  const groups = ip.split("::")[0].split(":").concat(["0", "0", "0", "0"]).slice(0, 4);
  return `${groups.join(":")}::/64`;
}

export interface BookingInput {
  company: string; email: string; phone: string; task: string;
  headcount: Headcount | ""; budget: Budget | ""; locale: "en" | "vi"; slot: string;
}
export type FieldErrors = Partial<Record<keyof BookingInput | "consent" | "form", string>>;
export type Parsed = { ok: true; input: BookingInput } | { ok: false; errors: FieldErrors; values: Partial<BookingInput> };

/** ASCII addresses only: they are written into calendar and mail headers. */
const emailPattern = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@[A-Za-z0-9-]{1,63}(?:\.[A-Za-z0-9-]{1,63})+$/;
const clean = (value: FormDataEntryValue | null, max: number) => typeof value === "string" ? value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").replace(/[ \t]+/g, " ").trim().slice(0, max) : "";
const oneLine = (value: string) => value.replace(/\s+/g, " ").trim();
const pick = <T extends string>(allowed: readonly T[], value: string): T | "" => (allowed as readonly string[]).includes(value) ? value as T : "";

/** Reads and validates the form. A slot comes as `slot` (UTC ISO, from the picker) or `date` + `time` (no-JS). */
export function parseBooking(form: FormData): Parsed {
  const values: Partial<BookingInput> = {
    company: oneLine(clean(form.get("company"), 200)), email: clean(form.get("email"), 254).toLowerCase(), phone: clean(form.get("phone"), 40),
    task: clean(form.get("task"), 1000), locale: form.get("locale") === "vi" ? "vi" : "en",
    headcount: pick(HEADCOUNTS, clean(form.get("headcount"), 20)), budget: pick(BUDGETS, clean(form.get("budget"), 20)),
  };
  const slot = clean(form.get("slot"), 40);
  const date = clean(form.get("date"), 10);
  const time = clean(form.get("time"), 5);
  values.slot = slot || (date && time ? vnInstant(date, time)?.toISOString() ?? "" : "");
  const errors: FieldErrors = {};
  const company = values.company!;
  const task = values.task!;
  if (clean(form.get("website"), 200)) errors.form = "spam";
  else if (SPAM_WORDS.test(`${company} ${task}`)) errors.form = "rate_limited";
  if (!company) errors.company = "required";
  else if (containsUrl(company)) errors.company = "url";
  else if (company.length < COMPANY_LENGTH.min) errors.company = "company_short";
  else if (company.length > COMPANY_LENGTH.max) errors.company = "company_long";
  if (!values.email) errors.email = "required";
  else if (!emailPattern.test(values.email)) errors.email = "invalid";
  if (!values.phone) errors.phone = "required";
  else if (!vnPhoneE164(values.phone)) errors.phone = "invalid";
  if (!task) errors.task = "required";
  else if (containsUrl(task)) errors.task = "url";
  else if (task.length < TASK_LENGTH.min) errors.task = "short";
  else if (task.length > TASK_LENGTH.max) errors.task = "long";
  if (!values.headcount) errors.headcount = "required";
  if (!values.budget) errors.budget = "required";
  if (!values.slot) errors.slot = "required";
  if (form.get("consent") !== "yes") errors.consent = "required";
  return Object.keys(errors).length ? { ok: false, errors, values } : { ok: true, input: values as BookingInput };
}

/** Bookings per Vietnam day (confirmed), for the daily cap. */
async function takenPerDay(db: D1Database, now: Date): Promise<{ perDay: Map<string, number>; taken: Set<string> }> {
  const rows = (await db.prepare("SELECT starts_at FROM fde_bookings WHERE status = 'confirmed' AND starts_at >= ? ORDER BY starts_at LIMIT 500").bind(now.toISOString()).all<{ starts_at: string }>()).results;
  const perDay = new Map<string, number>();
  for (const row of rows) { const day = vnParts(new Date(row.starts_at)).date; perDay.set(day, (perDay.get(day) ?? 0) + 1); }
  return { perDay, taken: new Set(rows.map((row) => row.starts_at)) };
}

/** Open slots, earliest first. */
export async function availableSlots(db: D1Database, now = new Date()): Promise<Slot[]> {
  const { perDay, taken } = await takenPerDay(db, now);
  return candidateSlots(now, perDay).filter((slot) => !taken.has(slot.start));
}

export async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function newToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export type BookResult =
  | { ok: true; bookingId: string; token: string; slot: Slot; invite: "sent" | "failed"; duplicate: boolean }
  | { ok: false; status: 409 | 422 | 429 | 503; errors: FieldErrors };

export interface BookDeps { db: D1Database; email?: Pick<SendEmail, "send">; meetingUrl?: string; ip?: string; now?: Date }

/** Stores the booking and its CRM lead, then sends the invitation. */
export async function book(deps: BookDeps, input: BookingInput): Promise<BookResult> {
  const now = deps.now ?? new Date();
  // Abuse limits first, so nothing else is revealed to a flooding client.
  const ipHash = deps.ip ? await sha256Hex(`${ipKey(deps.ip)}|${vnParts(now).date}`) : "";
  if (ipHash) {
    const recent = await deps.db.prepare("SELECT COUNT(*) AS day, COALESCE(SUM(created_at >= ?), 0) AS hour FROM fde_bookings WHERE ip_hash = ?")
      .bind(new Date(now.getTime() - 3_600_000).toISOString(), ipHash).first<{ day: number; hour: number }>();
    if ((recent?.day ?? 0) >= MAX_PER_IP_PER_DAY || (recent?.hour ?? 0) >= MAX_PER_IP_PER_HOUR) return { ok: false, status: 429, errors: { form: "rate_limited" } };
  }
  const hour = await deps.db.prepare("SELECT COUNT(*) AS count FROM fde_bookings WHERE created_at >= ?").bind(new Date(now.getTime() - 3_600_000).toISOString()).first<{ count: number }>();
  if ((hour?.count ?? 0) >= MAX_PER_HOUR) return { ok: false, status: 429, errors: { form: "rate_limited" } };
  const { perDay, taken } = await takenPerDay(deps.db, now);
  const slot = offeredSlot(input.slot, now, perDay);
  const emailNorm = input.email.toLowerCase();
  // A second submit of the same booking (double click, back button) is the same booking.
  const requested = Number.isNaN(new Date(input.slot).getTime()) ? "" : new Date(input.slot).toISOString();
  const same = requested ? await deps.db.prepare("SELECT id FROM fde_bookings WHERE email_norm = ? AND starts_at = ? AND status = 'confirmed'").bind(emailNorm, requested).first<{ id: string }>() : null;
  if (same) return { ok: false, status: 409, errors: { form: "already_booked_this" } };
  if (!slot) return { ok: false, status: 422, errors: { slot: "unavailable" } };
  if (taken.has(slot.start)) return { ok: false, status: 409, errors: { slot: "taken" } };
  const phoneE164 = vnPhoneE164(input.phone) ?? "";
  const active = await deps.db.prepare("SELECT COALESCE(SUM(email_norm = ?), 0) AS email, COALESCE(SUM(phone_norm = ?), 0) AS phone FROM fde_bookings WHERE status = 'confirmed' AND starts_at >= ? AND (email_norm = ? OR phone_norm = ?)")
    .bind(emailNorm, phoneE164, now.toISOString(), emailNorm, phoneE164).first<{ email: number; phone: number }>();
  if ((active?.email ?? 0) >= MAX_ACTIVE_PER_EMAIL || (active?.phone ?? 0) >= MAX_ACTIVE_PER_PHONE) return { ok: false, status: 409, errors: { form: "too_many" } };

  const process = await currentLeadProcess(deps.db);
  const phoneNorm = normalizePhone(phoneE164);
  const emailDnc = await deps.db.prepare("SELECT 1 FROM crm_contacts c JOIN crm_accounts a ON a.id = c.account_id WHERE lower(c.email) = ? AND (c.do_not_contact = 1 OR a.do_not_contact = 1) LIMIT 1").bind(emailNorm).first();
  // A previous opt-out is flagged for the team; this person has just asked for the call.
  const suppressed = !!emailDnc || (phoneNorm ? await phoneSuppressed(deps.db, phoneNorm) : false);
  const at = now.toISOString();
  const bookingId = newId("fde");
  const leadId = newId("lead");
  const inboundId = newId("inb");
  const token = newToken();
  const tokenHash = await sha256Hex(token);
  const vn = formatSlot(slot.start, "vi");
  const actor = `intake:${SOURCE}`;
  const consentEvidence = `Booked an FDE triage call on ${SOURCE} (${input.locale}, consent text ${CONSENT_VERSION}) at ${at}`;
  const kind = emailKind(emailNorm);
  const headcount = input.headcount || "unknown";
  const budget = input.budget || "unknown";
  const need = [
    `Việc lặp lại tốn công nhất: ${input.task}`,
    `Số nhân viên dự kiến dùng AI: ${headcountLabels[headcount].vi}`,
    `Ngân sách AI mỗi tháng (khách ước tính, không ràng buộc): ${budgetLabels[budget].vi}`,
    `Email: ${emailKindLabels[kind].vi}`,
  ].join("\n");
  const context = { page_slug: "fde", source: input.locale === "vi" ? "/vi/fde" : "/fde", cta_intent: "fde-triage", offer_interest: FDE_OFFER_KEY };
  const payload = { business: input.company, phone: phoneE164, email: input.email, note: input.task, headcount, budget, locale: input.locale, consent: true, consent_text_version: CONSENT_VERSION, context, meeting_at: slot.start };
  const payloadText = JSON.stringify(payload);
  // Booked less than a day ahead: the day-before reminder would arrive after the booking email.
  const dayState = new Date(slot.start).getTime() - now.getTime() < 26 * 3_600_000 ? "skipped" : "pending";
  const statements = [
    deps.db.prepare(`INSERT INTO crm_lead_records (id, state, status_id, process_id, name, job_title, company, phone, phone_norm, email, need, playbook_key, source_channel, source_detail, owner_id, consent_status, consent_evidence, suppressed, next_action, next_action_due, created_by, created_at, updated_at)
      VALUES (?, 'open', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'inbound_web', ?, NULL, 'granted', ?, ?, ?, ?, ?, ?, ?)`)
      .bind(leadId, process.def.statuses[0].id, process.id, LEAD_NO_NAME, "", input.company, phoneE164, phoneNorm, input.email, need, FDE_PLAYBOOK_KEY,
        `Form Lumi FDE (${context.source}) · hẹn ${vn.time} ${slot.date.slice(8, 10)}/${slot.date.slice(5, 7)}`, consentEvidence, suppressed ? 1 : 0,
        `${NEXT_ACTION_PREFIX} ${vn.range} (GMT+7) ngày ${slot.date.slice(8, 10)}/${slot.date.slice(5, 7)}, khách tự đặt qua form Lumi FDE`, slot.date, actor, at, at),
    deps.db.prepare("INSERT INTO crm_inbound (id, idempotency_key, payload_hash, source, payload, opportunity_id, lead_id, suppressed, received_at) VALUES (?, ?, ?, ?, ?, NULL, ?, ?, ?)")
      .bind(inboundId, bookingId, await sha256Hex(payloadText), SOURCE, payloadText, leadId, suppressed ? 1 : 0, at),
    deps.db.prepare("INSERT INTO crm_events (id, lead_id, actor_id, actor_name, kind, body, created_at) VALUES (?, ?, ?, ?, 'lead_inbound', ?, ?)")
      .bind(newId("evt"), leadId, actor, "FDE booking", JSON.stringify({ inbound_id: inboundId, locale: input.locale, context, suppressed, meeting_at: slot.start, headcount, budget, email_kind: kind }), at),
    deps.db.prepare(`INSERT INTO fde_bookings (id, lead_id, manage_token_hash, starts_at, ends_at, locale, name, email, email_norm, company, phone_norm, headcount, budget, reminder_day_state, ip_hash, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(bookingId, leadId, tokenHash, slot.start, slot.end, input.locale, NO_NAME, input.email, emailNorm, input.company, phoneE164, headcount, budget, dayState, ipHash, at, at),
  ];
  try {
    await deps.db.batch(statements);
  } catch (error) {
    // Someone took the slot between the check and the write.
    const raced = await deps.db.prepare("SELECT 1 FROM fde_bookings WHERE starts_at = ? AND status = 'confirmed'").bind(slot.start).first();
    if (raced) return { ok: false, status: 409, errors: { slot: "taken" } };
    throw error;
  }
  // The booking is committed: an email failure must not turn it into an error page.
  const invite = await sendInvite(deps, { id: bookingId, name: NO_NAME, email: input.email, company: input.company, locale: input.locale, starts_at: slot.start, ends_at: slot.end, sequence: 0 }, token, now).catch(() => "failed" as const);
  return { ok: true, bookingId, token, slot, invite, duplicate: false };
}

/** Sends (or re-sends) the invitation and records the outcome. The manage token exists only at booking time. */
export async function sendInvite(deps: Pick<BookDeps, "db" | "email" | "meetingUrl">, booking: BookingMail, token: string | null, now = new Date()): Promise<"sent" | "failed"> {
  const claimed = await deps.db.prepare("UPDATE fde_bookings SET invite_state = 'sending', invite_attempts = invite_attempts + 1, updated_at = ? WHERE id = ? AND status = 'confirmed' AND invite_state IN ('pending', 'failed')")
    .bind(now.toISOString(), booking.id).run();
  if (!claimed.meta.changes) return "failed";
  const mail = composeMail("invite", booking, { meeting: meetingLink(deps.meetingUrl), manage: token ? manageUrl(token, booking.locale) : null, now });
  const result = await deliver(deps.email, mail);
  await deps.db.prepare("UPDATE fde_bookings SET invite_state = ?, invite_error = ?, invite_message_id = ?, updated_at = ? WHERE id = ?")
    .bind(result.ok ? "sent" : "failed", result.ok ? "" : result.reason, result.ok ? result.messageId : null, new Date().toISOString(), booking.id).run();
  return result.ok ? "sent" : "failed";
}

export interface ManagedBooking { id: string; lead_id: string; starts_at: string; ends_at: string; locale: "en" | "vi"; name: string; email: string; company: string; status: "confirmed" | "cancelled"; sequence: number }

/** The booking behind a manage link, or null. Tokens are compared by hash only. */
export async function bookingByToken(db: D1Database, token: string): Promise<ManagedBooking | null> {
  if (!/^[A-Za-z0-9_-]{40,64}$/.test(token)) return null;
  return db.prepare("SELECT id, lead_id, starts_at, ends_at, locale, name, email, company, status, sequence FROM fde_bookings WHERE manage_token_hash = ?").bind(await sha256Hex(token)).first<ManagedBooking>();
}

export type CancelResult = { ok: true; notice: "sent" | "failed" } | { ok: false; reason: "not_found" | "already_cancelled" | "past" };

/** Cancels from the manage link: frees the slot, tells the team (Lark) and removes the event from the client's calendar. */
export async function cancelBooking(deps: Pick<BookDeps, "db" | "email" | "meetingUrl" | "now">, token: string): Promise<CancelResult> {
  const now = deps.now ?? new Date();
  const booking = await bookingByToken(deps.db, token);
  if (!booking) return { ok: false, reason: "not_found" };
  if (booking.status === "cancelled") return { ok: false, reason: "already_cancelled" };
  if (new Date(booking.starts_at).getTime() <= now.getTime()) return { ok: false, reason: "past" };
  const at = now.toISOString();
  const vn = formatSlot(booking.starts_at, "vi");
  const results = await deps.db.batch([
    deps.db.prepare("UPDATE fde_bookings SET status = 'cancelled', sequence = sequence + 1, cancel_notice_state = 'pending', cancelled_at = ?, updated_at = ? WHERE id = ? AND status = 'confirmed'").bind(at, at, booking.id),
    deps.db.prepare("INSERT INTO crm_events (id, lead_id, actor_id, actor_name, kind, body, created_at) SELECT ?, ?, ?, ?, 'lead_note', ?, ? WHERE EXISTS (SELECT 1 FROM fde_bookings WHERE id = ? AND status = 'cancelled' AND cancelled_at = ?)")
      .bind(newId("evt"), booking.lead_id, `intake:${SOURCE}`, "FDE booking", JSON.stringify({ text: `Khách đã hủy lịch gọi FDE ${vn.range} ngày ${vnParts(new Date(booking.starts_at)).date} qua link quản lý lịch.` }), at, booking.id, at),
    // Bookings before 2026-12-01 wrote the next step in English ("FDE triage call …").
    deps.db.prepare(`UPDATE crm_lead_records SET next_action = ?, version = version + 1, updated_at = ? WHERE id = ? AND state = 'open' AND (next_action LIKE '${NEXT_ACTION_PREFIX}%' OR next_action LIKE 'FDE triage call%') AND EXISTS (SELECT 1 FROM fde_bookings WHERE id = ? AND status = 'cancelled' AND cancelled_at = ?)`)
      .bind("Khách đã hủy buổi trao đổi FDE: liên hệ lại hoặc chờ khách đặt lịch mới", at, booking.lead_id, booking.id, at),
  ]);
  if (!results[0]?.meta?.changes) return { ok: false, reason: "already_cancelled" };
  return { ok: true, notice: await sendCancelNotice(deps, { ...booking, sequence: booking.sequence + 1 }, now) };
}

export async function sendCancelNotice(deps: Pick<BookDeps, "db" | "email" | "meetingUrl">, booking: BookingMail, now = new Date()): Promise<"sent" | "failed"> {
  const claimed = await deps.db.prepare("UPDATE fde_bookings SET cancel_notice_state = 'sending', updated_at = ? WHERE id = ? AND cancel_notice_state IN ('pending', 'failed')").bind(now.toISOString(), booking.id).run();
  if (!claimed.meta.changes) return "failed";
  const result = await deliver(deps.email, composeMail("cancel", booking, { meeting: meetingLink(deps.meetingUrl), manage: null, now }));
  await deps.db.prepare("UPDATE fde_bookings SET cancel_notice_state = ?, updated_at = ? WHERE id = ?").bind(result.ok ? "sent" : "failed", new Date().toISOString(), booking.id).run();
  return result.ok ? "sent" : "failed";
}
