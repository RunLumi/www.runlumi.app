import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { CLOSED_EVERY_YEAR, HORIZON_DAYS, MAX_PER_DAY, SLOT_TIMES, candidateSlots, formatSlot, offeredSlot, vnInstant, vnParts } from "../src/lib/fde/slots.ts";
import { buildIcs, foldLine, icsText } from "../src/lib/fde/ics.ts";
import { composeMail, deliver, greetingName, meetingLink } from "../src/lib/fde/mail.ts";
import { CALLBACK_ACTION, MAX_PER_HOUR, MAX_PER_IP_PER_DAY, MAX_PER_IP_PER_HOUR, approveBooking, availableSlots, book, bookingByToken, bookingForLead, cancelBooking, ipKey, parseBooking, rejectBooking, requestCall, sendInvite } from "../src/lib/fde/booking.ts";
import { FDE_FUNNEL_EVENTS, errorFieldsParam, reportFdeFunnel } from "../src/lib/fde/analytics.ts";
import { containsUrl, emailKind, vnPhoneE164 } from "../src/lib/fde/qualify.ts";
import { FDE_OFFER_KEY, fdeOffer, fdePlaybook } from "../src/lib/crm/fde-product.ts";
import { validatePlaybook } from "../src/lib/crm/playbook.ts";
import { seedOffers } from "../src/lib/crm/seed.ts";
import { readFileSync } from "node:fs";
import { runFdeSweep } from "../src/lib/fde/reminders.ts";
import { ANNOUNCED_KINDS, eventCard } from "../src/lib/crm/lark/cards.ts";
import { listLeads, readLeadFilters } from "../src/lib/crm/leads.ts";
import { readFilters } from "../src/lib/crm/records.ts";
import { OPPORTUNITY_IS_FDE, leadProject, opportunityProject, projectSql } from "../src/lib/crm/projects.ts";
import { fdeClients } from "../src/data/fde-clients.ts";
import { sqliteD1 } from "./support/d1-sqlite.ts";

// Monday 1 December 2026, 08:00 Vietnam time.
const NOW = new Date("2026-12-01T01:00:00.000Z");

type Sent = { to: { email: string }; subject: string; text: string; attachments?: { type: string; content: string; filename: string }[] };
function mailbox(fail?: (n: number) => Error | null) {
  const sent: Sent[] = [];
  return { sent, binding: { async send(message: unknown) { const error = fail?.(sent.length); if (error) throw error; sent.push(message as Sent); return { messageId: `m${sent.length}` }; } } };
}
const coded = (code: string) => Object.assign(new Error(code), { code });
const decode = (base64: string) => new TextDecoder().decode(Uint8Array.from(atob(base64), (char) => char.charCodeAt(0)));

function form(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}
const TASK = "Mỗi tháng khoảng 300 email hỏi giá; nhân viên đối chiếu Excel và ERP rồi gõ lại báo giá.";
const valid = (slot: string, extra: Record<string, string> = {}) => form({ service: "reconcile", email: "Lan@Example.test", company: "Công ty TNHH Toàn Tâm", phone: "0912 345 678", task: TASK, headcount: "6-20", budget: "20-50", locale: "vi", consent: "yes", slot, ...extra });
/** A different person: their own email and phone. */
const someone = (n: number) => ({ email: `p${n}@example.test`, phone: `0900 000 ${String(n).padStart(3, "0")}` });

// ---------------------------------------------------------------- slots

test("slots: weekdays only, Vietnam hours, from the next working day for 14 days, no fixed holidays", () => {
  const slots = candidateSlots(NOW);
  assert.ok(slots.length > 0);
  for (const slot of slots) {
    const parts = vnParts(new Date(slot.start));
    assert.ok(parts.weekday >= 1 && parts.weekday <= 5, `${slot.date} is a weekday`);
    assert.ok((SLOT_TIMES as readonly string[]).includes(parts.time));
    assert.notEqual(slot.date, "2026-12-01", "never today");
    assert.ok(slot.date <= "2026-12-15", `within ${HORIZON_DAYS} days`);
    assert.ok(!(CLOSED_EVERY_YEAR as readonly string[]).includes(slot.date.slice(5)));
    assert.equal(new Date(slot.end).getTime() - new Date(slot.start).getTime(), 30 * 60_000);
  }
  assert.equal(slots[0].date, "2026-12-02", "starts on the next working day");
  assert.equal(candidateSlots(new Date("2026-12-04T09:00:00Z"))[0].date, "2026-12-07", "after a Friday, Monday comes next");
  assert.ok(!candidateSlots(new Date("2026-12-30T01:00:00Z")).some((slot) => slot.date === "2027-01-01"));
});

test("slots: a full day is not offered, and only offered starts are accepted", () => {
  const full = new Map([["2026-12-02", MAX_PER_DAY]]);
  assert.ok(!candidateSlots(NOW, full).some((slot) => slot.date === "2026-12-02"));
  assert.ok(offeredSlot("2026-12-02T02:00:00.000Z", NOW), "09:00 Vietnam time");
  assert.equal(offeredSlot("2026-12-02T02:15:00.000Z", NOW), null, "not on the grid");
  assert.equal(offeredSlot("2026-12-05T02:00:00.000Z", NOW), null, "Saturday");
  assert.equal(offeredSlot("not a date", NOW), null);
  assert.equal(vnInstant("2026-02-31", "09:00"), null);
  assert.equal(vnInstant("2026-12-02", "09:00")?.toISOString(), "2026-12-02T02:00:00.000Z");
  assert.equal(formatSlot("2026-12-02T02:00:00.000Z", "en").range, "09:00–09:30");
});

// ---------------------------------------------------------------- calendar and email

