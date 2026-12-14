// Booking a 30-minute FDE triage call from runlumi.app/fde.
//
// Since 2026-12-03 (owner decision) the form offers no calendar: a submission
// is a call request (`requestCall`). It creates the CRM lead, the
// website-enquiry row, the Lark `lead_inbound` event and an
// `fde_call_requests` row, and the CRM team calls the person to agree the
// time. The slot-based flow below (`book`, review, invitation, reminders,
// cancellation) stays for bookings made before that change.
//
// One submission, one D1 transaction: an unassigned CRM lead (source
// inbound_web, product line `lumi-fde`), the website-enquiry row, the
// `lead_inbound` event that announces it in the team's Lark group, and the
// booking that holds the slot. The slot index makes a double booking
// impossible.
//
// Nothing is emailed at booking time (owner, 2026-12-02). The booking waits
// for review: a Sales Manager or Admin approves or rejects it on the lead page
// in the CRM. Approval sends the calendar invitation (the first email the
// person gets, with a fresh private manage link); rejection frees the slot and
// sends nothing. The ten-minute sweep reminds the team in Lark and lets
// unreviewed requests expire (src/lib/fde/reminders.ts).
//
// The form (owner spec 2026-12-01, calendar removed 2026-12-03, shortened
// 2026-12-07) requires the service asked about, a Vietnamese phone/Zalo
// number, the company and consent; email, a note, headcount and budget are
// optional (src/lib/fde/form-rules.ts). Spam control is deliberately light (team decision
// 2026-12-01: low volume, so per-IP limits are enough): honeypot, per-IP and
// site-wide rate limits, one upcoming booking per email and per phone, and no
// links in free text.
import { newId, normalizePhone } from "../crm/core";
import { FDE_OFFER_KEY, FDE_PLAYBOOK_KEY } from "../crm/fde-product";
import { currentLeadProcess } from "../crm/leads";
import { phoneSuppressed } from "../crm/records";
import { type BookingMail, composeMail, deliver, manageUrl, meetingLink } from "./mail";
import { BUDGETS, type Budget, HEADCOUNTS, type Headcount, SERVICES, type Service, budgetLabels, emailKind, emailKindLabels, headcountLabels, serviceLabels, vnPhoneE164 } from "./qualify";
import { type Attribution, ATTRIBUTION_FIELD, attributionLabel, parseAttribution } from "./attribution";
import { type TurnstileVerdict, verdictNote } from "./turnstile";
import { fieldErrors } from "./form-rules";
import { type Slot, candidateSlots, formatSlot, offeredSlot, vnInstant, vnParts } from "./slots";

/** Consent text version: 2026-12-10, "Lumi may contact me about this request" (before: fde-2026-12-07, store the details and contact by phone or Zalo). */
export const CONSENT_VERSION = "fde-2026-12-10";
export const SOURCE = "runlumi.app/fde";
/** The form asks for no personal name; the booking and lead carry this until the team learns it. */
export const NO_NAME = "—";
export const LEAD_NO_NAME = "Chưa rõ tên (form FDE)";
/** The lead's next step starts with one of these, so later changes can update it. */
export const NEXT_ACTION_PREFIX = "Buổi trao đổi FDE";
export const REVIEW_ACTION_PREFIX = "Duyệt lịch trao đổi FDE";
/** Next step of a lead from a call request (no time chosen on the form). */
/** The form has no calendar since 2026-12-03: the team agrees the time (wording 2026-12-10). */
export const CALLBACK_ACTION = "Gọi hoặc nhắn Zalo cho khách trong 1 ngày làm việc để hẹn giờ tư vấn FDE 30 phút";
export const OWNED_NEXT_ACTION = `(next_action LIKE '${REVIEW_ACTION_PREFIX}%' OR next_action LIKE '${NEXT_ACTION_PREFIX}%' OR next_action LIKE 'FDE triage call%')`;
const ddmm = (date: string) => `${date.slice(8, 10)}/${date.slice(5, 7)}`;
/** Per IP: an hour and a Vietnam day (IPv6 counted per /64). */
export const MAX_PER_IP_PER_HOUR = 3;
export const MAX_PER_IP_PER_DAY = 10;
/** A call request counts as open for this long: a second one from the same phone (or the same email, when given) is refused. */
export const REQUEST_OPEN_DAYS = 7;
/** Upcoming confirmed bookings per email address and per phone number. */
export const MAX_ACTIVE_PER_EMAIL = 1;
export const MAX_ACTIVE_PER_PHONE = 1;
/** Site-wide bookings per hour: a flood from rotating addresses stops here. */
export const MAX_PER_HOUR = 8;
export { COMPANY_LENGTH, TASK_LENGTH } from "./form-rules";
/** Topics of the spam this form gets elsewhere; a match is refused with the generic error. */
const SPAM_WORDS = /\b(?:seo|backlinks?|casino|crypto)\b|cá cược|vay tiền/i;

