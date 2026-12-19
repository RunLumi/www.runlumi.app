import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { TURNSTILE_ACTION, TURNSTILE_FIELD, TURNSTILE_TEST_SITE_KEY, verdictNote, verifyTurnstile } from "../src/lib/fde/turnstile.ts";
import { parseBooking, requestCall } from "../src/lib/fde/booking.ts";
import { fieldMessage } from "../src/lib/fde/messages.ts";
import { fdeFormContent } from "../src/data/fde-form.ts";
import { eventCard } from "../src/lib/crm/lark/cards.ts";
import { sqliteD1 } from "./support/d1-sqlite.ts";

const NOW = new Date("2026-12-14T03:00:00.000Z");
const reply = (body: unknown, status = 200): typeof fetch => (async () => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } })) as typeof fetch;
const check = (fetcher: typeof fetch, token = "tok", secret = "s3cret") => verifyTurnstile({ secret, token, ip: "203.0.113.9", fetcher });

test("Turnstile: a confirmed token passes; only an invalid token is refused", async () => {
  assert.deepEqual(await check(reply({ success: true, action: TURNSTILE_ACTION })), { verdict: "passed", reason: "ok" });
  assert.equal((await check(reply({ success: true }))).verdict, "passed", "no action echoed");
  assert.deepEqual(await check(reply({ success: true, action: "login" })), { verdict: "rejected", reason: "wrong_action" });
  assert.deepEqual(await check(reply({ success: false, "error-codes": ["invalid-input-response"] })), { verdict: "rejected", reason: "invalid" });
  assert.deepEqual(await verifyTurnstile({ secret: "s", token: "x".repeat(2049) }), { verdict: "rejected", reason: "too_long" });
});

test("Turnstile: a real visitor is never lost (owner, 2026-12-14)", async () => {
  let called = false;
  const spy: typeof fetch = (async () => { called = true; return new Response("{}"); }) as typeof fetch;
  assert.deepEqual(await check(spy, "tok", ""), { verdict: "off", reason: "no_secret" }, "no secret: no check (local, staging)");
  assert.deepEqual(await check(spy, "  "), { verdict: "unverified", reason: "no_token" }, "script blocked or in-app browser");
  assert.equal(called, false, "nothing is sent to Cloudflare without a secret and a token");
  assert.deepEqual(await check(reply({ success: false, "error-codes": ["timeout-or-duplicate"] })), { verdict: "unverified", reason: "timeout-or-duplicate" }, "expired or reused token");
  assert.equal((await check(reply({ success: false, "error-codes": ["invalid-input-secret"] }))).verdict, "unverified", "our own secret is wrong");
  assert.deepEqual(await check(reply({}, 500)), { verdict: "unverified", reason: "http_500" });
  assert.deepEqual(await check((async () => { throw new TypeError("fetch failed"); }) as typeof fetch), { verdict: "unverified", reason: "network" });
  const slow: typeof fetch = ((_url: unknown, init?: RequestInit) => new Promise<Response>((_resolve, reject) => init?.signal?.addEventListener("abort", () => reject(init.signal?.reason)))) as typeof fetch;
  // AbortSignal.timeout() uses an unref'd timer in Node, so without a ref'd timer the test
  // runner can see an idle event loop and cancel this test before the abort fires.
  const keepAlive = setTimeout(() => {}, 5_000);
  try {
    assert.deepEqual(await verifyTurnstile({ secret: "s", token: "t", fetcher: slow, timeoutMs: 20 }), { verdict: "unverified", reason: "timeout" });
  } finally {
    clearTimeout(keepAlive);
  }
});

test("Turnstile: the secret, token and address go to siteverify as a form", async () => {
  let sent: FormData | null = null;
  let url = "";
  const capture: typeof fetch = (async (input: RequestInfo | URL, init?: RequestInit) => { url = String(input); sent = init?.body as FormData; return new Response(JSON.stringify({ success: true })); }) as typeof fetch;
  await check(capture, " tok ");
  assert.equal(url, "https://challenges.cloudflare.com/turnstile/v0/siteverify");
  assert.equal(sent!.get("secret"), "s3cret");
  assert.equal(sent!.get("response"), "tok");
  assert.equal(sent!.get("remoteip"), "203.0.113.9");
});