test("ics: escaped text, folded lines under 75 octets, CRLF, cancel status", () => {
  assert.equal(icsText("a,b;c\\d\ne"), "a\\,b\\;c\\\\d\\ne");
  const long = `DESCRIPTION:${"Việc lặp lại mỗi ngày, ".repeat(10)}`;
  for (const line of foldLine(long).split("\r\n")) assert.ok(new TextEncoder().encode(line).length <= 75);
  const event = { uid: "fde_1@runlumi.app", sequence: 1, start: "2026-12-02T02:00:00.000Z", end: "2026-12-02T02:30:00.000Z", summary: "S", description: "D", location: "Online", url: "https://runlumi.app/fde", attendee: { name: 'Bad"Name;x', email: "a@b.test" } };
  const request = buildIcs("REQUEST", event, NOW);
  assert.match(request, /\r\nMETHOD:REQUEST\r\n/);
  assert.match(request, /DTSTART:20261202T020000Z/);
  assert.match(request, /ATTENDEE;CN="Bad Name x";/);
  assert.match(buildIcs("CANCEL", event, NOW), /STATUS:CANCELLED/);
});

test("email: greeting drops links, meeting link must be https, errors say whether to retry", async () => {
  assert.equal(greetingName("Lan https://spam.example/buy now"), "Lan now");
  assert.equal(greetingName("Pay now t.me/x 0912345678"), "Pay now");
  assert.equal(greetingName("Nguyễn Thị Lan-Anh"), "Nguyễn Thị Lan-Anh");
  assert.equal(greetingName("1234"), "");
  assert.equal(meetingLink("http://meet.example/x"), null);
  assert.equal(meetingLink("https://meet.example/x"), "https://meet.example/x");
  const booking = { id: "fde_1", name: "Lan", email: "lan@example.test", company: "Gara", locale: "en" as const, starts_at: "2026-12-02T02:00:00.000Z", ends_at: "2026-12-02T02:30:00.000Z", sequence: 0 };
  const mail = composeMail("invite", booking, { meeting: null, manage: "https://runlumi.app/fde/booking/tok", now: NOW });
  assert.match(mail.subject, /Wednesday, 2 December 2026 at 09:00/);
  assert.match(mail.text, /https:\/\/runlumi\.app\/fde\/booking\/tok/);
  assert.equal(mail.ics?.method, "REQUEST");
  assert.deepEqual(await deliver(undefined, mail), { ok: false, reason: "email_not_configured", retry: false });
  assert.deepEqual(await deliver(mailbox(() => coded("E_RECIPIENT_SUPPRESSED")).binding, mail), { ok: false, reason: "E_RECIPIENT_SUPPRESSED", retry: false });
  assert.equal((await deliver(mailbox(() => coded("E_RATE_LIMIT_EXCEEDED")).binding, mail) as { retry: boolean }).retry, true);
  const fallback = mailbox((n) => (n === 0 && !fallbackTried++ ? coded("E_VALIDATION_ERROR") : null));
  let fallbackTried = 0;
  assert.equal((await deliver(fallback.binding, mail)).ok, true, "retries with a plain text/calendar type");
  assert.equal(fallback.sent[0].attachments?.[0].type, "text/calendar");
});

// ---------------------------------------------------------------- form

test("form: short form (2026-12-07) requires service, Vietnamese phone, company and consent; optional answers are still checked; a legacy date + time is still read", () => {
  const bad = parseBooking(form({ email: "not-an-email", task: "short", phone: "12" }));
  assert.equal(bad.ok, false);
  if (!bad.ok) {
    assert.deepEqual({ ...bad.errors }, { service: "required", phone: "invalid", company: "required", email: "invalid", consent: "required" });
  }
  const minimal = parseBooking(form({ service: "quote", phone: "0912 345 678", company: "Công ty TNHH Toàn Tâm", locale: "vi", consent: "yes" }));
  assert.ok(minimal.ok && minimal.input.service === "quote" && minimal.input.email === "" && minimal.input.task === "" && minimal.input.headcount === "", "email, note, headcount and budget are optional");
  assert.equal(parseBooking(form({ service: "seo", phone: "0912 345 678", company: "Toàn Tâm", consent: "yes" })).ok, false, "only the listed services");
  const ok = parseBooking(valid("2026-12-02T02:00:00.000Z"));
  assert.ok(ok.ok && ok.input.headcount === "6-20" && ok.input.budget === "20-50");
  const noTime = parseBooking(valid(""));
  assert.ok(noTime.ok && noTime.input.slot === "", "the form no longer asks for a time");
  assert.equal(parseBooking(valid("", { email: "lan@exämple.test" })).ok, false);
  const errorsOf = (extra: Record<string, string>) => { const parsed = parseBooking(valid("2026-12-02T02:00:00.000Z", extra)); return parsed.ok ? {} : { ...parsed.errors }; };
  assert.deepEqual(errorsOf({ task: `${TASK} Xem https://example.test/a` }), { task: "url" });
  assert.deepEqual(errorsOf({ task: `${TASK} Xem www.example.test` }), { task: "url" });
  assert.deepEqual(errorsOf({ company: "abc.xyz/landing" }), { company: "url" });
  assert.deepEqual(errorsOf({ company: "A" }), { company: "company_short" });
  assert.deepEqual(errorsOf({ task: "x".repeat(801) }), { task: "long" });
  assert.deepEqual(errorsOf({ task: "ERP" }), {}, "the note has no minimum length any more");
  assert.deepEqual(errorsOf({ phone: "" }), { phone: "required" });
  const odd = parseBooking(valid("", { budget: "999" }));
  assert.ok(odd.ok && odd.input.budget === "", "an unlisted budget is dropped, not stored");
  assert.deepEqual(errorsOf({ task: `${TASK} Dịch vụ SEO backlink giá rẻ` }), { form: "rate_limited" }, "spam topics get the generic message");
  const noJs = parseBooking(valid("", { date: "2026-12-02", time: "09:00" }));
  assert.ok(noJs.ok && noJs.input.slot === "2026-12-02T02:00:00.000Z");
  const spam = parseBooking(valid("2026-12-02T02:00:00.000Z", { website: "http://x" }));
  assert.ok(!spam.ok && spam.errors.form === "spam");
});

