// Booking a 30-minute FDE triage call from runlumi.app/fde.
//
// One submission, one D1 transaction: an unassigned CRM lead (source
// inbound_web, playbook lumi-solution), the website-enquiry row, the
// `lead_inbound` event that announces it in the team's Lark group, and the
// booking that holds the slot. The slot index makes a double booking
// impossible. The invitation email is sent after the commit; if it fails, the
// booking stands and the ten-minute cron retries it.
import { newId, normalizePhone } from "../crm/core";
import { currentLeadProcess } from "../crm/leads";
import { phoneSuppressed } from "../crm/records";
import { type BookingMail, composeMail, deliver, manageUrl, meetingLink } from "./mail";
import { type Slot, candidateSlots, formatSlot, offeredSlot, vnInstant, vnParts } from "./slots";

export const CONSENT_VERSION = "fde-2026-11-30";
export const SOURCE = "runlumi.app/fde";
export const VOLUMES = ["lt100", "100_1000", "1000_10000", "gt10000", "unsure"] as const;
export type Volume = (typeof VOLUMES)[number];
/** Per IP per day, and confirmed future bookings per email address. */
export const MAX_PER_IP_PER_DAY = 5;
export const MAX_ACTIVE_PER_EMAIL = 2;
/** Site-wide bookings per hour: a flood from rotating addresses stops here. */
export const MAX_PER_HOUR = 8;

/** The rate-limit key for an address: IPv4 as is, IPv6 by its /64 network. */
export function ipKey(ip: string): string {
  if (!ip.includes(":")) return ip.trim();
  const groups = ip.split("::")[0].split(":").concat(["0", "0", "0", "0"]).slice(0, 4);
  return `${groups.join(":")}::/64`;
}

export interface BookingInput {
  name: string; email: string; company: string; role: string; phone: string;
  workflow: string; volume: Volume | ""; systems: string; locale: "en" | "vi"; slot: string;
}
export type FieldErrors = Partial<Record<keyof BookingInput | "consent" | "form", string>>;
export type Parsed = { ok: true; input: BookingInput } | { ok: false; errors: FieldErrors; values: Partial<BookingInput> };

/** ASCII addresses only: they are written into calendar and mail headers. */
const emailPattern = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@[A-Za-z0-9-]{1,63}(?:\.[A-Za-z0-9-]{1,63})+$/;
const clean = (value: FormDataEntryValue | null, max: number) => typeof value === "string" ? value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").replace(/[ \t]+/g, " ").trim().slice(0, max) : "";
const oneLine = (value: string) => value.replace(/\s+/g, " ").trim();

