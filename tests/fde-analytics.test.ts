import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { FDE_ADS_BOOKED, FDE_ADS_TAG, FDE_LEAD_EVENT, fdeLeadParams, formPageOf, reportFdeLead } from "../src/lib/fde/analytics.ts";

test("the booked-call event carries only the source, language and form path", () => {
  assert.deepEqual(fdeLeadParams("vi", "in_page"), { lead_source: "fde_booking", language: "vi", form_path: "in_page" });
  assert.deepEqual(Object.keys(fdeLeadParams("en", "no_js")).sort(), ["form_path", "language", "lead_source"]);
});

test("reportFdeLead sends the Analytics lead and the Google Ads conversion", () => {
  const calls: unknown[][] = [];
  const sent = reportFdeLead("en", "no_js", { gtag: (...args: unknown[]) => { calls.push(args); } });
  assert.equal(sent, true);
  assert.deepEqual(calls, [
    ["event", FDE_LEAD_EVENT, { lead_source: "fde_booking", language: "en", form_path: "no_js" }],
    ["event", "conversion", { send_to: FDE_ADS_BOOKED }],
  ]);
  assert.ok(FDE_ADS_BOOKED.startsWith(`${FDE_ADS_TAG}/`));
});

test("reportFdeLead is a no-op without gtag and never throws", () => {
  assert.equal(reportFdeLead("vi", "in_page", {}), false);
  assert.equal(reportFdeLead("vi", "in_page", { gtag: "not a function" }), false);
  assert.equal(reportFdeLead("vi", "in_page", { gtag: () => { throw new Error("blocked"); } }), false);
});

test("the no-JavaScript confirmation and the FDE shell use the same Ads IDs", () => {
  const book = readFileSync("src/components/fde/BookPage.astro", "utf8");
  const shell = readFileSync("src/components/fde/FdeShell.astro", "utf8");
  assert.match(book, /FDE_ADS_BOOKED/);
  assert.match(shell, /FDE_ADS_TAG/);
});

test("analytics only loads on the live host; test hosts keep events in dataLayer", () => {
  const layout = readFileSync("src/layouts/BaseLayout.astro", "utf8");
  assert.ok(layout.includes("window.__lumiLiveAnalytics = /^(www\\.)?runlumi\\.app$/.test(location.hostname);"));
  assert.match(layout, /ga-disable-G-V8Y0WNBFML/);
  assert.match(layout, /ga-disable-AW-16923080770/);
  assert.doesNotMatch(layout, /<script async src="https:\/\/www\.googletagmanager\.com/, "gtag.js is only inserted after the host check");
  const live = /^(www\.)?runlumi\.app$/;
  for (const host of ["runlumi.app", "www.runlumi.app"]) assert.ok(live.test(host), host);
  for (const host of ["localhost", "127.0.0.1", "staging.runlumi.app", "runlumi.app.evil.test", "x.workers.dev"]) assert.ok(!live.test(host), host);
});

test("form rules: the browser and the server share one check", async () => {
  const { fieldErrors } = await import("../src/lib/fde/form-rules.ts");
  const ok = { service: "reconcile", company: "Toàn Tâm", email: "", phone: "84912345678", task: "", headcount: "", budget: "", consent: true };
  assert.deepEqual(fieldErrors(ok), {}, "the short form: service, phone, company, consent");
  assert.deepEqual(fieldErrors({ ...ok, service: "", phone: "12", headcount: "nope", email: "lan@", consent: false }), { service: "required", phone: "invalid", email: "invalid", headcount: "required", consent: "required" });
  const client = readFileSync("src/scripts/fde-client.ts", "utf8");
  const server = readFileSync("src/lib/fde/booking.ts", "utf8");
  assert.match(client, /fieldErrors\(readValues\(form\)\)/);
  assert.match(server, /fieldErrors\(\{/);
});

test("refusal codes keep an HTTP status and the error source", async () => {
  const { errorFieldsParam } = await import("../src/lib/fde/analytics.ts");
  assert.equal(errorFieldsParam({ form: "http_403" }), "form:http_403");
  assert.equal(errorFieldsParam({ task: "short", phone: "invalid" }), "task:short,phone:invalid", "form order: the Việc khác field sits in the task cards");
});

test("form_page names the page the form sits on", () => {
  assert.equal(formPageOf("request"), "request");
  assert.equal(formPageOf("book"), "book");
  assert.equal(formPageOf("fde"), "fde");
  assert.equal(formPageOf(undefined), "fde");
  assert.equal(formPageOf("<script>"), "fde");
  assert.deepEqual(fdeLeadParams("vi", "in_page", "request"), { lead_source: "fde_booking", language: "vi", form_path: "in_page", form_page: "request" });
  const calls: unknown[][] = [];
  reportFdeLead("vi", "in_page", { gtag: (...args: unknown[]) => { calls.push(args); } }, "request");
  assert.deepEqual(calls[0], ["event", FDE_LEAD_EVENT, { lead_source: "fde_booking", language: "vi", form_path: "in_page", form_page: "request" }]);
});

test("each page tells the form which page it is on", () => {
  const read = (f: string) => readFileSync(`src/components/fde/${f}`, "utf8");
  assert.match(read("FdeRequestPage.astro"), /<BookingForm[^>]*page="request"/);
  assert.match(read("FdePage.astro"), /<BookingForm[^>]*page="fde"/);
  assert.match(read("BookPage.astro"), /<BookingForm[^>]*page="book"/);
  assert.match(read("BookingForm.astro"), /data-form-page=\{page\}/);
  const client = readFileSync("src/scripts/fde-client.ts", "utf8");
  assert.match(client, /formPageOf\(form\.dataset\.formPage\)/);
  assert.match(client, /reportFdeLead\(lang, "in_page", undefined, page, readValues\(form\)\.service\)/);
});