test("qualify: E.164 phones, links, company vs free email", () => {
  assert.equal(vnPhoneE164("0912 345 678"), "+84912345678");
  assert.equal(vnPhoneE164("+84 912.345.678"), "+84912345678");
  assert.equal(vnPhoneE164("(091) 234-5678"), "+84912345678");
  assert.equal(vnPhoneE164("912345678"), null, "needs 0 or +84");
  assert.equal(vnPhoneE164("09123456789"), null, "11 digits");
  assert.equal(vnPhoneE164("+1 415 555 0100"), null);
  assert.ok(!containsUrl("Công ty TNHH ABC.VN"), "a dotted company name without a path is not a link");
  assert.ok(containsUrl("http://x.test"));
  assert.equal(emailKind("lan@gmail.com"), "free");
  assert.equal(emailKind("lan@congty.vn"), "company");
});

test("CRM product line: the lumi-fde playbook and offer are valid and installed by migration 0061", () => {
  const offers = new Set([...seedOffers.map((offer) => offer.key), FDE_OFFER_KEY]);
  assert.deepEqual(validatePlaybook(fdePlaybook.def, offers), []);
  assert.equal(fdeOffer.list_price_vnd, null, "no public or list price");
  const sql = readFileSync(new URL("../migrations/0061_crm_lumi_fde.sql", import.meta.url), "utf8");
  assert.ok(sql.includes(JSON.stringify(fdePlaybook.def).replaceAll("'", "''")), "playbook seed is in sync with src/lib/crm/fde-product.ts");
  assert.ok(sql.includes(`'${fdeOffer.scope_en.replaceAll("'", "''")}'`), "offer seed is in sync");
  const db = sqliteD1("jobs");
  const row = db.raw.prepare("SELECT kind, active, definition FROM crm_playbooks WHERE id = 'lumi-fde@1'").get() as { kind: string; active: number; definition: string };
  assert.deepEqual({ kind: row.kind, active: row.active }, { kind: "solution", active: 1 });
  assert.deepEqual(JSON.parse(row.definition), fdePlaybook.def);
  assert.ok(db.raw.prepare("SELECT 1 FROM crm_offers WHERE id = 'lumi-fde@1' AND list_price_vnd IS NULL").get());
});

// ---------------------------------------------------------------- booking, cancel, reminders

const MANAGER = { id: "u_mgr", name: "Quản lý" };

/** Books a slot and, unless told not to, approves it in the CRM (which sends the invitation). */
async function booked(db = sqliteD1("jobs"), box = mailbox(), slot = "2026-12-02T02:00:00.000Z", approve = true) {
  const parsed = parseBooking(valid(slot));
  assert.ok(parsed.ok);
  const deps = { db, email: box.binding, meetingUrl: "https://meet.example/lumi", ip: "203.0.113.9", now: NOW };
  const made = await book(deps, parsed.input);
  if (!made.ok || !approve) return { db, box, result: { ...made, token: "", invite: undefined } as never as { ok: boolean; token: string; invite?: string; bookingId: string } };
  const approved = await approveBooking(deps, MANAGER, made.bookingId);
  assert.ok(approved.ok);
  return { db, box, result: { ...made, token: approved.ok ? approved.token ?? "" : "", invite: approved.ok ? approved.invite : undefined } };
}

test("booking: one transaction creates the lead, enquiry, Lark event and booking; approval emails the invitation", async () => {
  const { db, box, result } = await booked();
  assert.ok(result.ok);
  if (!result.ok) return;
  assert.equal(result.invite, "sent");
  const lead = db.raw.prepare("SELECT * FROM crm_lead_records").get() as Record<string, unknown>;
  assert.equal(lead.company, "Công ty TNHH Toàn Tâm");
  assert.equal(lead.playbook_key, "lumi-fde", "the FDE product line");
  assert.equal(lead.phone, "+84912345678");
  assert.equal(lead.phone_norm, "0912345678", "CRM do-not-contact matching uses the national form");
  assert.equal(lead.source_channel, "inbound_web");
  assert.equal(lead.owner_id, null, "unassigned: the team assigns it");
  assert.equal(lead.next_action_due, "2026-12-02");
  assert.equal(lead.next_action, "Buổi trao đổi FDE 09:00–09:30 (GMT+7) ngày 02/12: đã duyệt, đã gửi lời mời cho khách");
  assert.match(String(lead.need), /300 email hỏi giá/);
  assert.match(String(lead.need), /Số nhân viên dự kiến dùng AI: 6–20/);
  assert.match(String(lead.need), /Ngân sách AI mỗi tháng \(khách ước tính, không ràng buộc\): 20–50 triệu/);
  const inbound = db.raw.prepare("SELECT source, lead_id FROM crm_inbound").get() as Record<string, unknown>;
  assert.deepEqual({ ...inbound }, { source: "runlumi.app/fde", lead_id: lead.id });
  const event = db.raw.prepare("SELECT kind, body FROM crm_events WHERE lead_id = ?").get(lead.id as string) as { kind: string; body: string };
  assert.equal(event.kind, "lead_inbound");
  assert.deepEqual((({ meeting_at, headcount, budget, email_kind }) => ({ meeting_at, headcount, budget, email_kind }))(JSON.parse(event.body)), { meeting_at: "2026-12-02T02:00:00.000Z", headcount: "6-20", budget: "20-50", email_kind: "company" });
  assert.equal(JSON.parse(event.body).review, "pending");
  const row = db.raw.prepare("SELECT email_norm, phone_norm, headcount, budget, invite_state, invite_message_id, manage_token_hash, ip_hash FROM fde_bookings").get() as Record<string, string>;
  assert.equal(row.email_norm, "lan@example.test");
  assert.deepEqual([row.phone_norm, row.headcount, row.budget], ["+84912345678", "6-20", "20-50"]);
  assert.equal(row.invite_state, "sent");
  assert.notEqual(row.manage_token_hash, result.token, "only the hash is stored");
  assert.ok(row.ip_hash && !row.ip_hash.includes("203.0.113.9"));
  assert.equal(box.sent.length, 1);
  assert.equal(box.sent[0].to.email, "lan@example.test");
  const ics = decode(box.sent[0].attachments![0].content);
  assert.match(ics, /METHOD:REQUEST/);
  assert.match(ics, /LOCATION:https:\/\/meet\.example\/lumi/);
  assert.match(box.sent[0].text, new RegExp(`/vi/fde/booking/${result.token}`));
  assert.ok(!ics.includes(result.token), "the cancel link is not in the shared calendar entry");
  assert.ok(await bookingByToken(db, result.token));
  assert.equal(await bookingByToken(db, "x".repeat(43)), null);
});