/** The rate-limit key for an address: IPv4 as is, IPv6 by its /64 network. */
export function ipKey(ip: string): string {
  if (!ip.includes(":")) return ip.trim();
  const groups = ip.split("::")[0].split(":").concat(["0", "0", "0", "0"]).slice(0, 4);
  return `${groups.join(":")}::/64`;
}

export interface BookingInput {
  service: Service | ""; company: string; email: string; phone: string; task: string;
  headcount: Headcount | ""; budget: Budget | ""; locale: "en" | "vi"; slot: string;
  /** Where the visitor came from (src/lib/fde/attribution.ts); null when the browser sent nothing. */
  attribution?: Attribution | null;
}
export type FieldErrors = Partial<Record<keyof BookingInput | "consent" | "form", string>>;
export type Parsed = { ok: true; input: BookingInput } | { ok: false; errors: FieldErrors; values: Partial<BookingInput> };

/** ASCII addresses only: they are written into calendar and mail headers. */
const clean = (value: FormDataEntryValue | null, max: number) => typeof value === "string" ? value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").replace(/[ \t]+/g, " ").trim().slice(0, max) : "";
const oneLine = (value: string) => value.replace(/\s+/g, " ").trim();
const pick = <T extends string>(allowed: readonly T[], value: string): T | "" => (allowed as readonly string[]).includes(value) ? value as T : "";

/**
 * Reads and validates the form. The form no longer asks for a time; a `slot`
 * (UTC ISO) or `date` + `time` is still read, for `book` and for a page
 * cached before 2026-12-03, but it is optional.
 */