test("Turnstile: an unverified request is saved and marked in the CRM and on the Lark card", async () => {
  assert.equal(verdictNote("unverified"), "chưa xác minh chống bot (Turnstile)");
  assert.equal(verdictNote("passed") + verdictNote("off") + verdictNote(undefined), "");
  const save = async (verdict: "passed" | "unverified", phone: string) => {
    const db = sqliteD1("jobs");
    const data = new FormData();
    for (const [key, value] of Object.entries({ service: "quote", company: "Công ty TNHH Toàn Tâm", phone, locale: "vi", consent: "yes" })) data.set(key, value);
    const parsed = parseBooking(data);
    assert.ok(parsed.ok);
    assert.ok((await requestCall({ db, ip: "203.0.113.9", now: NOW }, parsed.input, verdict)).ok);
    const lead = db.raw.prepare("SELECT id, source_detail FROM crm_lead_records").get() as Record<string, string>;
    const body = JSON.parse((db.raw.prepare("SELECT body FROM crm_events WHERE kind = 'lead_inbound'").get() as { body: string }).body);
    const card = JSON.stringify(eventCard({ kind: "lead_inbound", body, actorName: "FDE call request", createdAt: NOW.toISOString(), opportunity: null, accountId: null, accountName: null, lead: { id: lead.id, company: "Toàn Tâm", channel: "inbound_web", status: "Đã tiếp nhận", ownerName: null } } as never));
    return { detail: lead.source_detail, body, card };
  };
  const unverified = await save("unverified", "0912 345 678");
  assert.match(unverified.detail, /^Form Lumi FDE \(\/vi\/fde\) · nguồn: .+ · chưa xác minh chống bot \(Turnstile\)$/);
  assert.equal(unverified.body.turnstile, "unverified");
  assert.match(unverified.card, /Chống bot/);
  const passed = await save("passed", "0912 345 679");
  assert.doesNotMatch(passed.detail, /xác minh/);
  assert.equal(passed.body.turnstile, "passed");
  assert.doesNotMatch(passed.card, /Chống bot/);
});

test("Turnstile: refusal copy, form markup and client wiring", () => {
  assert.equal(fieldMessage(fdeFormContent.vi.errors as Record<string, string>, "form", "verification"), "Chưa xác minh được trình duyệt. Vui lòng tải lại trang rồi gửi lại, hoặc viết cho chúng tôi qua hi@runlumi.app.");
  assert.match(fieldMessage(fdeFormContent.en.errors as Record<string, string>, "form", "verification"), /reload the page/);
  const html = readFileSync("src/components/fde/BookingForm.astro", "utf8");
  assert.match(html, /data-turnstile-sitekey=\{turnstileKey \|\| undefined\}/);
  assert.match(html, /import\.meta\.env\.DEV \? TURNSTILE_TEST_SITE_KEY : FDE_TURNSTILE_SITE_KEY/);
  assert.match(html, /<div class="fde-turnstile" data-turnstile><\/div>/);
  const client = readFileSync("src/scripts/fde-client.ts", "utf8");
  assert.equal(TURNSTILE_TEST_SITE_KEY, "1x00000000000000000000BB", "Cloudflare's always-pass test key");
  assert.match(client, /appearance: "interaction-only"/, "most visitors see nothing");
  assert.match(client, /"before-interactive-callback": \(\) => \{ box\.classList\.add\("is-visible"\); if \(pending\) wait\(TURNSTILE_CLICK_WAIT_MS\); \}/, "a requested click gets time");
  const css = readFileSync("src/styles/fde.css", "utf8");
  assert.match(css, /\.fde-turnstile:not\(\.is-visible\) \{ position: absolute; width: 0; height: 0; overflow: hidden; \}/);
  assert.match(client, /execution: "execute"/, "the check runs only when a complete form is sent");
  assert.match(client, /if \(token\) body\.set\(TURNSTILE_FIELD, token\);/, "no token: sent anyway");
  assert.match(client, /const TURNSTILE_WAIT_MS = 4000;/);
  assert.ok(client.indexOf("const local = fieldErrors(") < client.indexOf("await turnstile.token()"), "an incomplete form never waits for Turnstile");
  assert.equal(TURNSTILE_FIELD, "cf-turnstile-response");
  const handler = readFileSync("src/lib/fde/handlers.ts", "utf8");
  assert.match(handler, /if \(check\.verdict === "rejected"\)/);
  assert.match(handler, /requestCall\(\{ db: e\.DB, ip \}, parsed\.input, check\.verdict\)/);
});

test("Privacy notice cites the Turnstile Privacy Addendum (needed for Invisible mode)", async () => {
  const { privacyContent, privacyRoutes, TURNSTILE_ADDENDUM_URL } = await import("../src/data/privacy.ts");
  assert.equal(TURNSTILE_ADDENDUM_URL, "https://www.cloudflare.com/turnstile-privacy-policy/");
  for (const lang of ["en", "vi"] as const) {
    const turnstile = privacyContent[lang].sections.find((s) => s.id === "turnstile");
    assert.ok(turnstile, `${lang}: bot check section`);
    assert.match(privacyContent[lang].addendumLink, /Turnstile/);
  }
  const page = readFileSync("src/components/PrivacyPage.astro", "utf8");
  assert.match(page, /s\.id === "turnstile" && <p><a class="text-link" href=\{TURNSTILE_ADDENDUM_URL\}/);
  assert.equal(privacyRoutes.vi, "/vi/privacy");
  assert.match(readFileSync("src/pages/privacy.astro", "utf8"), /<PrivacyPage lang="en" \/>/);
  assert.match(readFileSync("src/pages/vi/privacy.astro", "utf8"), /<PrivacyPage lang="vi" \/>/);
  assert.match(readFileSync("src/components/CompanyFooter.astro", "utf8"), /href=\{privacyRoutes\[lang\]\}/, "footer links to it");
});

test("Turnstile: the production site key is set (widget lumi-fde-form-production)", async () => {
  const { FDE_TURNSTILE_SITE_KEY } = await import("../src/lib/fde/turnstile.ts");
  assert.match(FDE_TURNSTILE_SITE_KEY, /^0x4[A-Za-z0-9_-]{18,22}$/, "a site key, never the secret");
});