test("booking: a slot is held once; one upcoming call per email and per phone", async () => {
  const { db, box } = await booked();
  assert.ok(!(await availableSlots(db, NOW)).some((slot) => slot.start === "2026-12-02T02:00:00.000Z"), "taken slot disappears");
  const attempt = async (slot: string, extra: Record<string, string> = {}) => {
    const parsed = parseBooking(valid(slot, extra));
    assert.ok(parsed.ok);
    return book({ db, email: box.binding, now: NOW }, parsed.input);
  };
  assert.deepEqual(await attempt("2026-12-02T02:00:00.000Z"), { ok: false, status: 409, errors: { form: "already_booked_this" } });
  assert.deepEqual(await attempt("2026-12-02T02:00:00.000Z", someone(1)), { ok: false, status: 409, errors: { slot: "taken" } });
  assert.deepEqual(await attempt("2026-12-02T02:30:00.000Z"), { ok: false, status: 409, errors: { form: "too_many" } }, "same email");
  assert.deepEqual(await attempt("2026-12-02T02:30:00.000Z", { email: "other@example.test" }), { ok: false, status: 409, errors: { form: "too_many" } }, "same phone");
  assert.deepEqual(await attempt("2026-12-02T02:30:00.000Z", { email: "other@example.test", phone: "+84 912 345 679" }).then((result) => result.ok), true);
});

test("booking: per connection, 3 an hour and 10 a Vietnam day", async () => {
  const db = sqliteD1("jobs");
  const box = mailbox();
  let n = 0;
  const attempt = async (at: Date) => {
    n += 1;
    const parsed = parseBooking(valid((await availableSlots(db, at))[0].start, someone(n)));
    assert.ok(parsed.ok);
    return book({ db, email: box.binding, ip: "198.51.100.7", now: at }, parsed.input);
  };
  const hour = (k: number) => new Date(NOW.getTime() + k * 61 * 60_000);
  for (let i = 0; i < MAX_PER_IP_PER_HOUR; i += 1) assert.ok((await attempt(hour(0))).ok);
  assert.deepEqual(await attempt(hour(0)), { ok: false, status: 429, errors: { form: "rate_limited" } }, "the fourth in an hour");
  let made = MAX_PER_IP_PER_HOUR;
  for (let k = 1; made < MAX_PER_IP_PER_DAY; k += 1) {
    for (let i = 0; i < MAX_PER_IP_PER_HOUR && made < MAX_PER_IP_PER_DAY; i += 1, made += 1) assert.ok((await attempt(hour(k))).ok);
  }
  assert.deepEqual(await attempt(hour(5)), { ok: false, status: 429, errors: { form: "rate_limited" } }, "the eleventh in a day");
  const otherConnection = parseBooking(valid((await availableSlots(db, hour(5)))[0].start, someone(99)));
  assert.ok(otherConnection.ok && (await book({ db, email: box.binding, ip: "203.0.113.50", now: hour(5) }, otherConnection.input)).ok);
});

test("rate limit key: IPv6 by /64 network", () => {
  assert.equal(ipKey("2001:db8:1:2:aaaa::1"), "2001:db8:1:2::/64");
  assert.equal(ipKey("2001:db8:1:2:bbbb:cccc:dddd:eeee"), "2001:db8:1:2::/64");
  assert.equal(ipKey("203.0.113.9"), "203.0.113.9");
});

test("booking: an invitation interrupted before sending is picked up by the sweep", async () => {
  const { db, box, result } = await booked();
  assert.ok(result.ok);
  db.raw.exec("UPDATE fde_bookings SET invite_state = 'pending', invite_attempts = 0");
  const outcome = await runFdeSweep({ db, email: box.binding, now: new Date(NOW.getTime() + 10 * 60_000) });
  assert.equal(outcome.invites, 1);
  assert.equal(box.sent.length, 2);
});

test("booking: a failed invitation keeps the booking and is retried by the sweep", async () => {
  const box = mailbox((n) => (n === 0 && !tried++ ? coded("E_RATE_LIMIT_EXCEEDED") : null));
  let tried = 0;
  const { db, result } = await booked(sqliteD1("jobs"), box);
  assert.ok(result.ok && result.invite === "failed");
  assert.equal((db.raw.prepare("SELECT invite_state, invite_error FROM fde_bookings").get() as { invite_state: string }).invite_state, "failed");
  const outcome = await runFdeSweep({ db, email: box.binding, now: new Date(NOW.getTime() + 600_000) });
  assert.equal(outcome.invites, 1);
  assert.equal(box.sent.length, 1);
  assert.equal((db.raw.prepare("SELECT invite_state FROM fde_bookings").get() as { invite_state: string }).invite_state, "sent");
});

test("cancel: frees the slot, notes the lead for the team and sends a calendar cancellation", async () => {
  const { db, box, result } = await booked();
  assert.ok(result.ok);
  if (!result.ok) return;
  assert.deepEqual(await cancelBooking({ db, email: box.binding, now: NOW }, result.token), { ok: true, notice: "sent" });
  assert.deepEqual(await cancelBooking({ db, email: box.binding, now: NOW }, result.token), { ok: false, reason: "already_cancelled" });
  assert.deepEqual(await cancelBooking({ db, now: NOW }, "y".repeat(43)), { ok: false, reason: "not_found" });
  const cancel = box.sent[1];
  assert.match(decode(cancel.attachments![0].content), /METHOD:CANCEL[\s\S]*SEQUENCE:1/);
  const note = db.raw.prepare("SELECT body FROM crm_events WHERE kind = 'lead_note'").get() as { body: string };
  assert.match(JSON.parse(note.body).text, /hủy lịch gọi FDE/);
  assert.match(String((db.raw.prepare("SELECT next_action FROM crm_lead_records").get() as { next_action: string }).next_action), /Khách đã hủy buổi trao đổi FDE/);
  assert.ok((await availableSlots(db, NOW)).some((slot) => slot.start === "2026-12-02T02:00:00.000Z"), "slot is free again");
});