export function parseBooking(form: FormData): Parsed {
  const values: Partial<BookingInput> = {
    service: pick(SERVICES, clean(form.get("service"), 20)), company: oneLine(clean(form.get("company"), 200)), email: clean(form.get("email"), 254).toLowerCase(), phone: clean(form.get("phone"), 40),
    task: clean(form.get("task"), 1000), locale: form.get("locale") === "vi" ? "vi" : "en",
    headcount: pick(HEADCOUNTS, clean(form.get("headcount"), 20)), budget: pick(BUDGETS, clean(form.get("budget"), 20)),
    attribution: parseAttribution(form.get(ATTRIBUTION_FIELD)),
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
  Object.assign(errors, fieldErrors({
    service: values.service!, company, email: values.email!, phone: values.phone!, task,
    headcount: values.headcount!, budget: values.budget!, consent: form.get("consent") === "yes",
  }));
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
  | { ok: true; bookingId: string; slot: Slot }
  | { ok: false; status: 409 | 422 | 429 | 503; errors: FieldErrors };

export interface BookDeps { db: D1Database; email?: Pick<SendEmail, "send">; meetingUrl?: string; ip?: string; now?: Date }

/** Stores the booking (waiting for review) and its CRM lead. Sends nothing. */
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
  // The private manage link is only emailed after approval, which issues a new one; this placeholder is never sent.
  const tokenHash = await sha256Hex(newToken());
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
  const context = { page_slug: "fde", source: input.locale === "vi" ? "/vi/fde" : "/fde", cta_intent: "fde-triage", offer_interest: FDE_OFFER_KEY, attribution: input.attribution ?? null };
  const payload = { business: input.company, phone: phoneE164, email: input.email, note: input.task, headcount, budget, locale: input.locale, consent: true, consent_text_version: CONSENT_VERSION, context, meeting_at: slot.start };
  const payloadText = JSON.stringify(payload);
  // Booked less than a day ahead: the day-before reminder would arrive after the invitation.
  const dayState = new Date(slot.start).getTime() - now.getTime() < 26 * 3_600_000 ? "skipped" : "pending";
  const statements = [
    deps.db.prepare(`INSERT INTO crm_lead_records (id, state, status_id, process_id, name, job_title, company, phone, phone_norm, email, need, playbook_key, source_channel, source_detail, owner_id, consent_status, consent_evidence, suppressed, next_action, next_action_due, created_by, created_at, updated_at)
      VALUES (?, 'open', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'inbound_web', ?, NULL, 'granted', ?, ?, ?, ?, ?, ?, ?)`)
      .bind(leadId, process.def.statuses[0].id, process.id, LEAD_NO_NAME, "", input.company, phoneE164, phoneNorm, input.email, need, FDE_PLAYBOOK_KEY,
        `Form Lumi FDE (${context.source}) · hẹn ${vn.time} ${slot.date.slice(8, 10)}/${slot.date.slice(5, 7)} · ${attributionLabel(input.attribution ?? null)}`, consentEvidence, suppressed ? 1 : 0,
        `${REVIEW_ACTION_PREFIX} ${vn.range} (GMT+7) ngày ${ddmm(slot.date)}: bấm Duyệt để gửi lời mời cho khách, hoặc Từ chối`, vnParts(now).date, actor, at, at),
    deps.db.prepare("INSERT INTO crm_inbound (id, idempotency_key, payload_hash, source, payload, opportunity_id, lead_id, suppressed, received_at) VALUES (?, ?, ?, ?, ?, NULL, ?, ?, ?)")
      .bind(inboundId, bookingId, await sha256Hex(payloadText), SOURCE, payloadText, leadId, suppressed ? 1 : 0, at),
    deps.db.prepare("INSERT INTO crm_events (id, lead_id, actor_id, actor_name, kind, body, created_at) VALUES (?, ?, ?, ?, 'lead_inbound', ?, ?)")
      .bind(newId("evt"), leadId, actor, "FDE booking", JSON.stringify({ inbound_id: inboundId, locale: input.locale, context, suppressed, meeting_at: slot.start, headcount, budget, email_kind: kind, review: "pending" }), at),
    deps.db.prepare(`INSERT INTO fde_bookings (id, lead_id, manage_token_hash, starts_at, ends_at, locale, name, email, email_norm, company, phone_norm, headcount, budget, reminder_day_state, ip_hash, review_state, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)`)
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
  return { ok: true, bookingId, slot };
}

export type RequestResult = { ok: true; requestId: string; leadId: string } | { ok: false; status: 409 | 429; errors: FieldErrors };

/** The task the person chose, in the team's words; "Việc khác" carries what they wrote. */
export function chosenTask(input: Pick<BookingInput, "service" | "task">): string {
  if (!input.service) return "Chưa chọn";
  return input.service === "other" && input.task ? `Việc khác: ${input.task}` : serviceLabels[input.service].vi;
}

// Only what the form asked: no "unknown" placeholders for questions the short form no longer has.
const needText = (input: BookingInput, kind: ReturnType<typeof emailKind> | null) => [
  `Việc cần cải thiện: ${chosenTask(input)}`,
  input.task && input.service !== "other" ? `Ghi chú của khách: ${input.task}` : "",
  input.headcount && input.headcount !== "unknown" ? `Số nhân viên dự kiến dùng AI: ${headcountLabels[input.headcount].vi}` : "",
  input.budget && input.budget !== "unknown" ? `Ngân sách AI mỗi tháng (khách ước tính, không ràng buộc): ${budgetLabels[input.budget].vi}` : "",
  kind ? `Email: ${emailKindLabels[kind].vi}` : "",
].filter(Boolean).join("\n");

/**
 * Stores a call request: the CRM lead (unassigned, next step: call the person
 * to agree the time), the website enquiry, the Lark event and the request row,
 * in one transaction. Sends nothing to the person. `verification` is the
 * Turnstile verdict (src/lib/fde/turnstile.ts): an unverified request is saved
 * and marked in the source detail, the Lark card and the event.
 */
export async function requestCall(deps: Pick<BookDeps, "db" | "ip" | "now">, input: BookingInput, verification?: TurnstileVerdict): Promise<RequestResult> {
  const now = deps.now ?? new Date();
  const hourAgo = new Date(now.getTime() - 3_600_000).toISOString();
  const ipHash = deps.ip ? await sha256Hex(`${ipKey(deps.ip)}|${vnParts(now).date}`) : "";
  if (ipHash) {
    const recent = await deps.db.prepare("SELECT COUNT(*) AS day, COALESCE(SUM(created_at >= ?), 0) AS hour FROM fde_call_requests WHERE ip_hash = ?")
      .bind(hourAgo, ipHash).first<{ day: number; hour: number }>();
    if ((recent?.day ?? 0) >= MAX_PER_IP_PER_DAY || (recent?.hour ?? 0) >= MAX_PER_IP_PER_HOUR) return { ok: false, status: 429, errors: { form: "rate_limited" } };
  }
  const hour = await deps.db.prepare("SELECT COUNT(*) AS count FROM fde_call_requests WHERE created_at >= ?").bind(hourAgo).first<{ count: number }>();
  if ((hour?.count ?? 0) >= MAX_PER_HOUR) return { ok: false, status: 429, errors: { form: "rate_limited" } };
  const emailNorm = input.email.toLowerCase();
  const phoneE164 = vnPhoneE164(input.phone) ?? "";
  const openSince = new Date(now.getTime() - REQUEST_OPEN_DAYS * 86_400_000).toISOString();
  // Email is optional on the short form: an empty email never matches another request.
  const open = await deps.db.prepare("SELECT 1 FROM fde_call_requests WHERE ((? <> '' AND email_norm = ?) OR phone_norm = ?) AND created_at >= ? LIMIT 1").bind(emailNorm, emailNorm, phoneE164, openSince).first();
  if (open) return { ok: false, status: 409, errors: { form: "already_requested" } };

  const process = await currentLeadProcess(deps.db);
  const phoneNorm = normalizePhone(phoneE164);
  const emailDnc = emailNorm ? await deps.db.prepare("SELECT 1 FROM crm_contacts c JOIN crm_accounts a ON a.id = c.account_id WHERE lower(c.email) = ? AND (c.do_not_contact = 1 OR a.do_not_contact = 1) LIMIT 1").bind(emailNorm).first() : null;
  // A previous opt-out is flagged for the team; this person has just asked for the call.
  const suppressed = !!emailDnc || (phoneNorm ? await phoneSuppressed(deps.db, phoneNorm) : false);
  const at = now.toISOString();
  const requestId = newId("fdr");
  const leadId = newId("lead");
  const inboundId = newId("inb");
  const actor = `intake:${SOURCE}`;
  const consentEvidence = `Requested a free 30-minute FDE consultation on ${SOURCE} (${input.locale}, consent text ${CONSENT_VERSION}) at ${at}`;
  const kind = emailNorm ? emailKind(emailNorm) : null;
  const headcount = input.headcount || "unknown";
  const budget = input.budget || "unknown";
  const context = { page_slug: "fde", source: input.locale === "vi" ? "/vi/fde" : "/fde", cta_intent: "fde-triage", offer_interest: FDE_OFFER_KEY, attribution: input.attribution ?? null };
  const payload = { business: input.company, phone: phoneE164, email: input.email, note: input.task, service: input.service, headcount, budget, locale: input.locale, consent: true, consent_text_version: CONSENT_VERSION, context, schedule: "callback" };
  const payloadText = JSON.stringify(payload);
  await deps.db.batch([
    deps.db.prepare(`INSERT INTO crm_lead_records (id, state, status_id, process_id, name, job_title, company, phone, phone_norm, email, need, playbook_key, source_channel, source_detail, owner_id, consent_status, consent_evidence, suppressed, next_action, next_action_due, created_by, created_at, updated_at)
      VALUES (?, 'open', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'inbound_web', ?, NULL, 'granted', ?, ?, ?, ?, ?, ?, ?)`)
      .bind(leadId, process.def.statuses[0].id, process.id, LEAD_NO_NAME, "", input.company, phoneE164, phoneNorm, input.email, needText(input, kind), FDE_PLAYBOOK_KEY,
        [`Form Lumi FDE (${input.attribution?.landing ?? context.source})`, attributionLabel(input.attribution ?? null), verdictNote(verification)].filter(Boolean).join(" · "), consentEvidence, suppressed ? 1 : 0, CALLBACK_ACTION, vnParts(now).date, actor, at, at),
    deps.db.prepare("INSERT INTO crm_inbound (id, idempotency_key, payload_hash, source, payload, opportunity_id, lead_id, suppressed, received_at) VALUES (?, ?, ?, ?, ?, NULL, ?, ?, ?)")
      .bind(inboundId, requestId, await sha256Hex(payloadText), SOURCE, payloadText, leadId, suppressed ? 1 : 0, at),
    deps.db.prepare("INSERT INTO crm_events (id, lead_id, actor_id, actor_name, kind, body, created_at) VALUES (?, ?, ?, ?, 'lead_inbound', ?, ?)")
      .bind(newId("evt"), leadId, actor, "FDE call request", JSON.stringify({ inbound_id: inboundId, locale: input.locale, context, suppressed, schedule: "callback", service: input.service, task: chosenTask(input).slice(0, 220), headcount, budget, email_kind: kind, ...(verification ? { turnstile: verification } : {}) }), at),
    deps.db.prepare("INSERT INTO fde_call_requests (id, lead_id, locale, email_norm, phone_norm, ip_hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)")
      .bind(requestId, leadId, input.locale, emailNorm, phoneE164, ipHash, at),
  ]);
  return { ok: true, requestId, leadId };
}

export interface ReviewActor { id: string; name: string }
export interface LeadBooking extends ManagedBooking { review_state: "pending" | "approved" | "rejected" | "expired"; reviewed_by: string | null; reviewed_at: string | null; invite_state: string; headcount: string; budget: string; created_at: string }

/** The FDE booking behind a lead (the caller has already checked access to the lead). */
export async function bookingForLead(db: D1Database, leadId: string): Promise<LeadBooking | null> {
  return db.prepare(`SELECT id, lead_id, starts_at, ends_at, locale, name, email, company, status, sequence, review_state, reviewed_by, reviewed_at, invite_state, headcount, budget, created_at
    FROM fde_bookings WHERE lead_id = ? ORDER BY created_at DESC LIMIT 1`).bind(leadId).first<LeadBooking>();
}

export type ReviewResult = { ok: true; invite?: "sent" | "failed"; token?: string } | { ok: false; reason: "not_found" | "not_pending" | "past" };

/**
 * Approves a booking waiting for review: issues a new private manage link,
 * then sends the calendar invitation. Only for Sales Managers and Admins (the
 * caller checks); the same booking cannot be approved twice.
 */
export async function approveBooking(deps: Pick<BookDeps, "db" | "email" | "meetingUrl" | "now">, actor: ReviewActor, bookingId: string): Promise<ReviewResult> {
  const now = deps.now ?? new Date();
  const booking = await deps.db.prepare("SELECT id, lead_id, starts_at, ends_at, locale, name, email, company, status, sequence, review_state FROM fde_bookings WHERE id = ?").bind(bookingId)
    .first<ManagedBooking & { review_state: string }>();
  if (!booking) return { ok: false, reason: "not_found" };
  if (booking.status !== "confirmed" || booking.review_state !== "pending") return { ok: false, reason: "not_pending" };
  if (new Date(booking.starts_at).getTime() <= now.getTime()) return { ok: false, reason: "past" };
  const at = now.toISOString();
  const token = newToken();
  const date = vnParts(new Date(booking.starts_at)).date;
  const vn = formatSlot(booking.starts_at, "vi");
  const done = "EXISTS (SELECT 1 FROM fde_bookings WHERE id = ? AND review_state = 'approved' AND reviewed_at = ?)";
  const results = await deps.db.batch([
    deps.db.prepare(`UPDATE fde_bookings SET review_state = 'approved', reviewed_by = ?, reviewed_at = ?, manage_token_hash = ?, invite_state = 'pending',
        reminder_day_state = CASE WHEN reminder_day_state = 'pending' AND starts_at < ? THEN 'skipped' ELSE reminder_day_state END, updated_at = ?
      WHERE id = ? AND status = 'confirmed' AND review_state = 'pending' AND starts_at > ?`)
      .bind(actor.id, at, await sha256Hex(token), new Date(now.getTime() + 26 * 3_600_000).toISOString(), at, bookingId, at),
    deps.db.prepare(`INSERT INTO crm_events (id, lead_id, actor_id, actor_name, kind, body, created_at) SELECT ?, ?, ?, ?, 'fde_approved', ?, ? WHERE ${done}`)
      .bind(newId("evt"), booking.lead_id, actor.id, actor.name, JSON.stringify({ booking_id: bookingId, meeting_at: booking.starts_at }), at, bookingId, at),
    deps.db.prepare(`UPDATE crm_lead_records SET next_action = ?, next_action_due = ?, version = version + 1, updated_at = ? WHERE id = ? AND state = 'open' AND ${OWNED_NEXT_ACTION} AND ${done}`)
      .bind(`${NEXT_ACTION_PREFIX} ${vn.range} (GMT+7) ngày ${ddmm(date)}: đã duyệt, đã gửi lời mời cho khách`, date, at, booking.lead_id, bookingId, at),
  ]);
  if (!results[0]?.meta?.changes) return { ok: false, reason: "not_pending" };
  const invite = await sendInvite(deps, booking, token, now).catch(() => "failed" as const);
  return { ok: true, invite, token };
}

/** Rejects a booking waiting for review: frees the slot. Nothing is emailed; the team follows up itself if it wants to. */
export async function rejectBooking(deps: Pick<BookDeps, "db" | "now">, actor: ReviewActor, bookingId: string): Promise<ReviewResult> {
  const now = deps.now ?? new Date();
  const booking = await deps.db.prepare("SELECT lead_id, starts_at, status, review_state FROM fde_bookings WHERE id = ?").bind(bookingId).first<{ lead_id: string; starts_at: string; status: string; review_state: string }>();
  if (!booking) return { ok: false, reason: "not_found" };
  if (booking.status !== "confirmed" || booking.review_state !== "pending") return { ok: false, reason: "not_pending" };
  const at = now.toISOString();
  const vn = formatSlot(booking.starts_at, "vi");
  const done = "EXISTS (SELECT 1 FROM fde_bookings WHERE id = ? AND review_state = 'rejected' AND reviewed_at = ?)";
  const results = await deps.db.batch([
    deps.db.prepare("UPDATE fde_bookings SET status = 'cancelled', review_state = 'rejected', reviewed_by = ?, reviewed_at = ?, cancelled_at = ?, updated_at = ? WHERE id = ? AND status = 'confirmed' AND review_state = 'pending'")
      .bind(actor.id, at, at, at, bookingId),
    deps.db.prepare(`INSERT INTO crm_events (id, lead_id, actor_id, actor_name, kind, body, created_at) SELECT ?, ?, ?, ?, 'fde_rejected', ?, ? WHERE ${done}`)
      .bind(newId("evt"), booking.lead_id, actor.id, actor.name, JSON.stringify({ booking_id: bookingId, meeting_at: booking.starts_at }), at, bookingId, at),
    deps.db.prepare(`UPDATE crm_lead_records SET next_action = ?, version = version + 1, updated_at = ? WHERE id = ? AND state = 'open' AND ${OWNED_NEXT_ACTION} AND ${done}`)
      .bind(`Đã từ chối lịch FDE ${vn.range} ngày ${ddmm(vnParts(new Date(booking.starts_at)).date)} (khách chưa nhận email nào): liên hệ khách nếu cần`, at, booking.lead_id, bookingId, at),
  ]);
  return results[0]?.meta?.changes ? { ok: true } : { ok: false, reason: "not_pending" };
}

/** Sends (or re-sends) the invitation of an approved booking and records the outcome. The manage token exists only at approval time. */
export async function sendInvite(deps: Pick<BookDeps, "db" | "email" | "meetingUrl">, booking: BookingMail, token: string | null, now = new Date()): Promise<"sent" | "failed"> {
  const claimed = await deps.db.prepare("UPDATE fde_bookings SET invite_state = 'sending', invite_attempts = invite_attempts + 1, updated_at = ? WHERE id = ? AND status = 'confirmed' AND review_state = 'approved' AND invite_state IN ('pending', 'failed')")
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
    deps.db.prepare(`UPDATE crm_lead_records SET next_action = ?, version = version + 1, updated_at = ? WHERE id = ? AND state = 'open' AND ${OWNED_NEXT_ACTION} AND EXISTS (SELECT 1 FROM fde_bookings WHERE id = ? AND status = 'cancelled' AND cancelled_at = ?)`)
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
