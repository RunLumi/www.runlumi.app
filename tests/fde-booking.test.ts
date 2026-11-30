import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { CLOSED_EVERY_YEAR, MAX_PER_DAY, MIN_NOTICE_MS, SLOT_TIMES, candidateSlots, formatSlot, offeredSlot, vnInstant, vnParts } from "../src/lib/fde/slots.ts";
import { buildIcs, foldLine, icsText } from "../src/lib/fde/ics.ts";
import { composeMail, deliver, greetingName, meetingLink } from "../src/lib/fde/mail.ts";
import { availableSlots, book, bookingByToken, cancelBooking, ipKey, parseBooking } from "../src/lib/fde/booking.ts";
import { runFdeSweep } from "../src/lib/fde/reminders.ts";
import { eventCard } from "../src/lib/crm/lark/cards.ts";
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
const valid = (slot: string, extra: Record<string, string> = {}) => form({ name: "Lan Nguyễn", email: "Lan@Example.test", company: "Gara Toàn Tâm", role: "Ops lead", phone: "", workflow: "We copy orders from three marketplaces into a sheet every evening.", volume: "100_1000", systems: "Sheets, Zalo", locale: "vi", consent: "yes", slot, ...extra });

// ---------------------------------------------------------------- slots

test("slots: weekdays only, Vietnam hours, at least 12 hours ahead, no fixed holidays", () => {
  const slots = candidateSlots(NOW);
  assert.ok(slots.length > 0);
  for (const slot of slots) {
    const parts = vnParts(new Date(slot.start));
    assert.ok(parts.weekday >= 1 && parts.weekday <= 5, `${slot.date} is a weekday`);
    assert.ok((SLOT_TIMES as readonly string[]).includes(parts.time));
    assert.ok(new Date(slot.start).getTime() - NOW.getTime() >= MIN_NOTICE_MS);
    assert.ok(!(CLOSED_EVERY_YEAR as readonly string[]).includes(slot.date.slice(5)));
    assert.equal(new Date(slot.end).getTime() - new Date(slot.start).getTime(), 30 * 60_000);
  }
  assert.equal(slots[0].date, "2026-12-02", "same-day slots are inside the notice period");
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

test("form: required fields, ASCII email, consent and a slot from date + time", () => {
  const bad = parseBooking(form({ email: "not-an-email", workflow: "short", phone: "12" }));
  assert.equal(bad.ok, false);
  if (!bad.ok) {
    assert.deepEqual({ ...bad.errors }, { name: "required", company: "required", email: "invalid", phone: "invalid", workflow: "short", slot: "required", consent: "required" });
  }
  assert.equal(parseBooking(valid("", { email: "lan@exämple.test" })).ok, false);
  const noJs = parseBooking(valid("", { date: "2026-12-02", time: "09:00" }));
  assert.ok(noJs.ok && noJs.input.slot === "2026-12-02T02:00:00.000Z");
  const spam = parseBooking(valid("2026-12-02T02:00:00.000Z", { website: "http://x" }));
  assert.ok(!spam.ok && spam.errors.form === "spam");
});

// ---------------------------------------------------------------- booking, cancel, reminders

async function booked(db = sqliteD1("jobs"), box = mailbox(), slot = "2026-12-02T02:00:00.000Z") {
  const parsed = parseBooking(valid(slot));
  assert.ok(parsed.ok);
  const result = await book({ db, email: box.binding, meetingUrl: "https://meet.example/lumi", ip: "203.0.113.9", now: NOW }, parsed.input);
  return { db, box, result };
}

test("booking: one transaction creates the lead, enquiry, Lark event and booking, then emails the invitation", async () => {
  const { db, box, result } = await booked();
  assert.ok(result.ok);
  if (!result.ok) return;
  assert.equal(result.invite, "sent");
  const lead = db.raw.prepare("SELECT * FROM crm_lead_records").get() as Record<string, unknown>;
  assert.equal(lead.company, "Gara Toàn Tâm");
  assert.equal(lead.playbook_key, "lumi-solution");
  assert.equal(lead.source_channel, "inbound_web");
  assert.equal(lead.owner_id, null, "unassigned: the team assigns it");
  assert.equal(lead.next_action_due, "2026-12-02");
  assert.match(String(lead.need), /three marketplaces/);
  const inbound = db.raw.prepare("SELECT source, lead_id FROM crm_inbound").get() as Record<string, unknown>;
  assert.deepEqual({ ...inbound }, { source: "runlumi.app/fde", lead_id: lead.id });
  const event = db.raw.prepare("SELECT kind, body FROM crm_events WHERE lead_id = ?").get(lead.id as string) as { kind: string; body: string };
  assert.equal(event.kind, "lead_inbound");
  assert.equal(JSON.parse(event.body).meeting_at, "2026-12-02T02:00:00.000Z");
  const row = db.raw.prepare("SELECT email_norm, invite_state, invite_message_id, manage_token_hash, ip_hash FROM fde_bookings").get() as Record<string, string>;
  assert.equal(row.email_norm, "lan@example.test");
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

test("booking: a slot is held once; repeats and floods are refused", async () => {
  const { db, box } = await booked();
  assert.ok(!(await availableSlots(db, NOW)).some((slot) => slot.start === "2026-12-02T02:00:00.000Z"), "taken slot disappears");
  const again = await book({ db, email: box.binding, now: NOW }, (parseBooking(valid("2026-12-02T02:00:00.000Z")) as { input: never }).input);
  assert.deepEqual(again, { ok: false, status: 409, errors: { form: "already_booked_this" } });
  const other = parseBooking(valid("2026-12-02T02:00:00.000Z", { email: "minh@example.test" }));
  assert.ok(other.ok);
  assert.deepEqual(await book({ db, email: box.binding, now: NOW }, other.input), { ok: false, status: 409, errors: { slot: "taken" } });
  // Second future booking for Lan is fine, a third is not.
  const second = parseBooking(valid("2026-12-02T02:30:00.000Z"));
  assert.ok(second.ok && (await book({ db, email: box.binding, now: NOW }, second.input)).ok);
  const third = parseBooking(valid("2026-12-02T03:00:00.000Z"));
  assert.ok(third.ok);
  assert.deepEqual(await book({ db, email: box.binding, now: NOW }, third.input), { ok: false, status: 409, errors: { form: "too_many" } });
  // Five from one connection in a day.
  for (const [index, time] of ["2026-12-03T02:00:00.000Z", "2026-12-03T02:30:00.000Z", "2026-12-03T03:00:00.000Z", "2026-12-03T03:30:00.000Z"].entries()) {
    const input = parseBooking(valid(time, { email: `p${index}@example.test` }));
    assert.ok(input.ok);
    await book({ db, email: box.binding, ip: "198.51.100.7", now: NOW }, input.input);
  }
  const sixth = parseBooking(valid("2026-12-04T02:00:00.000Z", { email: "p9@example.test" }));
  assert.ok(sixth.ok);
  await book({ db, email: box.binding, ip: "198.51.100.7", now: NOW }, sixth.input);
  const seventh = parseBooking(valid("2026-12-04T02:30:00.000Z", { email: "p10@example.test" }));
  assert.ok(seventh.ok);
  assert.deepEqual(await book({ db, email: box.binding, ip: "198.51.100.7", now: NOW }, seventh.input), { ok: false, status: 429, errors: { form: "rate_limited" } });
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
  assert.match(String((db.raw.prepare("SELECT next_action FROM crm_lead_records").get() as { next_action: string }).next_action), /cancelled/);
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

test("Lark: the new-lead card shows the booked call time", () => {
  const card = JSON.stringify(eventCard({ kind: "lead_inbound", body: { meeting_at: "2026-12-02T02:00:00.000Z" }, actorName: "FDE booking", createdAt: NOW.toISOString(), opportunity: null, accountId: null, accountName: null, lead: { id: "lead_1", company: "Gara", channel: "inbound_web", status: "Đã tiếp nhận", ownerName: null } } as never));
  assert.match(card, /Lịch gọi FDE \(30 phút\)/);
  assert.match(card, /09:00 02\/12/);
});

test("clients: every name has a published source or written permission; logos exist", () => {
  assert.ok(fdeClients.length > 0);
  for (const client of fdeClients) {
    assert.ok(client.basis.ref && /^\d{4}-\d{2}-\d{2}$/.test(client.basis.checkedOn), client.name);
    if (client.logo) assert.ok(existsSync(new URL(`../public${client.logo.src}`, import.meta.url)), client.logo.src);
  }
  assert.equal(new Set(fdeClients.map((client) => client.name)).size, fdeClients.length, "no duplicates");
});