test("reminders: day-before and hour-before are each sent once; passed slots are skipped", async () => {
  const box = mailbox();
  const { db } = await booked(sqliteD1("jobs"), box, "2026-12-03T07:00:00.000Z"); // Thu 14:00 Vietnam time
  assert.equal(box.sent.length, 1);
  const at = (iso: string) => runFdeSweep({ db, email: box.binding, now: new Date(iso) });
  assert.equal((await at("2026-12-01T12:00:00.000Z")).reminders, 0, "too early");
  assert.equal((await at("2026-12-02T08:00:00.000Z")).reminders, 1, "the day before");
  assert.equal((await at("2026-12-02T08:10:00.000Z")).reminders, 0, "not twice");
  assert.match(box.sent[1].subject, /Ngày mai lúc 14:00/);
  assert.equal((await at("2026-12-03T06:00:00.000Z")).reminders, 1, "an hour before");
  assert.match(box.sent[2].subject, /Còn một giờ/);
  assert.equal((await at("2026-12-03T06:10:00.000Z")).reminders, 0);
  const late = await booked(sqliteD1("jobs"), mailbox(), "2026-12-02T02:00:00.000Z");
  assert.equal((late.db.raw.prepare("SELECT reminder_day_state FROM fde_bookings").get() as { reminder_day_state: string }).reminder_day_state, "skipped", "booked under a day ahead");
  const passed = await runFdeSweep({ db: late.db, email: late.box.binding, now: new Date("2026-12-02T03:00:00.000Z") });
  assert.equal(passed.reminders, 0);
  assert.equal((late.db.raw.prepare("SELECT reminder_hour_state FROM fde_bookings").get() as { reminder_hour_state: string }).reminder_hour_state, "skipped");
});

test("Lark: the new-lead card shows the call time and the form's labels, never the email or phone", () => {
  const card = JSON.stringify(eventCard({ kind: "lead_inbound", body: { meeting_at: "2026-12-02T02:00:00.000Z", headcount: "21-50", budget: "100-300", email_kind: "free" }, actorName: "FDE booking", createdAt: NOW.toISOString(), opportunity: null, accountId: null, accountName: null, lead: { id: "lead_1", company: "Gara", channel: "inbound_web", status: "Đã tiếp nhận", ownerName: null } } as never));
  assert.match(card, /Lịch gọi FDE \(30 phút\)/);
  assert.match(card, /09:00 02\/12/);
  assert.match(card, /Ngân sách AI\/tháng \(khách ước tính\)\\n100–300 triệu/);
  assert.match(card, /Số nhân viên dùng AI\\n21–50/);
  assert.match(card, /Loại email\\nEmail miễn phí/);
  assert.doesNotMatch(card, /@|\+84/);
});

test("clients: every name has a published source or written permission; logos exist", () => {
  assert.ok(fdeClients.length > 0);
  for (const client of fdeClients) {
    assert.ok(client.basis.ref && /^\d{4}-\d{2}-\d{2}$/.test(client.basis.checkedOn), client.name);
    if (client.logo) assert.ok(existsSync(new URL(`../public${client.logo.src}`, import.meta.url)), client.logo.src);
  }
  assert.equal(new Set(fdeClients.map((client) => client.name)).size, fdeClients.length, "no duplicates");
});

// ---------------------------------------------------------------- projects (Dự án)

test("projects: FDE bookings filter as Lumi FDE, everything else as Lumi Local; filters are views, not partitions", async () => {
  const { db } = await booked();
  const manager = { id: "u_mgr", name: "M", email: "", manager: true, configure: false, finance: false, fulfillment: false, refer: false, reportPayments: false };
  db.raw.prepare(`INSERT INTO crm_lead_records (id, state, status_id, process_id, name, company, playbook_key, source_channel, created_by, created_at, updated_at)
    VALUES ('lead_local', 'open', 'received', 'crm-lead-process@1', 'Anh Ba', 'Gara Ba', '', 'referral', 'u_mgr', ?, ?)`).run(NOW.toISOString(), NOW.toISOString());
  const companies = async (project: string) => (await listLeads(db, manager, { ...readLeadFilters(new URL(`https://x.test/crm/leads?project=${project}`)) }, 1)).rows.map((row) => row.company).sort();
  assert.deepEqual(await companies("fde"), ["Công ty TNHH Toàn Tâm"]);
  assert.deepEqual(await companies("local"), ["Gara Ba"]);
  assert.deepEqual(await companies(""), ["Công ty TNHH Toàn Tâm", "Gara Ba"]);
  assert.deepEqual(await companies("nonsense"), ["Công ty TNHH Toàn Tâm", "Gara Ba"], "an unknown project means all");
  // A lead booked before the product line existed still counts as FDE through its enquiry.
  db.raw.exec("UPDATE crm_lead_records SET playbook_key = 'lumi-solution' WHERE id != 'lead_local'");
  assert.deepEqual(await companies("fde"), ["Công ty TNHH Toàn Tâm"]);
  // The opportunity fragment runs on the real schema.
  for (const project of ["fde", "local"] as const) {
    assert.equal((db.raw.prepare(`SELECT COUNT(*) AS n FROM crm_opportunities o WHERE ${projectSql(project, OPPORTUNITY_IS_FDE)}`).get() as { n: number }).n, 0);
  }
  assert.equal(readFilters(new URL("https://x.test/crm/pipeline?project=fde")).project, "fde");
  assert.equal(readFilters(new URL("https://x.test/crm/pipeline?project=x")).project, "");
});

