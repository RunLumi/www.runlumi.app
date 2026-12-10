import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { ATTRIBUTION_MAX_AGE_MS, attributionLabel, captureAttribution, chooseAttribution, parseAttribution } from "../src/lib/fde/attribution.ts";
import { parseBooking, requestCall } from "../src/lib/fde/booking.ts";
import { eventCard } from "../src/lib/crm/lark/cards.ts";
import { sqliteD1 } from "./support/d1-sqlite.ts";

const NOW = new Date("2026-12-10T09:00:00.000Z");
const HOST = "runlumi.app";

test("capture: an ad click keeps gclid, utm tags, landing path; the referrer only as a host", () => {
  const a = captureAttribution("?gclid=Cj0KCQ_abc-123&utm_source=google&utm_medium=cpc&utm_campaign=Lumi FDE - VN&utm_term=tự động hoá báo giá&x=1", "https://www.google.com/search?q=secret", "/vi/fde/request", HOST, NOW);
  assert.deepEqual(a, { gclid: "Cj0KCQ_abc-123", utm_source: "google", utm_medium: "cpc", utm_campaign: "Lumi FDE - VN", utm_term: "tự động hoá báo giá", referrer: "www.google.com", landing: "/vi/fde/request", at: NOW.toISOString() });
});

test("capture: nothing to note on a direct visit or an internal link", () => {
  assert.equal(captureAttribution("", "", "/vi/fde", HOST, NOW), null);
  assert.equal(captureAttribution("", "https://runlumi.app/vi", "/vi/fde", HOST, NOW), null);
  assert.deepEqual(captureAttribution("", "https://zalo.me/x?phone=1", "/vi/fde", HOST, NOW), { referrer: "zalo.me", landing: "/vi/fde", at: NOW.toISOString() });
  assert.equal(captureAttribution("?gclid=<script>", "", "/vi/fde", HOST, NOW), null, "values outside the plain set are dropped");
});

test("choose: a new ad click wins, a later referral does not hide it, 30 days expire it", () => {
  const ad = captureAttribution("?gclid=abc", "", "/vi/fde/request", HOST, NOW)!;
  const later = new Date(NOW.getTime() + 3_600_000);
  const referral = captureAttribution("", "https://www.bing.com/", "/vi/fde", HOST, later)!;
  assert.equal(chooseAttribution(ad, referral, later), ad);
  assert.equal(chooseAttribution(ad, null, later), ad);
  const newAd = captureAttribution("?utm_source=facebook&utm_medium=social", "", "/vi/fde", HOST, later)!;
  assert.equal(chooseAttribution(ad, newAd, later), newAd);
  const expired = new Date(NOW.getTime() + ATTRIBUTION_MAX_AGE_MS + 1);
  assert.equal(chooseAttribution(ad, null, expired), null);
  assert.equal(chooseAttribution(ad, referral, expired), referral);
});

test("parse: only allow-listed keys with plain values reach the server", () => {
  assert.equal(parseAttribution(null), null);
  assert.equal(parseAttribution("not json"), null);
  assert.equal(parseAttribution("[]"), null);
  assert.equal(parseAttribution(JSON.stringify({ landing: "/vi/fde" })), null, "no source, nothing kept");
  assert.deepEqual(parseAttribution(JSON.stringify({ gclid: "abc", email: "a@b.c", referrer: "https://evil.test/path", landing: "/vi/fde?phone=1", at: "yesterday", utm_source: "x".repeat(200) })), { gclid: "abc" });
  assert.equal(parseAttribution("x".repeat(5000)), null);
});

test("label: short Vietnamese text for the team", () => {
  assert.equal(attributionLabel(null), "nguồn: không rõ (vào thẳng hoặc trình duyệt chặn)");
  assert.equal(attributionLabel({ gclid: "abc", utm_source: "google", utm_medium: "cpc", utm_term: "báo giá", landing: "/vi/fde/request" }), 'nguồn: Google Ads, utm google / cpc, từ khoá "báo giá", vào /vi/fde/request');
  assert.equal(attributionLabel({ referrer: "zalo.me", landing: "/vi/fde" }), "nguồn: từ zalo.me, vào /vi/fde");
});

const form = (extra: Record<string, string>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries({ service: "quote", company: "Công ty TNHH Toàn Tâm", phone: "0912 345 678", locale: "vi", consent: "yes", ...extra })) data.set(key, value);
  return data;
};

test("call request: the source reaches the lead, the enquiry payload and the Lark card", async () => {
  const db = sqliteD1("jobs");
  const parsed = parseBooking(form({ attribution: JSON.stringify({ gclid: "Cj0abc", utm_source: "google", utm_medium: "cpc", landing: "/vi/fde/request", at: NOW.toISOString() }) }));
  assert.ok(parsed.ok);
  assert.ok((await requestCall({ db, ip: "203.0.113.9", now: NOW }, parsed.input)).ok);
  const lead = db.raw.prepare("SELECT id, source_detail FROM crm_lead_records").get() as Record<string, string>;
  assert.equal(lead.source_detail, "Form Lumi FDE (/vi/fde) · chờ hẹn giờ · nguồn: Google Ads, utm google / cpc, vào /vi/fde/request");
  const payload = JSON.parse((db.raw.prepare("SELECT payload FROM crm_inbound").get() as { payload: string }).payload);
  assert.equal(payload.context.attribution.gclid, "Cj0abc", "kept for a later offline conversion import");
  const body = JSON.parse((db.raw.prepare("SELECT body FROM crm_events WHERE kind = 'lead_inbound'").get() as { body: string }).body);
  const card = JSON.stringify(eventCard({ kind: "lead_inbound", body, actorName: "FDE call request", createdAt: NOW.toISOString(), opportunity: null, accountId: null, accountName: null, lead: { id: lead.id, company: "Toàn Tâm", channel: "inbound_web", status: "Đã tiếp nhận", ownerName: null } } as never));
  assert.match(card, /Đến từ/);
  assert.match(card, /Google Ads, utm google \/ cpc, vào \/vi\/fde\/request/);
});

test("call request without a source says so; a form without JS still works", async () => {
  const db = sqliteD1("jobs");
  const parsed = parseBooking(form({}));
  assert.ok(parsed.ok);
  assert.equal(parsed.input.attribution, null);
  assert.ok((await requestCall({ db, ip: "203.0.113.10", now: NOW }, parsed.input)).ok);
  assert.match(String((db.raw.prepare("SELECT source_detail FROM crm_lead_records").get() as { source_detail: string }).source_detail), /nguồn: không rõ/);
});

test("the form carries the hidden field and the client fills it", () => {
  assert.match(readFileSync("src/components/fde/BookingForm.astro", "utf8"), /<input type="hidden" name="attribution" value="" data-attribution \/>/);
  const client = readFileSync("src/scripts/fde-client.ts", "utf8");
  assert.match(client, /captureAttribution\(location\.search, document\.referrer, location\.pathname, location\.hostname, now\)/);
  assert.match(client, /source\.value = JSON\.stringify\(attribution\)/);
});
