import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { FDE_ADS_BOOKED, FDE_ADS_TAG, FDE_LEAD_EVENT, fdeLeadParams, reportFdeLead } from "../src/lib/fde/analytics.ts";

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