test("migration 0062: FDE leads on lumi-solution move to lumi-fde once, with a history event and no Lark announcement", async () => {
  const { db } = await booked(undefined, undefined, undefined, false);
  db.raw.exec("UPDATE crm_lead_records SET playbook_key = 'lumi-solution'");
  const sql = readFileSync(new URL("../migrations/0062_crm_fde_leads_playbook.sql", import.meta.url), "utf8");
  db.raw.exec(sql);
  db.raw.exec(sql);
  const lead = db.raw.prepare("SELECT id, playbook_key, version FROM crm_lead_records").get() as { id: string; playbook_key: string; version: number };
  assert.equal(lead.playbook_key, "lumi-fde");
  assert.equal(lead.version, 2, "moved once, version bumped once");
  const events = db.raw.prepare("SELECT kind, actor_id FROM crm_events WHERE lead_id = ? AND kind = 'lead_updated'").all(lead.id) as { kind: string; actor_id: string }[];
  assert.deepEqual(events.map((event) => ({ ...event })), [{ kind: "lead_updated", actor_id: "system:migration-0062" }]);
  assert.ok(!(ANNOUNCED_KINDS as readonly string[]).includes("lead_updated"));
});

test("projects: the record pages read the project of one lead or opportunity", async () => {
  const { db } = await booked();
  const lead = db.raw.prepare("SELECT id FROM crm_lead_records").get() as { id: string };
  assert.equal(await leadProject(db, lead.id), "fde");
  db.raw.exec("UPDATE crm_lead_records SET playbook_key = 'lumi-solution'");
  assert.equal(await leadProject(db, lead.id), "fde", "through its runlumi.app/fde enquiry");
  assert.equal(await leadProject(db, "lead_missing"), "local");
  assert.equal(await opportunityProject(db, "opp_missing"), "local");
});

// ---------------------------------------------------------------- review in the CRM (owner, 2026-12-02)

test("review: booking sends nothing; the slot is held; the team is told it waits for approval", async () => {
  const { db, box, result } = await booked(undefined, undefined, undefined, false);
  assert.ok(result.ok);
  assert.equal(box.sent.length, 0, "no email before approval");
  assert.ok(!(await availableSlots(db, NOW)).some((slot) => slot.start === "2026-12-02T02:00:00.000Z"), "slot held while waiting");
  const row = db.raw.prepare("SELECT review_state, invite_state, status FROM fde_bookings").get() as Record<string, string>;
  assert.deepEqual({ ...row }, { review_state: "pending", invite_state: "pending", status: "confirmed" });
  const lead = db.raw.prepare("SELECT id, next_action, next_action_due FROM crm_lead_records").get() as Record<string, string>;
  assert.match(lead.next_action, /^Duyệt lịch trao đổi FDE 09:00–09:30 \(GMT\+7\) ngày 02\/12: bấm Duyệt/);
  assert.equal(lead.next_action_due, "2026-12-01", "due today: the review is the next step");
  // An unapproved booking can never get an invitation, even from the retry path.
  assert.equal(await sendInvite({ db, email: box.binding }, { id: result.bookingId, name: "—", email: "lan@example.test", company: "x", locale: "vi", starts_at: "2026-12-02T02:00:00.000Z", ends_at: "2026-12-02T02:30:00.000Z", sequence: 0 }, null, NOW), "failed");
  const sweep = await runFdeSweep({ db, email: box.binding, now: new Date(NOW.getTime() + 20 * 60_000) });
  assert.equal(sweep.invites + sweep.reminders, 0);
  assert.equal(box.sent.length, 0, "the sweep sends nothing for an unapproved booking");
  const card = JSON.stringify(eventCard({ kind: "lead_inbound", body: { meeting_at: "2026-12-02T02:00:00.000Z", review: "pending" }, actorName: "FDE booking", createdAt: NOW.toISOString(), opportunity: null, accountId: null, accountName: null, lead: { id: lead.id, company: "Toàn Tâm", channel: "inbound_web", status: "Đã tiếp nhận", ownerName: null } } as never));
  assert.match(card, /Chờ duyệt trong CRM, khách chưa nhận email/);
  assert.equal((await bookingForLead(db, lead.id))?.review_state, "pending");
});

test("review: approval sends the invitation with a fresh manage link, once", async () => {
  const { db, box, result } = await booked(undefined, undefined, undefined, false);
  assert.ok(result.ok);
  const deps = { db, email: box.binding, meetingUrl: "https://meet.example/lumi", now: NOW };
  const approved = await approveBooking(deps, MANAGER, result.bookingId);
  assert.ok(approved.ok && approved.invite === "sent" && approved.token);
  assert.deepEqual(await approveBooking(deps, MANAGER, result.bookingId), { ok: false, reason: "not_pending" });
  assert.deepEqual(await rejectBooking(deps, MANAGER, result.bookingId), { ok: false, reason: "not_pending" }, "an approved call is not rejected here");
  assert.equal(box.sent.length, 1);
  assert.match(box.sent[0].subject, /Đã xác nhận/);
  assert.match(box.sent[0].text, new RegExp(`/vi/fde/booking/${approved.ok ? approved.token : "x"}`));
  assert.ok(await bookingByToken(db, approved.ok ? approved.token! : ""), "the emailed link manages the booking");
  const row = db.raw.prepare("SELECT review_state, reviewed_by, invite_state FROM fde_bookings").get() as Record<string, string>;
  assert.deepEqual({ ...row }, { review_state: "approved", reviewed_by: "u_mgr", invite_state: "sent" });
  const events = db.raw.prepare("SELECT kind, actor_id FROM crm_events WHERE kind LIKE 'fde_%'").all() as Record<string, string>[];
  assert.deepEqual(events.map((event) => ({ ...event })), [{ kind: "fde_approved", actor_id: "u_mgr" }]);
  assert.deepEqual(await approveBooking(deps, MANAGER, "fde_missing"), { ok: false, reason: "not_found" });
});

test("review: rejection frees the slot and emails nothing", async () => {
  const { db, box, result } = await booked(undefined, undefined, undefined, false);
  assert.ok(result.ok);
  assert.deepEqual(await rejectBooking({ db, now: NOW }, MANAGER, result.bookingId), { ok: true });
  assert.equal(box.sent.length, 0);
  assert.ok((await availableSlots(db, NOW)).some((slot) => slot.start === "2026-12-02T02:00:00.000Z"), "slot free again");
  const row = db.raw.prepare("SELECT status, review_state FROM fde_bookings").get() as Record<string, string>;
  assert.deepEqual({ ...row }, { status: "cancelled", review_state: "rejected" });
  assert.match(String((db.raw.prepare("SELECT next_action FROM crm_lead_records").get() as { next_action: string }).next_action), /^Đã từ chối lịch FDE .*khách chưa nhận email nào/);
  assert.deepEqual(await approveBooking({ db, email: box.binding, now: NOW }, MANAGER, result.bookingId), { ok: false, reason: "not_pending" });
  assert.ok(ANNOUNCED_KINDS.includes("fde_rejected" as never));
});