/** Reads and validates the form. A slot comes as `slot` (UTC ISO, from the picker) or `date` + `time` (no-JS). */
export function parseBooking(form: FormData): Parsed {
  const values: Partial<BookingInput> = {
    name: oneLine(clean(form.get("name"), 80)), email: clean(form.get("email"), 254).toLowerCase(), company: oneLine(clean(form.get("company"), 160)),
    role: oneLine(clean(form.get("role"), 80)), phone: clean(form.get("phone"), 40), workflow: clean(form.get("workflow"), 1000),
    systems: oneLine(clean(form.get("systems"), 300)), locale: form.get("locale") === "vi" ? "vi" : "en",
  };
  const volume = clean(form.get("volume"), 20);
  values.volume = (VOLUMES as readonly string[]).includes(volume) ? volume as Volume : "";
  const slot = clean(form.get("slot"), 40);
  const date = clean(form.get("date"), 10);
  const time = clean(form.get("time"), 5);
  values.slot = slot || (date && time ? vnInstant(date, time)?.toISOString() ?? "" : "");
  const errors: FieldErrors = {};
  if (clean(form.get("website"), 200)) errors.form = "spam";
  if (!values.name) errors.name = "required";
  if (!values.company) errors.company = "required";
  if (!values.email) errors.email = "required";
  else if (!emailPattern.test(values.email)) errors.email = "invalid";
  const digits = values.phone!.replace(/\D/g, "");
  if (values.phone && (!/^[+\d\s().-]+$/.test(values.phone) || digits.length < 8 || digits.length > 15)) errors.phone = "invalid";
  if (values.workflow!.length < 10) errors.workflow = values.workflow ? "short" : "required";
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

const volumeLabel: Record<Volume, string> = { lt100: "< 100 / tháng", "100_1000": "100–1.000 / tháng", "1000_10000": "1.000–10.000 / tháng", gt10000: "> 10.000 / tháng", unsure: "Chưa rõ" };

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
    const recent = await deps.db.prepare("SELECT COUNT(*) AS count FROM fde_bookings WHERE ip_hash = ?").bind(ipHash).first<{ count: number }>();
    if ((recent?.count ?? 0) >= MAX_PER_IP_PER_DAY) return { ok: false, status: 429, errors: { form: "rate_limited" } };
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
  const active = await deps.db.prepare("SELECT COUNT(*) AS count FROM fde_bookings WHERE email_norm = ? AND status = 'confirmed' AND starts_at >= ?").bind(emailNorm, now.toISOString()).first<{ count: number }>();
  if ((active?.count ?? 0) >= MAX_ACTIVE_PER_EMAIL) return { ok: false, status: 409, errors: { form: "too_many" } };

  const process = await currentLeadProcess(deps.db);
  const phoneNorm = input.phone ? normalizePhone(input.phone) : "";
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
  const need = [
    `Việc lặp lại: ${input.workflow}`,
    input.volume ? `Khối lượng: ${volumeLabel[input.volume]}` : "",
    input.systems ? `Hệ thống đang dùng: ${input.systems}` : "",
  ].filter(Boolean).join("\n");
  const context = { page_slug: "fde", source: input.locale === "vi" ? "/vi/fde" : "/fde", cta_intent: "fde-triage", offer_interest: "lumi-solution" };
  const payload = { name: input.name, business: input.company, phone: input.phone, email: input.email, note: input.workflow, role: input.role, volume: input.volume, systems: input.systems, locale: input.locale, consent: true, consent_text_version: CONSENT_VERSION, context, meeting_at: slot.start };
  const payloadText = JSON.stringify(payload);
  // Booked less than a day ahead: the day-before reminder would arrive after the booking email.
  const dayState = new Date(slot.start).getTime() - now.getTime() < 26 * 3_600_000 ? "skipped" : "pending";
  const statements = [
    deps.db.prepare(`INSERT INTO crm_lead_records (id, state, status_id, process_id, name, job_title, company, phone, phone_norm, email, need, playbook_key, source_channel, source_detail, owner_id, consent_status, consent_evidence, suppressed, next_action, next_action_due, created_by, created_at, updated_at)
      VALUES (?, 'open', ?, ?, ?, ?, ?, ?, ?, ?, ?, 'lumi-solution', 'inbound_web', ?, NULL, 'granted', ?, ?, ?, ?, ?, ?, ?)`)
      .bind(leadId, process.def.statuses[0].id, process.id, input.name, input.role, input.company, input.phone, phoneNorm, input.email, need,
        `${context.source} · FDE triage call ${vn.time} ${slot.date}`, consentEvidence, suppressed ? 1 : 0,
        `FDE triage call ${vn.range} (GMT+7), booked online`, slot.date, actor, at, at),
    deps.db.prepare("INSERT INTO crm_inbound (id, idempotency_key, payload_hash, source, payload, opportunity_id, lead_id, suppressed, received_at) VALUES (?, ?, ?, ?, ?, NULL, ?, ?, ?)")
      .bind(inboundId, bookingId, await sha256Hex(payloadText), SOURCE, payloadText, leadId, suppressed ? 1 : 0, at),
    deps.db.prepare("INSERT INTO crm_events (id, lead_id, actor_id, actor_name, kind, body, created_at) VALUES (?, ?, ?, ?, 'lead_inbound', ?, ?)")
      .bind(newId("evt"), leadId, actor, "FDE booking", JSON.stringify({ inbound_id: inboundId, locale: input.locale, context, suppressed, meeting_at: slot.start }), at),
    deps.db.prepare(`INSERT INTO fde_bookings (id, lead_id, manage_token_hash, starts_at, ends_at, locale, name, email, email_norm, company, reminder_day_state, ip_hash, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(bookingId, leadId, tokenHash, slot.start, slot.end, input.locale, input.name, input.email, emailNorm, input.company, dayState, ipHash, at, at),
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
  const invite = await sendInvite(deps, { id: bookingId, name: input.name, email: input.email, company: input.company, locale: input.locale, starts_at: slot.start, ends_at: slot.end, sequence: 0 }, token, now).catch(() => "failed" as const);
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
    deps.db.prepare("UPDATE crm_lead_records SET next_action = ?, version = version + 1, updated_at = ? WHERE id = ? AND state = 'open' AND next_action LIKE 'FDE triage call%' AND EXISTS (SELECT 1 FROM fde_bookings WHERE id = ? AND status = 'cancelled' AND cancelled_at = ?)")
      .bind("FDE triage call cancelled by the client: follow up or wait for a new booking", at, booking.lead_id, booking.id, at),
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