test("review: the sweep nudges the team after a day and expires unreviewed requests", async () => {
  const box = mailbox();
  const db = sqliteD1("jobs");
  // A call a week out, and one tomorrow morning.
  const far = await booked(db, box, "2026-12-08T02:00:00.000Z", false);
  const near = parseBooking(valid("2026-12-02T02:30:00.000Z", someone(7)));
  assert.ok(far.result.ok && near.ok);
  const nearBooked = await book({ db, email: box.binding, now: NOW }, near.input);
  assert.ok(nearBooked.ok);
  const at = (iso: string) => runFdeSweep({ db, email: box.binding, now: new Date(iso) });
  assert.deepEqual((({ nudged, expired }) => ({ nudged, expired }))(await at("2026-12-01T12:00:00.000Z")), { nudged: 0, expired: 0 }, "an evening booking for tomorrow does not expire at once");
  assert.deepEqual((({ nudged, expired }) => ({ nudged, expired }))(await at("2026-12-02T01:40:00.000Z")), { nudged: 1, expired: 1 }, "tomorrow's call expires an hour before; the week-out one is nudged after a day");
  assert.deepEqual((({ nudged, expired }) => ({ nudged, expired }))(await at("2026-12-02T03:00:00.000Z")), { nudged: 0, expired: 0 }, "each once");
  assert.equal((await at("2026-12-03T01:10:00.000Z")).expired, 1, "two days without review expires the week-out call");
  assert.equal(box.sent.length, 0, "nothing is ever emailed for unreviewed requests");
  const kinds = (db.raw.prepare("SELECT kind FROM crm_events WHERE kind LIKE 'fde_%' ORDER BY kind").all() as { kind: string }[]).map((row) => row.kind);
  assert.deepEqual(kinds, ["fde_expired", "fde_expired", "fde_review_overdue"]);
  assert.equal((db.raw.prepare("SELECT COUNT(*) AS n FROM fde_bookings WHERE status = 'confirmed'").get() as { n: number }).n, 0, "both slots released");
  const card = JSON.stringify(eventCard({ kind: "fde_review_overdue", body: { meeting_at: "2026-12-08T02:00:00.000Z" }, actorName: "Hệ thống", createdAt: NOW.toISOString(), opportunity: null, accountId: null, accountName: null, lead: { id: "lead_1", company: "Toàn Tâm", channel: "inbound_web", status: "Đã tiếp nhận", ownerName: null } } as never));
  assert.match(card, /Lịch FDE chờ duyệt hơn 1 ngày/);
});

// ---------------------------------------------------------------- call requests (no calendar, 2026-12-03)

test("call request: one transaction creates the lead, enquiry, Lark event and request; no booking, no email", async () => {
  const db = sqliteD1("jobs");
  const parsed = parseBooking(valid(""));
  assert.ok(parsed.ok);
  const made = await requestCall({ db, ip: "203.0.113.9", now: NOW }, parsed.input);
  assert.ok(made.ok);
  const lead = db.raw.prepare("SELECT * FROM crm_lead_records").get() as Record<string, unknown>;
  assert.equal(lead.id, made.ok ? made.leadId : "");
  assert.equal(lead.playbook_key, "lumi-fde");
  assert.equal(lead.owner_id, null, "unassigned: the team assigns it");
  assert.equal(lead.phone, "+84912345678");
  assert.equal(lead.next_action, CALLBACK_ACTION, "the team calls to agree the time");
  assert.equal(lead.next_action_due, "2026-12-01", "due today");
  assert.doesNotMatch(String(lead.source_detail), /hẹn giờ|chọn giờ/, "the form has no calendar: nothing about a chosen time");
  assert.match(String(lead.source_detail), /^Form Lumi FDE \(\/vi\/fde\) · nguồn: /);
  assert.doesNotMatch(String(lead.next_action), /chưa chọn giờ/);
  assert.match(String(lead.consent_evidence), /consent text fde-2026-12-10/);
  assert.match(String(lead.need), /Số nhân viên dự kiến dùng AI: 6–20/);
  assert.match(String(lead.need), /Việc cần cải thiện: Đối soát đơn hàng, công nợ, tiền COD, tồn kho/);
  const event = db.raw.prepare("SELECT kind, body FROM crm_events WHERE lead_id = ?").get(lead.id as string) as { kind: string; body: string };
  assert.equal(event.kind, "lead_inbound");
  const body = JSON.parse(event.body);
  assert.equal(body.schedule, "callback");
  assert.equal(body.service, "reconcile");
  assert.equal(body.meeting_at, undefined);
  const inbound = db.raw.prepare("SELECT source, lead_id, payload FROM crm_inbound").get() as Record<string, string>;
  assert.deepEqual([inbound.source, inbound.lead_id], ["runlumi.app/fde", lead.id]);
  assert.equal(JSON.parse(inbound.payload).schedule, "callback");
  assert.equal((db.raw.prepare("SELECT COUNT(*) AS n FROM fde_bookings").get() as { n: number }).n, 0, "no slot is held");
  const row = db.raw.prepare("SELECT email_norm, phone_norm, ip_hash, locale FROM fde_call_requests").get() as Record<string, string>;
  assert.deepEqual([row.email_norm, row.phone_norm, row.locale], ["lan@example.test", "+84912345678", "vi"]);
  assert.ok(row.ip_hash && !row.ip_hash.includes("203.0.113.9"));
  assert.equal(await bookingForLead(db, lead.id as string), null, "the lead page shows no review panel");
  const card = JSON.stringify(eventCard({ kind: "lead_inbound", body, actorName: "FDE call request", createdAt: NOW.toISOString(), opportunity: null, accountId: null, accountName: null, lead: { id: lead.id, company: "Toàn Tâm", channel: "inbound_web", status: "Đã tiếp nhận", ownerName: null } } as never));
  assert.match(card, /Yêu cầu tư vấn FDE: Toàn Tâm/);
  assert.match(card, /Việc cần cải thiện/);
  assert.match(card, /Đối soát đơn hàng, công nợ, tiền COD, tồn kho/);
  assert.match(card, /Gọi hoặc nhắn Zalo trong 1 ngày làm việc để hẹn giờ tư vấn 30 phút/);
  assert.doesNotMatch(card, /chưa chọn giờ|Lịch/);
  assert.doesNotMatch(card, /@|\+84/);
});

test("call request: one open request per email or phone for a week", async () => {
  const db = sqliteD1("jobs");
  const ask = async (extra: Record<string, string>, now = NOW) => { const parsed = parseBooking(valid("", extra)); assert.ok(parsed.ok); return requestCall({ db, now }, parsed.input); };
  assert.ok((await ask({})).ok);
  assert.deepEqual(await ask({}), { ok: false, status: 409, errors: { form: "already_requested" } });
  assert.deepEqual(await ask({ email: "other@example.test" }), { ok: false, status: 409, errors: { form: "already_requested" } }, "same phone");
  assert.deepEqual(await ask({ phone: "0900 111 222" }), { ok: false, status: 409, errors: { form: "already_requested" } }, "same email");
  assert.ok((await ask(someone(1))).ok, "someone else");
  assert.ok((await ask({}, new Date(NOW.getTime() + 8 * 86_400_000))).ok, "a week later it is a new request");
});

test("call request: the short form (no email) creates the lead; requests without email are matched by phone only", async () => {
  const db = sqliteD1("jobs");
  const ask = async (phone: string) => {
    const parsed = parseBooking(form({ service: "intake", phone, company: "Công ty Hoa Mai", locale: "vi", consent: "yes" }));
    assert.ok(parsed.ok);
    return requestCall({ db, now: NOW }, parsed.input);
  };
  const first = await ask("0912 345 678");
  assert.ok(first.ok);
  const lead = db.raw.prepare("SELECT email, need FROM crm_lead_records").get() as Record<string, string>;
  assert.equal(lead.email, "");
  assert.match(lead.need, /Việc cần cải thiện: Nhập đơn, yêu cầu từ email vào hệ thống/);
  assert.doesNotMatch(lead.need, /Email|Ghi chú|Số nhân viên|Ngân sách/, "only what the short form asked");
  assert.doesNotMatch(lead.need, /Ngân sách|Số nhân viên/, "unanswered optional questions are left out");
  assert.ok((await ask("0900 111 222")).ok, "two people without email are not the same request");
  assert.deepEqual(await ask("0912 345 678"), { ok: false, status: 409, errors: { form: "already_requested" } }, "same phone");
});

test("call request: per connection 3 an hour and 10 a Vietnam day; site-wide per hour", async () => {
  const db = sqliteD1("jobs");
  const hour = (h: number, m = 0) => new Date(NOW.getTime() + h * 3_600_000 + m * 60_000);
  let n = 0;
  const ask = async (at: Date, ip = "198.51.100.7") => { const parsed = parseBooking(valid("", someone(++n))); assert.ok(parsed.ok); return requestCall({ db, ip, now: at }, parsed.input); };
  for (let i = 0; i < MAX_PER_IP_PER_HOUR; i++) assert.ok((await ask(hour(0, i))).ok);
  assert.deepEqual(await ask(hour(0, 10)), { ok: false, status: 429, errors: { form: "rate_limited" } });
  assert.ok((await ask(hour(0, 11), "203.0.113.50")).ok, "another connection");
  const other = sqliteD1("jobs");
  for (let i = 0; i < MAX_PER_HOUR; i++) { const parsed = parseBooking(valid("", someone(100 + i))); assert.ok(parsed.ok); assert.ok((await requestCall({ db: other, ip: `192.0.2.${i}`, now: hour(0, i) }, parsed.input)).ok); }
  const parsed = parseBooking(valid("", someone(200)));
  assert.ok(parsed.ok);
  assert.deepEqual(await requestCall({ db: other, ip: "192.0.2.99", now: hour(0, 30) }, parsed.input), { ok: false, status: 429, errors: { form: "rate_limited" } });
});

test("funnel: field names and error codes only, never what was typed; no gtag, no throw", () => {
  const calls: unknown[][] = [];
  const target = { gtag: (...args: unknown[]) => { calls.push(args); } };
  assert.ok(reportFdeFunnel(FDE_FUNNEL_EVENTS.field, "vi", { field_name: "phone", filled_count: 3 }, target));
  assert.deepEqual(calls[0], ["event", "fde_form_field", { lead_source: "fde_booking", language: "vi", field_name: "phone", filled_count: 3, transport_type: "beacon" }]);
  assert.equal(errorFieldsParam({ task: "short", phone: "invalid", email: "lan@example.test", form: "already_requested", website: "spam" }), "task:short,phone:invalid,form:already_requested", "unknown fields and non-code values are dropped");
  assert.equal(reportFdeFunnel(FDE_FUNNEL_EVENTS.view, "en", {}, {}), false);
  assert.equal(reportFdeFunnel(FDE_FUNNEL_EVENTS.view, "en", {}, { gtag: () => { throw new Error("blocked"); } }), false);
});

test("qualify: the country code written +84, 84 or 0084, with or without the 0, and full-width digits", () => {
  for (const raw of ["84912345678", "0084 912 345 678", "+84 0912 345 678", "+84 (0) 912 345 678", "840912345678", "０９１２３４５６７８", "0912–345–678"]) {
    assert.equal(vnPhoneE164(raw), "+84912345678", raw);
  }
  assert.equal(vnPhoneE164("0841234567"), "+84841234567", "a national 084 number is not read as a country code");
  for (const raw of ["8491234567", "849123456789", "+8412345678", "84"]) assert.equal(vnPhoneE164(raw), null, raw);
});
